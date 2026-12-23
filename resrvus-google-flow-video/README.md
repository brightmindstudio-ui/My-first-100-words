# Resrvus — search to booking, 15-second film

- `render/final/resrvus-google-flow-square.mp4` (1080×1080)
- `render/final/resrvus-google-flow-vertical.mp4` (1080×1920)
- `render/preview/` low-resolution preview

## Setup
Needs Node 18+, FFmpeg and Playwright with Chromium.

```
npm install
npx playwright install chromium
```

## Render
```
npm run audio            # write the original track and the interface sounds
npm run beatmap          # find the hits in the audio, write beatmap.json
npm run audio            # once more, so interface sounds follow the new times
npm run preview
npm run render           # square
npm run render:vertical
npm run nomusic          # copies without music, interface sounds only
npm run qa               # stills of every scene in qa/frames
```

## Use your own licensed song
1. Put the file in `assets/audio/`, for example `song.mp3`.
2. In `config.js` set `audio.song: 'song.mp3'` and `audio.offset` to the second where the 15 s segment starts.
3. Run `npm run beatmap && npm run audio && npm run render && npm run render:vertical`.

Clicks, the PDF drop, the scan, publishing and the logo move to the strongest nearby hits of that song.
To retime by hand, edit `events` in `beatmap.json` and render again. `audio.sfxWithSong: 0` removes the interface sounds.

## Files
`config.js` all text, colours, sizes, services, booking data · `src/animation.js` easing and time helpers · `src/browser.js` the window ·
`src/app-ui.js` screens and travelling objects · `src/typography.js` headlines · `src/audio.js` music and sounds · `src/beatmap.js` beat detection · `src/renderer.js` frames, motion blur, encoding
