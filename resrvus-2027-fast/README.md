# Resrvus 2027, fast cut (19 s, 30 fps)
Beat-cut New Year film in vertical (1080×1920) and square (1080×1080). Silent: the music is added afterwards.

The square render is synced to the song. The vertical render is still the earlier 119 BPM cut: re-render it before use.

- Synced to a 19.17 s song segment measured at 147 BPM (claps every 1.63 s from 0.45 s). The song itself is not in the repository.
- `config.js`: `bpm`, `offset` (seconds before the first beat), `beats` and `map`, which ties the film's steps to the beats. Change them and every cut moves, except the pre-rendered 3D opening.
- The opening is 3D: `blender/eyes.py` (Blender 5 as the `bpy` Python module, Cycles) renders `assets/eyes/`. `eyeLead` in `config.js` shifts it against the drums.
- App screens are real screenshots of the demo account; the business avatar is replaced by the initials "SD".

Render (Node, FFmpeg, Playwright with Chromium):
`node src/render.js --format vertical` and `--format square`.
Add `--audio song.mp3 --start 42.5` to lay a song under the picture.

Cover: `python blender/cover.py OUT_DIR` renders `cover-3d.png` (copy it to `assets/`), then `node src/cover.js` adds the logo and writes `render/resrvus-2027-cover-square.png`.
For the 9:16 Reel cover add `--tall` to `cover.py` (writes `cover-3d-tall.png`) and run `node src/cover.js tall`.
