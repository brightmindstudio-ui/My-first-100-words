# Caisse Pro Maroc: end-of-year reel 2026

25 s vertical promo reel (1080×1920, 30 fps) built with [Remotion](https://remotion.dev). It is self-contained in this folder and does not touch the rest of the repository.

| File | What it is |
|---|---|
| `out/caisse-pro-maroc-reel-2026.mp4` | Final reel with voice-over and sound effects, no music |
| `out/caisse-pro-maroc-reel-2026-silent.mp4` | Silent master |
| `docs/voice-over.md` | Voice-over text with its times |
| `docs/timing-manifest.md` | Every shot and sound effect with in/out times |

## Commands

```bash
npm install
pip install numpy scipy opencv-python-headless onnx onnxruntime   # only for assets / audio / verify
npm run preview                  # Remotion Studio (set guides=true to see the safe area)
npm run render                   # silent master, then final MP4 with mastered audio
npm run render -- --date=2026-12-26   # posting on another day: recomputes the days left
npm run render -- --audio-only   # new voice-over or effects level, same picture (seconds)
npm run voice                    # recording -> pauses removed, phrases placed on their scenes
npm run verify                   # specs, glitch frames, price OCR (OCR needs tesseract)
npm run assets                   # rebuild cut-outs from public/reel-assets/source
npm run audio                    # rebuild sfx.wav from src/timeline.json
npm run manifest                 # rebuild docs/timing-manifest.md
```

## Where to change things

| To change | Edit |
|---|---|
| Any on-screen text, phone, website, CTA | `COPY` in `src/config.ts` |
| Days-left countdown | `PUBLISH_DATE` in `src/config.ts`, or `--date=` when rendering. Offer end is `OFFER_END` |
| Colours | `COLORS` in `src/config.ts` (blue and light green are sampled from the logo) |
| Voice-over | Put the recording at `voice/recording.wav`, set the phrase cuts and times under `voice` in `src/timeline.json`, then `npm run voice` and `npm run render -- --audio-only`. The effects dip under it automatically |
| Effects level | `SFX_GAIN` in `scripts/render.sh`, then `npm run render -- --audio-only` |
| Blur of the opening pack | `HOOK_BLUR` in `src/scenes/HookBrand.tsx` |
| Pack images | Replace the file in `public/reel-assets/source/`, update its coordinates in `scripts/prepare_assets.py`, run `npm run assets` |
| Logo | Extracted from `IMG_7875.WEBP`. Overwrite `logo_symbol.webp` and `logo_wordmark.webp` in `public/reel-assets/` and adjust `logo` in `src/generated/assets.json` |
| Shot timing | The scenes in `src/scenes/` and the cues in `src/timeline.json` use storyboard frames. `sync` in `src/timeline.json` maps reel seconds to storyboard seconds, so the picture follows the voice |

## Packs

| Slot | File | Shown as |
|---|---|---|
| PACK_01 | `IMG_7878.WEBP` | باك الطابليت |
| PACK_02 | `IMG_7876.WEBP` | باك الشاشة التاكتيل |
| PACK_03 | `IMG_7879.WEBP` | باك تاكتيل بالسكانر |
| PACK_04 | `IMG_7875.WEBP` | باك تاكتيل بلا خيوط |

To add another pack, add its crop, masks and coordinates to `scripts/prepare_assets.py`, then its beat in `src/scenes/Carousel.tsx` and its place in `LINEUP`.

## What was done to the product photos

- Hardware is cut out and upscaled 4×. Shapes are not redrawn.
- All amounts on the POS screens and receipts are replaced by blank grey bars, as are the receipt text lines.
- The tiny Caisse Pro Maroc marks on the `IMG_7875`, `IMG_7876` and `IMG_7879` hardware are re-set from the real logo, because they were illegible in the source.
- For the assembly shot, the parts of the drawer and printer hidden behind other parts are filled in from neighbouring pixels.

## Licences

Fonts: IBM Plex Sans Arabic and Plus Jakarta Sans (OFL, in `public/fonts`). Icons: Lucide (ISC). Sound effects: synthesised by `scripts/make_audio.py`, no third-party samples. Remotion is free for individuals and companies of up to three people; larger companies need a [licence](https://remotion.dev/license).
