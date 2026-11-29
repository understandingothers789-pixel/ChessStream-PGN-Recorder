"""Local template model, board localization and optional ONNX tile inference.

Template scores are similarities, not statistically calibrated probabilities.
Legality and repeated stable evidence are required by the recorder as well.
"""
from __future__ import annotations

from io import BytesIO
from pathlib import Path
import math
import os
import tempfile
import zipfile
import cv2
import chess
import numpy as np
from .domain import LABELS, Observation
from .model_security import validate_bgr_image, validate_custom_model, verify_bundled_model

ASSETS = Path(__file__).parent / "assets"


def image_to_squares(image: np.ndarray) -> list[np.ndarray]:
    h, w = validate_bgr_image(image)
    if min(h, w) < 80:
        raise ValueError("Board must be at least 80 pixels across")
    return [image[round(r*h/8):round((r+1)*h/8), round(c*w/8):round((c+1)*w/8)]
            for r in range(8) for c in range(8)]


def background(tile: np.ndarray) -> np.ndarray:
    n = max(2, round(min(tile.shape[:2]) * .08))
    points = [tile[:n, :n], tile[:n, -n:], tile[-n:, :n], tile[-n:, -n:]]
    # Each corner gets one vote; coordinates or a cursor rarely cover all four.
    return np.median([np.median(x.reshape(-1, 3), axis=0) for x in points], axis=0)


def checker_score(image: np.ndarray) -> float:
    if min(image.shape[:2]) < 80:
        return 0.0
    cells = cv2.resize(image, (128,128), interpolation=cv2.INTER_AREA).reshape(8,16,8,16,3).transpose(0,2,1,3,4).reshape(64,16,16,3)
    corners = np.stack([cells[:,:2,:2],cells[:,:2,-2:],cells[:,-2:,:2],cells[:,-2:,-2:]],axis=1)
    colors = np.median(np.median(corners.reshape(64,4,4,3),axis=2),axis=1)
    parity = np.array([(r+c) % 2 for r in range(8) for c in range(8)])
    a, b = np.median(colors[parity == 0], axis=0), np.median(colors[parity == 1], axis=0)
    contrast = np.linalg.norm(a - b)
    errors = np.linalg.norm(colors - np.where(parity[:, None] == 0, a, b), axis=1)
    # Ignore several highlighted squares, but not a photograph with two colors.
    consistency = float(np.mean(np.sort(errors)[:48]) + .35*np.mean(errors))
    return float(np.clip((contrast-12) / 60, 0, 1) * math.exp(-consistency/18))


