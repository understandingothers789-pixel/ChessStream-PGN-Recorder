# Dead Air

Five nights. Three hearts. One late-night chess broadcast that keeps going after
the host, Mara, disappears. Morrow the kitten has taken her microphone.

Open **index.html** in a modern browser. The game works offline. For a single
downloadable file, run `python bundle.py` and open **dist/Dead-Air.html**.

Play White. Night one is mate in one. Each night adds one move, up to mate
in five on the final night. Click or drag a piece.
A wrong move costs a heart and rewinds. Lose the last heart and you can retry
that night. The arrow beneath Morrow's feed lets you ask him questions.
Hint shows a move. The menu lets you revisit unlocked nights or play standard
chess against a casual computer opponent. The game saves night access and
the sound setting in browser storage where available.

The game includes sudden audio and visual scares. Mute with the speaker
button. With reduced motion enabled, wrong moves interrupt only the monitor
and the final portrait appears as a still image.

## The five finishes

Each checkmate unlocks a short note about the combination you just played.
These are the sources for the positions and the lines Morrow follows.

| Night | Game | White starts on move |
| --- | --- | --- |
| 1 | [The Immortal Game](https://en.wikipedia.org/wiki/Immortal_Game), Anderssen vs. Kieseritzky, 1851 | 23 |
| 2 | [The Opera Game](https://en.wikipedia.org/wiki/Opera_Game), Morphy vs. the Duke of Brunswick and Count Isouard, 1858 | 16 |
| 3 | [Réti vs. Tartakower](https://en.wikipedia.org/wiki/Double_check#Examples), Vienna, 1910 | 9 |
| 4 | [The Evergreen Game](https://en.wikipedia.org/wiki/Evergreen_Game), Anderssen vs. Dufresne, 1852 | 21 |
| 5 | [Timman vs. Short](https://en.wikipedia.org/wiki/Smothered_mate#Philidor's_mate), Tilburg, 1990 | 26 |

The Immortal and Evergreen puzzles use their famous published continuations.
Accounts differ on whether the players played out every move. For the last
puzzle, the [PGN Mentor collection](https://www.pgnmentor.com/players/Short.zip)
contains the full Tilburg game from round 14.

## Credits

Dead Air uses the repository's GPL-3.0-or-later license. The original pixel
art and sound are drawn and synthesized in the browser. The two monochrome
portraits were generated from cat imagery supplied for the game.

- [chess.js 1.4.0](https://github.com/jhlywa/chess.js/tree/v1.4.0) supplies
  legal chess moves. Its ESM distribution is bundled as a browser script using
  esbuild with the global name ChessLib. [BSD license](vendor/chess-LICENSE.txt)
- [Jersey 10](assets/jersey10-OFL.txt) and [VT323](assets/vt323-OFL.txt)
  are distributed under the SIL Open Font License.
