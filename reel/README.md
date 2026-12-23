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

---

# iPhone reel (15 s, no voice-over)

A second, separate composition, `IPhoneReel`: a lit iPhone on a blue velvet armchair, a liquid-glass notification, swipe up to Google, the website's categories, a tap on Minimarket, then the packs burst out of the phone and are swiped one by one. It ends with the offer date and the contact details.

| Task | Command |
|---|---|
| Preview | `npm run preview`, then choose **IPhoneReel** |
| Render | `npm run iphone:render` (`-- --audio-only` keeps the picture and only redoes the sound) |
| Check the export | `npm run iphone:verify` |
| Rebuild the background, wallpaper and website pictures | `npm run iphone:assets` |
| Rebuild music and effects | `npm run iphone:audio` |
| Rewrite the timing manifest | `npm run iphone:manifest` → `docs/iphone-timing-manifest.md` |

Files in `out/`: `caisse-pro-maroc-iphone-reel.mp4` (music and effects), `-no-music.mp4` (effects only, for adding a song inside Instagram), `-silent.mp4` (picture master).

**Where to change things**
- **Days left:** the red number in the first notification is counted from the posting day (`PUBLISH_DATE` in `src/config.ts`) to 31/12/2026. For another day: `npm run iphone:render -- --date=2026-12-26`.
- Text: `src/iphone/copy.ts`. Pack names: `src/config.ts`. Times: `src/iphone/timeline.json` (120 BPM, half a second per beat).
- Background: `public/iphone/source/phone_off.png` and `phone_on.png`. A new picture needs its crop in `scripts/iphone_plate.py` and the phone and screen rectangles in `src/iphone/stage.ts`.
- Category pictures: `public/iphone/source/site/`, downloaded from caissepromaroc.com. `scripts/iphone_site.py` covers every amount; a new picture needs its own rectangles there.
- Levels: `MUSIC_GAIN=-6dB SFX_GAIN=0dB npm run iphone:render -- --audio-only`.

**Notes**
- The glass bends the real picture behind it (SVG displacement inside `backdrop-filter`), which only Chromium draws. Render with Chrome.
- The Google and Safari screens are rebuilt for the film. The website uses its own title, photos and category names; prices are left out.
- Music and effects are original and synthesised. Google Sans, Inter and Lato are under the SIL Open Font License (`public/fonts/OFL-*.txt`).
