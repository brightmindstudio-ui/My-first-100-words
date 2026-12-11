# Caisse Pro Maroc — "One order. Three destinations."

Vertical commercial (1080×1920, 30 fps, ~49 s), built with Remotion. Voice-over pauses are removed and it is sped up 1.2× (pitch kept); the scenes follow it automatically. Logo watermark in the background and Darija subtitles throughout.

## Commands
```bash
npm install
npm run studio     # live preview
npm run audio      # regenerate the music bed + SFX (made locally, no external service)
python3 scripts/tighten-vo.py 1.2   # remove pauses + speed up the voice-over (change 1.2 for another speed)
npm run render          # 9:16 Reels/TikTok -> renders/caisse-pro-maroc.mp4
npm run render:youtube  # 16:9 YouTube      -> renders/caisse-pro-maroc-youtube.mp4
npm run thumbnail       # YouTube thumbnail -> renders/youtube-thumbnail.png
```
If Chromium is somewhere else, set `REMOTION_BROWSER=/path/to/chrome-headless-shell`.

## Structure
- `public/assets/` — official logo, product photos (used untouched), voice-over, music/SFX, fonts (Montserrat, Inter, Noto Sans Arabic, OFL)
- `src/data/` — brand colors, on-screen copy, scene timing
- `src/scenes/` — 01 Hook · 02 Kiosk · 03 POS · 04 KDS · 05 Ecosystem · 06 Brand reveal
- `src/components/` — notification, order token, order card, connectors, glass panels

## Editing
- Scene cuts and speed: `src/data/timeline.ts` (computed from `src/data/voMap.json`)
- Subtitles: `src/data/subtitles.ts` (times in seconds of the original voice-over)
- On-screen copy: `src/data/script.ts`
