# Resrvus — New Year 2027 (12 s, 30 fps)
The pieces of the Resrvus logo write 2026, rebuild the 6 into a 7 at midnight, become January 2027, fill with bookings and close into the logo.

- `render/resrvus-new-year-2027-vertical.mp4` (1080×1920), `render/resrvus-new-year-2027-square.mp4` (1080×1080)
- No music: light sound effects only. Built on a 120 BPM grid; main hits at 2.0, 3.0, 5.5, 6.5 and 9.5 s.
- Text, colours, times and numbers: `config.js`. Appointment numbers are examples.

Render (Node, FFmpeg, Playwright with Chromium): `node src/sounds.js && node src/render.js --format vertical && node src/render.js --format square`