class BoardDetector:
    """Find axis-aligned 2D stream boards. No camera/perspective assumptions."""
    def detect(self, image: np.ndarray, *, recognize=None) -> tuple[tuple[int, int, int, int] | None, float]:
        rect, score = self._detect_geometry(image)
        if rect is None or recognize is None:
            return rect, score
        x, y, w, h = rect
        primary = recognize(image[y:y+h, x:x+w])
        if not np.all(primary.probabilities[:, 0] >= .90):
            return rect, score

        # A decorative grid or a loading placeholder can win on geometry alone.
        # Search once outside it, then require visual evidence of both kings.
        # A partly obscured game is not grounds for switching to another board.
        masked = image.copy()
        masked[y:y+h, x:x+w] = 128
        other, other_score = self._detect_geometry(masked)
        if other is not None:
            ox, oy, ow, oh = other
            if ox + ow <= x or x + w <= ox or oy + oh <= y or y + h <= oy:
                alternative = recognize(image[oy:oy+oh, ox:ox+ow])
                for king in ("K", "k"):
                    label = LABELS.index(king)
                    squares = alternative.labels == label
                    if squares.sum() != 1 or not np.all(alternative.probabilities[squares, label] >= .80):
                        break
                else:
                    return other, other_score
        return None, score

    def _detect_geometry(self, image: np.ndarray) -> tuple[tuple[int, int, int, int] | None, float]:
        h, w = validate_bgr_image(image)
        factor = min(1.0, 800 / max(h, w))
        small = cv2.resize(image, None, fx=factor, fy=factor) if factor < 1 else image
        sh, sw = small.shape[:2]
        candidates: set[tuple[int, int, int, int]] = set()
        if abs(h-w) / max(h, w) < .07:
            candidates.add((0, 0, sw, sh))
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 45, 140)
        contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
        tiles = []
        for contour in contours:
            x, y, cw, ch = cv2.boundingRect(contour)
            if min(cw, ch) > 12 and abs(cw-ch) / max(cw, ch) < .12:
                if min(cw, ch) >= 100:
                    candidates.add((x, y, cw, ch))
                if 14 < cw < min(sh, sw)/5 and cv2.contourArea(contour) > cw*ch*.60:
                    tiles.append((x, y, (cw+ch)/2))
        # A checkerboard often has disconnected square outlines, not an outer border.
        if tiles:
            sizes = [t[2] for t in tiles]
            bins = sorted(set(round(v/2)*2 for v in sizes), key=lambda n: -sum(abs(v-n)<3 for v in sizes))[:4]
            for side in sorted(set(v+delta for v in bins for delta in [-2,-1.5,-1,-.5,0])):
                cells = [(x, y) for x, y, sz in tiles if abs(sz-side-1) < 3]
                for x, y in cells[:50]:
                    for row in range(8):
                        for col in range(8):
                            bx, by, bs = round(x-col*side), round(y-row*side), round(side*8)
                            if bx >= -2 and by >= -2 and bx+bs <= sw+2 and by+bs <= sh+2:
                                candidates.add((max(0, bx), max(0, by), min(bs, sw-max(0,bx)), min(bs,sh-max(0,by))))
        # Canny rectangles include both boundary pixels; their inclusive width is
        # often one pixel larger than the checker spacing. Rank all candidate
        # grids using vectorized corner sampling before the more robust check.
        def rank_candidates(source, rectangles):
            if not rectangles:return []
            if len(rectangles)>1024:
                best=[]
                for index in range(0,len(rectangles),1024):best.extend(rank_candidates(source,rectangles[index:index+1024]))
                return rank_candidates(source,best)
            rects=np.asarray(list(rectangles),dtype=np.int32)
            parity=np.array([(r+c)%2 for r in range(8) for c in range(8)])
            cols=np.tile(np.arange(8),8);rows=np.repeat(np.arange(8),8)
            ox=np.array([.06,.94,.06,.94]);oy=np.array([.06,.06,.94,.94])
            xs=rects[:,0,None,None]+(cols[None,:,None]+ox[None,None,:])*rects[:,2,None,None]/8
            ys=rects[:,1,None,None]+(rows[None,:,None]+oy[None,None,:])*rects[:,3,None,None]/8
            pixels=source[np.clip(ys.astype(int),0,source.shape[0]-1),np.clip(xs.astype(int),0,source.shape[1]-1)].astype(float)
            colors=np.median(pixels,axis=2)
            a=np.median(colors[:,parity==0],axis=1);b=np.median(colors[:,parity==1],axis=1)
            expected=np.where(parity[None,:,None]==0,a[:,None],b[:,None])
            distances=np.linalg.norm(colors-expected,axis=2)
            errors=np.sort(distances,axis=1)[:,:48].mean(axis=1)+.35*distances.mean(axis=1)
            contrast=np.linalg.norm(a-b,axis=1)
            scores=np.clip((contrast-12)/60,0,1)*np.exp(-errors/18)
            order=np.argsort(-scores,kind='stable')[:40]
            return [tuple(int(v) for v in rects[i]) for i in order]
        # Bound expensive scoring when menus/text create small square candidates.
        best, best_score = None, .0
        for rect in rank_candidates(small,sorted(candidates)):
            x, y, cw, ch = rect
            if min(cw, ch) < 100:
                continue
            score = checker_score(small[y:y+ch, x:x+cw])
            if score > best_score:
                best, best_score = rect, score
        if best is None or best_score < .38:
            return None, best_score
        x, y, cw, ch = best
        x,y,cw,ch=round(x/factor),round(y/factor),round(cw/factor),round(ch/factor)
        cw,ch=min(cw,w-x),min(ch,h-y)
        # Final few-pixel refinement operates on original pixels, not the reduced grid.
        side=round((cw+ch)/2)
        refined={(x+dx,y+dy,side+ds,side+ds) for dx in range(-3,4) for dy in range(-3,4) for ds in range(-4,5)
                 if x+dx>=0 and y+dy>=0 and x+dx+side+ds<=w and y+dy+side+ds<=h}
        final=(x,y,cw,ch)
        for rect in rank_candidates(image,sorted(refined)):
            rx,ry,rw,rh=rect
            score=checker_score(image[ry:ry+rh,rx:rx+rw])
            if score>best_score:final,best_score=rect,score
        return final,best_score


