# ChessStream image recognition review · November 29, 2026

The bundled piece classifier still matches FenShot's upstream MIT-licensed ONNX
file byte for byte. ChessStream pins it at
[`04d8bbb`](https://github.com/scoriiu/fenshot/tree/04d8bbb365e1abc679007cb1ac836fa2dc1e40ac).
The copy at [FenShot `e7a0e28`](https://github.com/scoriiu/fenshot/tree/e7a0e28)
has the same SHA-256
`883f6a8e639e6d6b6399b3fda0508ad772e3c6f9cefa2e678a13f27b9fa6248d`.
Recent ChessStream commits before this change dealt with recording lifecycle,
PGN recovery, sound, and UI. Its last recognizer source change was
`202c897` on October 23.

| Candidate | What changed and how it fits |
| --- | --- |
| [FenShot](https://github.com/scoriiu/fenshot/blob/e7a0e28/packages/fenshot/src/recognize.ts) | The upstream recognition pipeline now tries alternative crops and searches past implausible grids. Its approximately 1.3 MB model and input contract still match ChessStream's. A bounded fallback for empty grids fits live capture without switching to a second populated board when the first is briefly obscured. |
| [ChessQ Lite and Nano](https://huggingface.co/joelseytre/chessq-lite), [ChessQueries paper](https://arxiv.org/abs/2608.30762) | Lichess uses ChessQ Lite for image import. The publisher now lists V6 Nano and Lite ONNX variants, with 12M and 32M parameters. They address photographs as well as digital diagrams. Their weights carry a noncommercial license, and the published research benchmarks do not establish accuracy or CPU latency on the same stream frames. |
| [2D Chess OCR](https://github.com/AndrewSpano/2d-chess-ocr#benchmarks) | Its end-to-end detector handles multiple digital boards and predicts orientation and turn. The reported model timing uses an RTX 4090, and its accuracy benchmark allows either orientation. It merits a separate comparison on clips with PiP or hard-to-find boards before adapting the CPU portable. |

## Changes in ChessStream

- During automatic localization, a confidently empty checkerboard triggers
  one more search. The alternate crop must be separate and show one confident
  king of each color. The same fallback applies to automatic video replay
  localization.
- A cached crop that loses its checkerboard pattern is withheld from the
  live recognizer. After half a second since the last search, this triggers
  reacquisition ahead of the normal two-second scan. Geometry changes and
  missing boards clear frame stability so an old crop cannot help confirm a
  new position. OCR can still inspect the surrounding context.
- The bundled recognizer reuses scores only when a square's preprocessed
  input is exactly the same. Changed tiles are batched through ONNX together.
  The base and contrast retry each have a single bounded cache, for roughly
  520 KiB total. The existing uncertainty policy still sees both separate
  readings. The worker caches image-space scores and applies the current
  orientation even when the pixels are identical.

## Measurements

Compared dev `1aba7ba` with this change using Python 3.12, pinned
ONNX Runtime 1.24.4 and OpenCV 4.12 on Linux CPU. Inputs were the 104
game-order board crops from the `real` and `themes` fixtures, with
ground-truth orientation from the manifests. Each variant had a fresh model.
Timing covers preprocessing, inference and the existing contrast retry,
excluding localization, capture, OCR and PGN processing.

| Image variant | Exact boards before → after | Median time before → after | p95 before → after |
| --- | ---: | ---: | ---: |
| Original PNGs | 104/104 → 104/104 | 5.56 → 1.15 ms | 12.26 → 7.40 ms |
| 320 px, JPEG quality 40 | 104/104 → 104/104 | 5.02 → 2.22 ms | 9.88 → 6.77 ms |
| 192 px, JPEG quality 30, brightness ×0.72 | 103/104 → 103/104 | 9.66 → 4.29 ms | 13.00 → 9.75 ms |
| Two-tile pawn move, 150 alternating reads | Correct in both | 4.91 → 0.47 ms | 5.20 → 0.59 ms |

The hardest variant produced one error in both versions. The initial white
bishop on f1 in `lichess-fools-004.png` read as a black bishop at 0.51
confidence, with the white bishop second. The classifier still needs better
evidence for heavily obscured or degraded pieces. Compression may also change
pixels across the board, reducing cache reuse. These are controlled screenshots,
not a measurement of Windows capture or real YouTube error rates.

The Linux suite passed 333 tests with pinned runtimes. New regressions cover
the empty-grid diversion, recovery after a same-size screen layout change,
orientation changes on a static frame, and equivalence to a full inference
pass on the two-tile move.
