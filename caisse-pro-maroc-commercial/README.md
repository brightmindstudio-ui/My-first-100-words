# Caisse Pro Maroc — "One order. Three destinations."

Vertical commercial (1080×1920, 30 fps, 68 s), built with Remotion. The length follows the supplied Darija voice-over.

## Commands
```bash
npm install
npm run studio     # live preview
npm run audio      # regenerate the music bed + SFX (made locally, no external service)
npm run render     # -> renders/caisse-pro-maroc.mp4
```
If Chromium is somewhere else, set `REMOTION_BROWSER=/path/to/chrome-headless-shell`.

## Structure
- `public/assets/` — official logo, product photos (used untouched), voice-over, music/SFX, fonts (Montserrat, Inter, Noto Sans Arabic, OFL)
- `src/data/` — brand colors, on-screen copy, scene timing
- `src/scenes/` — 01 Hook · 02 Kiosk · 03 POS · 04 KDS · 05 Ecosystem · 06 Brand reveal
- `src/components/` — notification, order token, order card, connectors, glass panels

## Timing (cut on the voice-over's pauses)
| Scene | Time |
|---|---|
| 01 Hook | 0.0 – 10.2 s |
| 02 Borne self-order | 10.2 – 25.9 s |
| 03 Caisse tactile | 25.9 – 37.7 s |
| 04 Écran cuisine KDS | 37.7 – 47.9 s |
| 05 Écosystème | 47.9 – 58.1 s |
| 06 Logo + tagline | 58.1 – 68.0 s |

Edit `src/data/timeline.ts` to move the cuts.
