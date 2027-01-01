# Resrvus 2027, fast cut (19 s, 30 fps)
Beat-cut New Year film in vertical (1080×1920) and square (1080×1080). Silent: the music is added afterwards.

- `config.js`: `bpm` (119), `offset` (seconds before the first beat), `beats` and `map`, which ties the film's steps to the beats. Change the tempo and every cut moves.
- The opening is 3D: `blender/eyes.py` (Blender 5 as the `bpy` Python module, Cycles) renders `assets/eyes/`. Its `BPM` must match `config.js`.
- App screens are real screenshots of the demo account; the business avatar is replaced by the initials "SD".

Render (Node, FFmpeg, Playwright with Chromium):
`node src/render.js --format vertical` and `--format square`.
Add `--audio song.mp3 --start 42.5` to lay a song under the picture.
