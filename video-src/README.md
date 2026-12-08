# Resrvus promo video — source

Renders `output/resrvus_promo.mp4` (1920x1080, 30 fps, 37.5 s).

1. `npm i three@0.170.0 playwright` and copy `node_modules/three` to `public/three`; copy Inter Display fonts to `public/fonts/`.
2. `node server.js` (serves `public/` on :8123)
3. `node render.js 0 1125 frames` — deterministic, time-driven Three.js frames via headless Chromium
4. `python3 audio.py score.wav` — original synthesized score + sound design (numpy/scipy)
5. `ffmpeg -framerate 30 -i frames/f_%05d.png -i score.wav -c:v libx264 -crf 15 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1 -c:a aac -b:a 256k resrvus_promo.mp4`
