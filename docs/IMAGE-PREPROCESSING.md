# Exposure and contrast experiments

ChessStream now retries weak pieces on an exposure-corrected version of the
board. It uses the 2nd and 98th grayscale percentiles as the dark and light
anchors, centers that range and adjusts its contrast with a bounded gain. This
avoids letting a few bright or dark pixels determine the exposure. Local
sharpening helps restore some edges softened by resampling.

The retry only reclassifies squares scoring below 0.80 in the existing reader.
The normalized but unsharpened view can veto a conflicting sharpened label.
The app averages the original and sharpened scores on squares where the retry
is usable. A changed label stays below 0.80. The retry works on a temporary
256 × 256 grayscale board and does not change the capture or recording rules.

## Comparison

The experiment compared average brightness shifts, gamma correction, percentile
levels, adaptive histogram equalization, sharpening, denoising and alternate
RGB channel mixes. Their effectiveness depended on the image degradation.
For instance, on the first eight image variants, forcing the mean toward
mid-gray increased wrong labels from 451 to 754. Single color channels fixed
some dim reads but increased overall errors. Percentile levels worked
especially well on washed-out and overbright boards. Sharpening helped with
blur, but could occasionally make mild dimming worse. The selective retry
combines those techniques without replacing strong reads.

The final comparison used 104 labeled browser board crops across 10
variants, for 1,040 reads and 66,560 square predictions. Eight variants
include the source images and controlled degradations. Two additional
variants combine gamma and reduced range or blur and a yellow cast.
Each row below contains 104 reads.

| Image variant | Exact boards before → after | Wrong squares before → after |
| --- | ---: | ---: |
| Original | 104 → 104 | 0 → 0 |
| 320 px JPEG | 104 → 104 | 0 → 0 |
| Dim 192 px JPEG | 103 → 104 | 1 → 0 |
| Dark | 96 → 96 | 8 → 8 |
| Overbright | 72 → 102 | 129 → 3 |
| Washed out | 71 → 90 | 129 → 19 |
| Blue cast | 104 → 104 | 0 → 0 |
| Blur | 18 → 18 | 184 → 163 |
| Gamma + reduced range | 104 → 104 | 0 → 0 |
| Mild blur + yellow cast | 104 → 104 | 0 → 0 |
| Total | 880 → 930 | 451 → 193 |

Wrong labels scoring at least 0.70 decreased from 63 to 46. Wrong labels
scoring at least 0.80 remained at 22. The white bishop missed on f1 in the
[previous review](IMAGE-RECOGNITION-2026-11-29.md) now has the correct leading
label and remains flagged as uncertain. A leading label alone does not
establish the next legal move.

Run `PYTHONPATH=. python scripts/evaluate_preprocessing.py` from the repo root
to reproduce the comparison inputs. To evaluate dev20, extract its
`chessstream` package into a clean directory and point `PYTHONPATH` there
when running the same script. The measurements use the pinned Linux CPU
runtime and a known board crop and orientation. The image variants are
correlated and do not measure the error rate on live YouTube recordings.
Median recognition time for original crops stayed between 1 and 1.5 ms.
The overbright variant went from 4.50 to 6.29 ms and the severely blurred
variant from 4.39 to 7.98 ms. These timings exclude capture and PGN work.

The 334-test Linux suite passed. Replay checks with native Chess.com
screenshots also preserved the expected PGNs through held drags and arrows.