class TemplateRecognizer:
    def __init__(self, custom_bank: Path | None = None):
        banks = [ASSETS / "templates.npz"]
        if custom_bank and custom_bank.exists():
            banks.append(custom_bank)
        rgba, labels = [], []
        for bank in banks:
            if bank.exists():
                rgba_part, labels_part = self._load_bank(bank)
                rgba.extend(rgba_part)
                labels.extend(labels_part)
        if not rgba:
            raise RuntimeError("Piece template bank is missing. Run scripts/fetch_assets.py.")
        self.rgba = np.asarray(rgba, dtype=np.float32) / 255
        self.labels = np.asarray(labels, dtype=np.int8)
        self.alpha = self.rgba[:, :, :, 3]
        self.gray = np.sum(self.rgba[:, :, :, :3] * np.array([.299, .587, .114]), axis=3)
        self.weight = np.ones((32, 32), dtype=np.float32)
        self.weight[:2] = self.weight[-2:] = .08
        self.weight[:, :2] = self.weight[:, -2:] = .08

    @staticmethod
    def _load_bank(path: Path) -> tuple[np.ndarray, np.ndarray]:
        """Load a non-pickle NPZ only after bounding its ZIP expansion."""
        if path.is_symlink():
            raise ValueError("Template bank must not be a symbolic link")
        resolved = path.resolve(strict=True)
        if not resolved.is_file() or resolved.stat().st_size > 8 * 1024 * 1024:
            raise ValueError("Template bank is missing or exceeds the 8 MiB limit")
        with resolved.open("rb") as stream:
            payload = stream.read(8 * 1024 * 1024 + 1)
        if len(payload) > 8 * 1024 * 1024:
            raise ValueError("Template bank exceeds the 8 MiB limit")
        try:
            with zipfile.ZipFile(BytesIO(payload)) as archive:
                infos = archive.infolist()
                sizes = {item.filename: item.file_size for item in infos}
                if len(infos) != 2 or set(sizes) != {"rgba.npy", "labels.npy"}:
                    raise ValueError("Template bank contains unexpected entries")
                if sum(sizes.values()) > 8 * 1024 * 1024 or max(sizes.values(), default=0) > 8 * 1024 * 1024:
                    raise ValueError("Template bank expands beyond the 8 MiB limit")
                rgba = np.load(BytesIO(archive.read("rgba.npy")), allow_pickle=False)
                labels = np.load(BytesIO(archive.read("labels.npy")), allow_pickle=False)
        except (OSError, zipfile.BadZipFile, KeyError) as exc:
            raise ValueError(f"Invalid template bank: {resolved.name}") from exc
        if (rgba.dtype != np.uint8 or rgba.ndim != 4 or rgba.shape[1:] != (32, 32, 4)
                or not 1 <= rgba.shape[0] <= 1024):
            raise ValueError("Template bank RGBA array has an unsupported shape or type")
        if (labels.ndim != 1 or labels.shape[0] != rgba.shape[0]
                or labels.dtype.kind not in "iu" or np.any(labels < 0) or np.any(labels >= len(LABELS))):
            raise ValueError("Template bank labels are invalid")
        return rgba, labels

    def classify(self, tiles: list[np.ndarray]) -> np.ndarray:
        results = []
        for tile in tiles:
            bg = float(background(tile) @ np.array([.114, .587, .299]) / 255)
            gray = cv2.resize(cv2.cvtColor(tile, cv2.COLOR_BGR2GRAY), (32, 32), interpolation=cv2.INTER_AREA) / 255
            target = gray - bg
            predicted = self.alpha * (self.gray - bg)
            # Small shifts tolerate video resampling and imperfect region boundaries.
            errors = np.full(len(self.labels), np.inf)
            for dy, dx in [(0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)]:
                shifted = np.roll(target, (dy, dx), axis=(0, 1))
                mse = np.mean((predicted-shifted)**2*self.weight, axis=(1, 2))
                errors = np.minimum(errors, mse)
            class_errors = np.array([np.min(errors[self.labels == k]) if np.any(self.labels == k) else 1 for k in range(13)])
            class_errors[0] = float(np.mean(target**2*self.weight))
            # Templates within a class compete; multiple copies do not inflate scores.
            logits = -(class_errors - class_errors.min()) / .0025
            p = np.exp(np.clip(logits, -60, 0))
            p /= p.sum()
            # Severe mismatch reduces trust even when the nearest piece wins by far.
            fit = min(.995, math.exp(-max(0, float(class_errors.min())-.006)/.025))
            p = p*fit + (1-fit)/13
            results.append(p)
        return np.asarray(results, dtype=np.float32)

    def recognize(self, image: np.ndarray, orientation: str = "white") -> Observation:
        image_order = self.classify(image_to_squares(image))
        # Image indices a8..h1 -> chess indices a1..h8.
        canonical = image_order.reshape(8, 8, 13)[::-1].reshape(64, 13).copy()
        obs = Observation(canonical, orientation="white", quality=min(1, checker_score(image)/.5))
        return obs.flipped() if orientation == "black" else obs

    @staticmethod
    def calibrate(image: np.ndarray, path: Path, orientation: str = "white") -> None:
        """Explicitly user-confirmed initial position; never guesses labels on live boards."""
        from .domain import atomic_text
        samples, labels = [], []
        initial = chess.Board()
        for index, tile in enumerate(image_to_squares(image)):
            row, col = divmod(index, 8)
            sq = chess.square(col, 7-row)
            if orientation == "black":
                sq = 63-sq
            piece = initial.piece_at(sq)
            if not piece:
                continue
            rgb = cv2.cvtColor(cv2.resize(tile, (32, 32)), cv2.COLOR_BGR2RGB)
            bg = background(cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR))[::-1]
            diff = np.linalg.norm(rgb.astype(float)-bg, axis=2)
            alpha = np.clip((diff-8)/12, 0, 1)
            rgba = np.dstack([rgb, np.uint8(alpha*255)]).astype(np.uint8)
            samples.append(rgba)
            labels.append(LABELS.index(piece.symbol()))
        path.parent.mkdir(parents=True, exist_ok=True)
        fd, temp_name = tempfile.mkstemp(dir=path.parent, prefix=".templates-", suffix=".tmp")
        try:
            with os.fdopen(fd, "wb") as f:
                np.savez_compressed(f, rgba=np.asarray(samples), labels=np.asarray(labels))
                f.flush()
                os.fsync(f.fileno())
            os.replace(temp_name, path)
        finally:
            if os.path.exists(temp_name):
                os.unlink(temp_name)


