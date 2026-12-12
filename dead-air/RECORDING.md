# Record Mittens Is Watching

Download the game HTML separately and open it in Brave on Windows. The scene collection uses your
existing Chess Potter Native Camera, Wave:3 mic and Aitum Vertical installation.
The game itself works offline.

## First setup

1. Extract the OBS ZIP with **Extract All**. Open the game in a separate Brave window.
   Choose **☰ → Layout**, select your format and press **F11**. Leave that tab
   selected and the window open. The game remembers the layout.
2. In OBS, use **Scene Collection → Import** and select **Mittens-OBS.json**.
   Switch to the new collection ending in **+ Mittens TV** (or **+ Mittens** for the standard version). Your original collection
   stays available separately. This import adds two scenes to your existing set.
3. Choose the matching scene and check that the whole board and TV are visible.
   Check for movement on the game audio and mic meters. The game plays sudden
   loud sounds, so check levels before your take.

| Game layout | OBS scene | Recording control |
| --- | --- | --- |
| YouTube · 16:9 | 14 \| MITTENS IS WATCHING - YouTube | OBS **Start Recording** at 1920 × 1080 |
| Shorts · 9:16 | 14 \| Shorts - Mittens Is Watching | **Record** in the Aitum Vertical dock at 1080 × 1920 |

The two scenes share a single window. Record one format per take. Changing
the game layout preserves the current puzzle. Switch the game layout and
select the matching scene before starting the next recording. Check that
the output resolution in your OBS profile and Aitum settings matches the
table. The JSON is a scene collection and leaves your encoder, file location
and recording hotkeys alone.

## Put your face on the in-game TV

1. Start [ChessKingTattoo 6.1.0](https://github.com/understandingothers789-pixel/ChessKingTattoo/tree/v6.1.0) and OBS as usual. Double-click **Mittens.html** in your normal Brave profile. Allow local network access if prompted.
2. In **☰ → Settings**, select **ChessKingTattoo**. In the filter click **Copy Mittens key**. Paste it into the game, check **Remember for this file** if desired, then click **Pair**. Keep the key private.
3. Turn on **Show my face on restart** and click **Test on TV**. The cameo lasts one second by default, adjustable from 0.5 to 5 seconds. Escape skips it.
4. Next time, start the filter and OBS and double-click the same file. The filter supplies the processed video directly. OBS can keep using the existing Chess Potter source.

Discovery checks the local service without requesting frames. Pairing tests one signed request.
If the feed is unavailable, a short burst of static returns you to the game.
Try another restart when the filter is running. A webcam requires explicit selection.

## Framing and sound

- Black margins around the game in Brave are intentional. The OBS scenes
  center the image and crop those margins. A taller or higher-resolution
  display gives Shorts more source pixels. A 1080p landscape monitor scales
  approximately 608 × 1080 pixels up to the 1080 × 1920 vertical output.
- If the game is blank, open **LIVE | MITTENS - Brave (game + audio)** in
  Sources, select **Properties** and pick the game window. Both scenes share
  this selection. If the vertical scene is missing, check Aitum's Vertical
  Scenes dock and the selected scene collection.
- For a camera-free recording, hide **LIVE | FACECAM** and **V5.37 | Camera
  gold frame** using their eye icons in the selected scene. The scene keeps the board and dialogue clear of the camera.
- Game sound comes from Brave window audio capture. Close other audible
  Brave tabs. If Brave blocks autoplay, click inside the game. If the sound
  doubles, check for a global desktop mix capturing the same audio. On
  systems without window audio capture, use one desktop audio source instead.
- Keep this JSON private as it includes your existing scene and device settings.
  Share the HTML by itself if you want other people to play.
