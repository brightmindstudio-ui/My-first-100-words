# Robot wave animation (7.5 s, 1920x1080, 30 fps, no audio)

- `rig.py` cuts the original robot image into layers (base, head, waving arm, fist arm, eye glow). At rest the layers recompose the original pixel-for-pixel, apart from a few seam pixels.
- `public/index.html` animates the layers. `window.renderAt(t)` is deterministic.
- Render: `node server.js &` then `FPS=120 node render.js 0 900 fr`
- Encode: `ffmpeg -framerate 120 -i fr/f_%05d.png -vf "tmix=frames=3,fps=30,format=yuv420p" -an -c:v libx264 -crf 16 out.mp4`
