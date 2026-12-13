# Mittens Is Watching

Levy unplugged his chess bot. It still wants a game. Join Mittens the kitten
for three tapes of a fictional late-night broadcast starring Evil Levy.

[**Download Mittens.html**](https://github.com/understandingothers789-pixel/ChessStream-PGN-Recorder/raw/refs/heads/game/dead-air/dead-air/downloads/Mittens.html?download=1) and double-click the saved file in Brave. The game works offline.
Developers can rebuild **downloads/Mittens.html** with `python bundle.py`.

Play White. Each tape begins with mate in one. Each night adds one move, up to mate
in five on the final night. Click or drag a piece. To play by keyboard, tab to the
board, use the arrow keys to move, and press Enter or Space to select a piece
and its destination. Escape cancels the selection.
A wrong move costs a heart and rewinds. Lose the last heart and you can retry
that night. Ask a question beneath the monitor to switch between Mittens and
the bot. Select **Back to the game** to return to the previous speaker.
Hint shows a move. Use the tape button to select a different run or revisit
an unlocked night. Each tape has its own five puzzles, story and sign-off.
After Night 5, choose **Replay ending** to see that tape’s final image again
or **Next tape** to continue. The menu also offers free play against a casual
computer opponent.

## Recording layouts

Open **Game menu → Layout** to choose **YouTube · 16:9**, **Shorts · 9:16**
or **Auto · Fit window**. The fixed layouts center the game for OBS, with
a camera area to the left in landscape and above the board in portrait.
See [Recording instructions](RECORDING.md) for the matching OBS scenes.

To build a private copy from a Chess V6 LiveKing scene collection with
Aitum Vertical, run `python obs_scenes.py Chess_V600_LiveKing.json Mittens-OBS.zip`.
The ZIP contains the scene JSON and recording guide. Download the game separately.
Use a new output filename. Keep personal OBS exports out of version control.

Each tape and Midnight Run progress through sunset, frost, violet twilight,
an eclipse and a blood-red eye. Each has its own board, scenery and piece palette. The
night controls the art even as the number of moves remaining drops.
The original silhouettes and move highlights carry through all five styles.

## TV facecam

1. Start [ChessKingTattoo 6.1.0](https://github.com/understandingothers789-pixel/ChessKingTattoo/tree/v6.1.0) and OBS as usual. Double-click **Mittens.html** in your normal Brave profile. Allow local network access if prompted.
2. In **☰ → Settings**, select **ChessKingTattoo**. In the filter click **Copy Mittens key**. Paste it into the game, check **Remember for this file** if desired, then click **Pair**. Keep the key private.
3. Turn on **Show my face on restart** and click **Test on TV**. The cameo lasts one second by default, adjustable from 0.5 to 5 seconds. Escape skips it.
4. Next time, start the filter and OBS and double-click the same file. The filter supplies the processed video directly. OBS can keep using the existing Chess Potter source.

Discovery checks the local service without requesting frames. Pairing tests one signed request.
If the feed is unavailable, a short burst of static returns you to the game.
Try another restart when the filter is running. A webcam requires explicit selection.

Pairing is session-only unless you opt in. Remembered keys are encrypted in local
browser storage using a non-exportable key scoped to this file path. Only open
trusted copies. Replacing a file at the same path can give it access to the pairing.
**Forget pairing** removes the local credential. Moving the file, clearing browser
data, private browsing or revoking the key may require pairing again. Game save
exports omit pairing credentials.

The bundled client comes from [ChessKingTattoo 6.1.0](https://github.com/understandingothers789-pixel/ChessKingTattoo/blob/v6.1.0/checks/mittens-client.js).
With Node and Playwright installed, run `node checks/tattoo.cjs` after building
to exercise the download against simulated camera endpoints.

## Story progress

Clear a night with all three hearts and without using a hint to earn a star.
Open **Tape archive** from the menu to see your stars and replay endings
you’ve found. A diamond marks a night you’ve cleared without earning a star.

When browser storage is available, each unfinished story night remembers your
position, hearts and hint use across reloads and mode changes. **Restart**
lets you reset the current night, jump back to Night 1 of this tape or start
from Tape 1. Only the chosen night resets. The game keeps your unlocks and stars.

Browsers can give each downloaded copy separate storage. To carry progress
over, open **Tape archive → Transfer save → Download save** in the old copy.
Choose **Load save** in the new copy and select **Mittens-Save.json**. Both
copies’ unlocks, stars and best scores are kept. If both have a saved position
for the same night, the imported position takes priority.

## Midnight Run

Choose **Midnight Run** in the game menu for five puzzles drawn from the
three tapes. Each round adds one move to the required mate. You have three
hearts for the entire run and no hints. Finish with all three hearts to
see the perfect escape. Your best number of puzzles cleared is saved
separately. Leaving a run ends that attempt. Returning to story mode
restores your tape and night.

## Sights and sounds

Watch the forest and the gap below the monitor. Mittens sometimes walks
behind the panels, pauses and turns to look at you. Reduced motion shows
a still glimpse instead. On Night 5 the cat walks onto a less crowded row
of the board, changes for a moment, then vanishes. She returns throughout
the puzzle. The red-hooded bot walks up and down the edge of the screen,
stopping briefly to stare. Both visitors let clicks and drags pass through. The fluttering purr rises or falls in pitch after a mistake.

During puzzles, hover a selected piece over the wrong enemy piece and the
TV fills with snow and hisses. Even the right piece can have the wrong
target. Move away to end the warning without losing a heart. Play the wrong
capture and the host fires eye lasers at the square before the scare and
rewind. The monitor stays clearer than the board so you can see Mittens
staring back. Watch the smile after the first missed move and listen for two taps.

Random static lasts a quarter of a second, even over a correct move.
Each second of active play has a 1%, 2%, 4%, 8% or 16% chance of static on
Nights 1 through 5 respectively. These odds stay fixed throughout each puzzle. A capture warning stays active as long as
you hover over the wrong target. Free play has no static.

The soundtrack starts when you open the game if your browser allows it.
If autoplay is blocked, the first tap, click or keypress starts the music.
The pitch drops with each tape and the echo drifts out of tune as you lose
hearts. Select **Mute music** in the game menu to keep just the sound effects.

The game includes sudden audio and visual scares. The speaker button mutes
all audio. Reduced motion turns the snow and lasers into still images and
keeps the wrong-move portrait inside the monitor. Both wins and losses
can trigger scares.

## Puzzle sources

Each checkmate unlocks a short note about the combination you just played.
The positions and defenses follow these game scores.

### Tape 1 · The Upload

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

### Tape 2 · Game Review

The links below and for Tape 3 lead to the PGN Mentor collections used to
replay the source games.

| Night | Game | White starts on move |
| --- | --- | --- |
| 1 | [Capablanca vs. Marshall](https://www.pgnmentor.com/players/Marshall.zip), New York, 1910 | 43 |
| 2 | [Pillsbury vs. Fernandez](https://www.pgnmentor.com/players/Pillsbury.zip), Germany, 1900 | 8 |
| 3 | [Harrwitz vs. Anderssen](https://www.pgnmentor.com/players/Anderssen.zip), Breslau, 1848 | 15 |
| 4 | [Anderssen vs. NN](https://www.pgnmentor.com/players/Anderssen.zip), Berlin, 1866 | 48 |
| 5 | [Anderssen vs. Suhle](https://www.pgnmentor.com/players/Anderssen.zip), Breslau, 1859 | 19 |

### Tape 3 · Dead Air

| Night | Game | White starts on move |
| --- | --- | --- |
| 1 | [Pillsbury vs. Maróczy](https://www.pgnmentor.com/players/Pillsbury.zip), Paris, 1900 | 46 |
| 2 | [Morphy vs. Carr](https://www.pgnmentor.com/players/Morphy.zip), Birmingham, 1858 | 24 |
| 3 | [Alekhine vs. Verlinsky](https://www.pgnmentor.com/players/Alekhine.zip), Odessa, 1918 | 39 |
| 4 | [Pillsbury vs. Moreau](https://www.pgnmentor.com/players/Pillsbury.zip), Monte Carlo, 1903 | 28 |
| 5 | [Tal vs. Stean](https://www.pgnmentor.com/players/Tal.zip), Hastings, 1973 | 30 |

## Credits

Mittens Is Watching uses the repository's GPL-3.0-or-later license. The original pixel
art, music and effects are drawn and synthesized in the browser. The cat and
Levy portraits and the ending artwork were generated from supplied references.

- [chess.js 1.4.0](https://github.com/jhlywa/chess.js/tree/v1.4.0) supplies
  legal chess moves. Its ESM distribution is bundled as a browser script using
  esbuild with the global name ChessLib. [BSD license](vendor/chess-LICENSE.txt)
- [Jersey 10](assets/jersey10-OFL.txt) and [VT323](assets/vt323-OFL.txt)
  are distributed under the SIL Open Font License.

## Development note

The user reported 4% remaining in their five-hour usage period and switched from 6.3 Astro to 6.1 Terra for these additions.

The fullscreen scare zoom previously animated for 0.72 seconds after a 0.23-second delay. Its duration is now configurable in Settings and defaults to 1 second.
