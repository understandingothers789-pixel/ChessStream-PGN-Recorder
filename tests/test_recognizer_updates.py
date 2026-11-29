"""Exercise the bundled model on image changes and stale screen geometry."""
from pathlib import Path
from types import SimpleNamespace

import chess
import cv2
import mss
import numpy as np

from chessstream import capture
from chessstream.domain import Region, Settings
from chessstream.games import GameManager
from chessstream.storage import Store
from chessstream.vision import BoardDetector, ScreenshotRecognizer


FIXTURES = Path(__file__).parent / "fixtures/real"


def read_board(ply, size=400):
    image = cv2.imread(str(FIXTURES / f"lichess-fools-{ply:03}.png"))
    return cv2.resize(image, (size, size), interpolation=cv2.INTER_AREA)


def test_incremental_inference_reuses_exact_tiles_and_detects_a_new_move(monkeypatch):
    recognizer = ScreenshotRecognizer()
    infer = recognizer._infer
    batches = []

    def count(tiles):
        batches.append(len(tiles))
        return infer(tiles)

    monkeypatch.setattr(recognizer, "_infer", count)
    first = read_board(0)
    second = first.copy()
    played = read_board(1)
    # A pawn move changes f2 and f3. Keep identical pixels everywhere else
    # so the regression measures tile reuse independently of video noise.
    second[250:350, 250:300] = played[250:350, 250:300]
    observed = recognizer.recognize(first)
    cold = ScreenshotRecognizer().recognize(second)
    observed.probabilities.fill(0)  # Consumers must not mutate the cache.
    warm = recognizer.recognize(second)
    repeated = recognizer.recognize(second, "black")
    expected = chess.Board()
    expected.push_san("f3")
    assert warm.placement() == cold.placement() == expected.board_fen()
    np.testing.assert_allclose(warm.probabilities, cold.probabilities, atol=1e-6)
    np.testing.assert_array_equal(repeated.probabilities, warm.probabilities[::-1])
    assert batches == [64, 2]


def test_exposure_retry_recovers_bishop_color_without_marking_it_certain():
    image = read_board(4, size=192)
    dim = (image * .72).astype(np.uint8)
    _, jpeg = cv2.imencode(".jpg", dim, [cv2.IMWRITE_JPEG_QUALITY, 30])
    observation = ScreenshotRecognizer().recognize(cv2.imdecode(jpeg, cv2.IMREAD_COLOR))
    expected = chess.Board()
    for move in ("f3", "e5", "g4", "Qh4#"):
        expected.push_san(move)
    assert observation.placement() == expected.board_fen()
    assert "f1" in observation.uncertain_squares()


def test_detection_skips_empty_checkerboard_for_real_position():
    screen = np.full((570, 1100, 3), 48, np.uint8)
    light = np.indices((8, 8)).sum(axis=0) % 2 == 0
    grid = np.where(light[..., None], [220, 230, 230], [97, 102, 118]).astype(np.uint8)
    screen[35:515, 30:510] = cv2.resize(grid, (480, 480), interpolation=cv2.INTER_NEAREST)
    detector = BoardDetector()
    recognizer = ScreenshotRecognizer()
    assert detector.detect(screen, recognize=recognizer.recognize)[0] is None
    screen[70:470, 625:1025] = read_board(3)
    rect, _ = detector.detect(screen, recognize=recognizer.recognize)
    assert rect is not None
    x, y, w, h = rect
    expected = chess.Board()
    for move in ("f3", "e5", "g4"):
        expected.push_san(move)
    assert recognizer.recognize(screen[y:y+h, x:x+w]).placement() == expected.board_fen()


def test_capture_reacquires_moved_board_before_periodic_scan(tmp_path, monkeypatch):
    store = Store(tmp_path)
    settings = Settings(detect_results=False, read_context=False, auto_record_opening=False,
                        orientation="white")
    manager = GameManager(store, settings)
    worker = capture.RecordingWorker(manager, Region(0, 0, 960, 460), preview_only=True)
    first = np.full((460, 960, 3), 48, np.uint8)
    moved = first.copy()
    first[30:430, 20:420] = read_board(0)
    moved[30:430, 500:900] = read_board(1)
    now = [1.0]
    iteration = [0]
    frames = [first, moved, moved]
    updates = []
    worker.update.connect(updates.append)

    class Screen:
        def __enter__(self):
            return self

        def __exit__(self, *_):
            pass

        def grab(self, _):
            return frames[iteration[0]]

    def wait(seconds):
        now[0] += seconds
        if seconds > .1:  # Advance only at the regular capture interval.
            iteration[0] += 1
            if iteration[0] == len(frames):
                worker.stop()
            elif iteration[0] == 2:
                settings.orientation = "black"
        return worker.stopping.is_set()

    monkeypatch.setattr(mss, "mss", Screen)
    monkeypatch.setattr(capture, "time", SimpleNamespace(monotonic=lambda: now[0]))
    monkeypatch.setattr(worker.stopping, "wait", wait)
    try:
        worker.run()
        assert len(updates) == 3
        assert updates[0]["preview_fen"].split()[0] == chess.STARTING_BOARD_FEN
        expected = chess.Board()
        expected.push_san("f3")
        assert updates[1]["preview_fen"].split()[0] == expected.board_fen()
        assert updates[2]["orientation"] == "black"
    finally:
        store.close()