class OnnxRecognizer:
    """User-supplied model contract: float32 RGB [N,3,H,W], 13 logits (LABELS order)."""
    def __init__(self, path: str, trusted_root: Path | None = None):
        try:
            import onnxruntime as ort
        except ImportError as e:
            raise RuntimeError("Install the 'onnx' extra to use an ONNX model") from e
        ort.disable_telemetry_events()
        path = validate_custom_model(path, trusted_root)
        options = ort.SessionOptions()
        options.intra_op_num_threads = 2
        self.session = ort.InferenceSession(str(path), sess_options=options, providers=["CPUExecutionProvider"])
        inp = self.session.get_inputs()[0]
        self.name = inp.name
        self.h = inp.shape[2] if isinstance(inp.shape[2], int) else 64
        self.w = inp.shape[3] if isinstance(inp.shape[3], int) else 64
        self.batch = inp.shape[0]

    def recognize(self, image: np.ndarray, orientation: str = "white") -> Observation:
        tiles = np.asarray([cv2.resize(cv2.cvtColor(t, cv2.COLOR_BGR2RGB), (self.w,self.h))
                            for t in image_to_squares(image)], dtype=np.float32)/255
        values = tiles.transpose(0, 3, 1, 2)
        if self.batch == 1:
            logits = np.concatenate([self.session.run(None, {self.name: v[None]})[0] for v in values])
        else:
            logits = self.session.run(None, {self.name: values})[0]
        if logits.shape != (64, 13):
            raise ValueError("ONNX model must return [64,13] logits or [1,13] for batch-one models")
        p = np.exp(logits-logits.max(axis=1, keepdims=True))
        p /= p.sum(axis=1, keepdims=True)
        obs = Observation(p.reshape(8,8,13)[::-1].reshape(64,13).copy())
        return obs.flipped() if orientation == "black" else obs


