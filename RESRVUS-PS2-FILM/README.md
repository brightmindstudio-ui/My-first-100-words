# RESRVUS — PS2-style salon film (built in-house, no paid services)

60 s, 30 fps, two formats: `output/RESRVUS_PS2_SALON_9x16_preview.mp4` (1080×1920) and
`output/RESRVUS_PS2_SALON_16x9_preview.mp4` (1920×1080, letterboxed like a game cutscene).

## How it is made
- `assets/references/`: the character sheets, robot, props and environments supplied by the client.
- `build/cutout.py`: cuts each pose and expression out of the sheets → `build/sprites/`.
- `build/engine.py`: a 2.5D cutscene engine. Sprites are staged in the environment paintings with perspective
  scale, cameras with moves and depth-of-field, walk bob and stride, breathing, talking nods, a jaw flap and smile warp,
  and the PS2 finish (half-resolution render, 15-bit dithered colour, blocky upscale, soft filter, vignette).
- `build/film.py`: the 18-shot list and staging for both formats.
- `build/timeline.json`: when each line (L01–L15 in `SCRIPT_DARIJA.md`) is spoken. It drives lip movement and subtitles.
- `build/audio.py`: original synthesized music, ambience and sound effects (start-up chime, ringtone, robot beeps,
  notification, whooshes), ducked under dialogue.
- `build/make_subs.py`: Darija subtitles, #FFD700, thin black outline.
- `build/render.sh wide|tall <out.mp4>`: renders everything (about 2 min per format on 4 cores).

## Adding the voices
1. Put the recorded files in `audio/` named by line code, e.g. `audio/L03_NADIA.wav`.
2. If a recorded line is longer or shorter than planned, update its `start`/`dur` in `build/timeline.json`.
   If the wording changed, update its `text` too, so the subtitles stay word for word.
3. Run `bash build/render.sh tall output/...` and `bash build/render.sh wide output/...`.
   The voice is mixed in automatically, and each mouth then moves to the real voice's loudness.

## Honest limits
Characters are flat cut-outs: they slide, bob, sway and change expression, but limbs don't bend.
The phone screen shows only the RESRVUS logo, a QR code to resrvus.com and the address; no app screens were invented.
