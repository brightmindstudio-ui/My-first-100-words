#!/usr/bin/env bash
# iPhone reel, 15 s: silent master from Remotion, then two finals (music + effects, effects only). No voice-over.
set -euo pipefail
cd "$(dirname "$0")/.."
PROPS='"audio":null,"guides":false'; ONLY=
for a in "$@"; do case $a in
  --audio-only) ONLY=1 ;;
  --date=*) PROPS="$PROPS,\"publishDate\":\"${a#--date=}\"" ;;   # day the reel is posted: sets the days-left number
esac; done
OUT=out/caisse-pro-maroc-iphone-reel; mkdir -p out
BROWSER=(); [ -x /opt/pw-browsers/chromium ] && BROWSER=(--browser-executable=/opt/pw-browsers/chromium --chrome-mode=chrome-for-testing)
if [ -z "$ONLY" ]; then
  npx remotion render src/index.ts IPhoneReel "$OUT-silent.mp4" --props="{$PROPS}" --muted \
    --codec=h264 --crf=15 --image-format=jpeg --jpeg-quality=95 --pixel-format=yuv420p --color-space=bt709 --x264-preset=medium \
    --concurrency="${CONCURRENCY:-4}" --log=error "${BROWSER[@]}"
fi
python3 scripts/iphone_audio.py
MUSIC_GAIN=${MUSIC_GAIN:-2dB}; SFX_GAIN=${SFX_GAIN:-2dB}   # lower = quieter
END='alimiter=limit=0.85:level=false,atrim=0:15,asetpts=PTS-STARTPTS[a]'
ENC=(-map 0:v -map "[a]" -c:v copy -c:a aac -ar 48000 -b:a 256k -movflags +faststart)
ffmpeg -y -v error -i "$OUT-silent.mp4" -i public/audio/iphone_music.wav -i public/audio/iphone_sfx.wav -filter_complex "[1:a]volume=$MUSIC_GAIN[m];[2:a]volume=$SFX_GAIN[s];[m][s]amix=2:normalize=0,$END" "${ENC[@]}" "$OUT.mp4"
ffmpeg -y -v error -i "$OUT-silent.mp4" -i public/audio/iphone_sfx.wav -filter_complex "[1:a]volume=$SFX_GAIN,volume=3dB,$END" "${ENC[@]}" "$OUT-no-music.mp4"
ls -la "$OUT"*.mp4