class ScreenshotRecognizer:
    """Bundled fenshot CNN, trained for varied 2D screenshot styles (MIT).

    Its flattened grayscale input, class order, and already-normalized output
    differ from the optional user-supplied RGB/logit ONNX contract above.
    Keep the upstream floating-point luma and half-pixel bilinear preprocessing.
    No chess position, starting layout or previous move enters the classifier.
    """
    MODEL_LABELS = "1KQRBNPkqrbnp"

    def __init__(self):
        import onnxruntime as ort
        ort.disable_telemetry_events()
        options = ort.SessionOptions()
        options.intra_op_num_threads = 2
        options.inter_op_num_threads = 1
        model = verify_bundled_model(ASSETS / "models/chess-tiles-v2.onnx", ASSETS / "models")
        self.session = ort.InferenceSession(
            str(model), sess_options=options,
            providers=["CPUExecutionProvider"])
        self.order = [self.MODEL_LABELS.index("1" if c == "." else c) for c in LABELS]
        self._views: dict[bool, tuple[np.ndarray, np.ndarray]] = {}

    @staticmethod
    def _board_luma(image: np.ndarray) -> np.ndarray:
        h, w = validate_bgr_image(image, allow_float=True)
        if min(h, w) < 80:
            raise ValueError("Board must be at least 80 pixels across")
        # Integer cvtColor rounds before resizing; retain the model's float luma.
        gray = image.astype(np.float32) @ np.array([.114, .587, .299], np.float32)
        return cv2.resize(gray, (256, 256), interpolation=cv2.INTER_LINEAR) / 255

    @staticmethod
    def _tiles_from_luma(board: np.ndarray) -> np.ndarray:
        return board.reshape(8, 32, 8, 32).transpose(0, 2, 1, 3)[::-1].reshape(64, 1024).copy()

    @staticmethod
    def tiles(image: np.ndarray) -> np.ndarray:
        return ScreenshotRecognizer._tiles_from_luma(ScreenshotRecognizer._board_luma(image))

    def _infer(self, tiles: np.ndarray) -> np.ndarray:
        values = self.session.run(["probs"], {"tiles": tiles})[0]
        if (values.shape != (len(tiles), len(LABELS)) or not np.isfinite(values).all()
                or np.any(values < 0) or np.any(values > 1)
                or not np.allclose(values.sum(axis=1), 1, atol=.02)):
            raise ValueError("Bundled screenshot model returned invalid probabilities")
        return values

    def _classify(self, tiles: np.ndarray, *, enhanced: bool = False) -> np.ndarray:
        cached = self._views.get(enhanced)
        if cached is None:
            values = self._infer(tiles)
        else:
            old_tiles, old_values = cached
            changed = np.any(tiles != old_tiles, axis=1)
            if not changed.any():
                return old_values
            if changed.all():
                values = self._infer(tiles)
            else:
                values = old_values.copy()
                values[changed] = self._infer(tiles[changed])
        self._views[enhanced] = tiles, values
        return values

    def _retry_exposure(self, board: np.ndarray, values: np.ndarray) -> np.ndarray:
        weak = np.flatnonzero(values.max(axis=1) < .80)
        if not len(weak):
            return values
        # Center and stretch the useful brightness range without letting a few
        # black or white pixels set the exposure. Bound the gain on flat images.
        dark, light = np.percentile(board, (2, 98))
        if light - dark < .10:
            return values
        gain = min(2.5, .85 / (light - dark))
        normalized = np.clip((board - float((dark + light) / 2)) * float(gain) + .5, 0, 1)
        edges = normalized - cv2.GaussianBlur(normalized, (5, 5), .85)
        sharpened = np.clip(normalized + .65 * edges, 0, 1)
        sharp_scores = self._infer(self._tiles_from_luma(sharpened)[weak])
        useful = sharp_scores.max(axis=1) >= .65
        if not useful.any():
            return values
        candidates = weak[useful]
        sharp_scores = sharp_scores[useful]
        plain_scores = self._infer(self._tiles_from_luma(normalized)[candidates])
        # If the unsharpened view has a clear conflicting label, sharpening
        # may have amplified an artifact. Keep the original scores there.
        compatible = ((plain_scores.max(axis=1) < .65)
                      | (plain_scores.argmax(axis=1) == sharp_scores.argmax(axis=1)))
        squares = candidates[compatible]
        result = values.copy()
        # A retry votes alongside the original, so a changed winner stays
        # below the .80 high-confidence threshold.
        result[squares] = (values[squares] + sharp_scores[compatible]) / 2
        return result

    def recognize(self, image: np.ndarray, orientation: str = "white") -> Observation:
        board = self._board_luma(image)
        values = self._classify(self._tiles_from_luma(board))
        if values.max(axis=1).min() < .80:
            # Dark pieces on textured backgrounds may have little contrast.
            # Retry a modest global contrast adjustment. A stronger score alone
            # is insufficient: all 64 class decisions must agree to select it.
            enhanced = np.clip((image.astype(np.float32)-127.5)*1.3+127.5, 0, 255)
            retry = self._classify(self.tiles(enhanced), enhanced=True)
            if np.array_equal(values.argmax(axis=1), retry.argmax(axis=1)):
                if retry.max(axis=1).min() > values.max(axis=1).min():
                    values = retry
            else:
                # Disagreement is evidence of uncertainty, not permission to
                # replace a piece with whichever view looks most confident.
                disputed = values.argmax(axis=1) != retry.argmax(axis=1)
                values = values.copy()
                values[disputed] = (values[disputed] + retry[disputed]) / 2
            values = self._retry_exposure(board, values)
        obs = Observation(values[:, self.order].copy())
        return obs.flipped() if orientation == "black" else obs


