"""Measure the bundled reader on clean boards and controlled video degradations.

Run with PYTHONPATH pointing to the revision to evaluate. Frame order, transforms,
and ground truth are identical when comparing revisions. Does not write images.
"""
from pathlib import Path
import json
from time import perf_counter

import chess
import cv2
import numpy as np

from chessstream.domain import board_labels
from chessstream.vision import ScreenshotRecognizer


FIXTURES = Path(__file__).resolve().parents[1] / "tests/fixtures"
MANIFESTS = ("real/manifest.json", "themes/manifest.json", "themes/chesscom-ocean-manifest.json")


def jpeg(image, size, quality):
    image = cv2.resize(image, (size, size), interpolation=cv2.INTER_AREA)
    _, encoded = cv2.imencode(".jpg", image, [cv2.IMWRITE_JPEG_QUALITY, quality])
    return cv2.imdecode(encoded, cv2.IMREAD_COLOR)


def bytes_(pixels):
    return np.clip(pixels, 0, 255).astype(np.uint8)


def filtered(size, quality, transform, blur=None):
    def make(image):
        edited = jpeg(bytes_(transform(image.astype(np.float32))), size, quality)
        return cv2.GaussianBlur(edited, (5, 5), blur) if blur else edited
    return make


VARIANTS = {
    "Original": lambda image: image,
    "320 px JPEG": lambda image: jpeg(image, 320, 40),
    "Dim 192 px JPEG": filtered(192, 30, lambda pixels: pixels * .72),
    "Dark": filtered(256, 40, lambda pixels: pixels * .45),
    "Overbright": filtered(256, 40, lambda pixels: pixels * .58 + 105),
    "Washed out": filtered(256, 40, lambda pixels: pixels * .52 + 58),
    "Blue cast": filtered(224, 38, lambda pixels: pixels * [1.12, .78, .51] + [20, 8, 0]),
    "Blur": filtered(160, 30, lambda pixels: pixels, blur=.85),
    # Additional stress combinations tested after choosing the retry.
    "Gamma + reduced range": filtered(232, 34, lambda pixels: 180 * (pixels / 255) ** 1.6 + 33),
    "Mild blur + yellow cast": lambda image: cv2.GaussianBlur(
        jpeg(bytes_(image * [.62, .89, 1.03] + [17, 23, 14]), 208, 37), (3, 3), .65),
}


def samples():
    for name in MANIFESTS:
        path = FIXTURES / name
        for game in json.loads(path.read_text())["games"]:
            for frame in game["frames"]:
                image = cv2.imread(str(path.parent / frame["file"]))
                yield image, board_labels(chess.Board(frame["fen"])), frame["orientation"]


def report():
    cv2.setNumThreads(1)
    for kind, edit in VARIANTS.items():
        model = ScreenshotRecognizer()
        reads = []
        for image, expected, orientation in samples():
            edited = edit(image)
            start = perf_counter()
            read = model.recognize(edited, orientation)
            elapsed_ms = (perf_counter() - start) * 1000
            wrong = read.labels != expected
            scores = read.probabilities.max(axis=1)
            reads.append((wrong.sum(), (wrong & (scores >= .70)).sum(),
                          (wrong & (scores >= .80)).sum(), elapsed_ms))
        counts = np.asarray(reads)
        print(json.dumps({"variant": kind, "boards": len(reads),
                          "exact_boards": int((counts[:, 0] == 0).sum()),
                          "wrong_squares": int(counts[:, 0].sum()),
                          "wrong_at_070": int(counts[:, 1].sum()),
                          "wrong_at_080": int(counts[:, 2].sum()),
                          "p50_ms": round(float(np.median(counts[:, 3])), 2),
                          "p95_ms": round(float(np.percentile(counts[:, 3], 95)), 2)}), flush=True)


if __name__ == "__main__":
    report()