def create_recognizer(settings, custom_bank: Path | None = None, custom_model_root: Path | None = None):
    if settings.onnx_model:
        if custom_model_root is None and custom_bank is not None:
            custom_model_root = custom_bank.parent / "models"
        if custom_model_root is None:
            raise ValueError("A trusted app model folder is required for custom ONNX inference")
        return OnnxRecognizer(settings.onnx_model, custom_model_root)
    if settings.recognition_mode == "calibrated":
        if not custom_bank or not custom_bank.exists():
            raise ValueError("No calibrated piece set exists. Select the bundled screenshot model in Settings.")
        return TemplateRecognizer(custom_bank)
    return ScreenshotRecognizer()


def choose_orientation(obs: Observation, previous: chess.Board | None = None) -> Observation:
    if previous:
        expected = np.array([LABELS.index(p.symbol()) if (p:=previous.piece_at(s)) else 0 for s in chess.SQUARES])
        def score(o):
            return float(np.log(np.maximum(o.probabilities[np.arange(64), expected], 1e-6)).sum())
        return obs if score(obs) >= score(obs.flipped()) else obs.flipped()
    # Starting ranks provide strong orientation evidence; midgames may remain uncertain.
    labels = obs.labels
    rank_bias = sum((3.5-chess.square_rank(s)) * (1 if 0 < labels[s] < 7 else -1)
                    for s in chess.SQUARES if labels[s])
    return obs if rank_bias >= 0 else obs.flipped()
