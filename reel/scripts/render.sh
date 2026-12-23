#!/usr/bin/env bash
# Deterministic render: silent master from Remotion, then the audio mix is mastered and muxed with ffmpeg.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=out/caisse-pro-maroc-reel-2026; mkdir -p out
PROPS='"audio":false,"guides":false'; AUDIO_ONLY=
for a in "$@"; do case "$a" in
  --audio-only) AUDIO_ONLY=1 ;;
  --date=*) PROPS="$PROPS,\"publishDate\":\"${a#--date=}\"" ;;   # day the reel is posted: sets the countdown
  *) echo "Unknown option $a" >&2; exit 1 ;;
esac; done
[ -f public/audio/music.wav ] && [ -f public/audio/sfx.wav ] || python3 scripts/make_audio.py
BROWSER=(); [ -x /opt/pw-browsers/chromium ] && BROWSER=(--browser-executable=/opt/pw-browsers/chromium --chrome-mode=chrome-for-testing)

if [ -z "$AUDIO_ONLY" ]; then
  npx remotion render src/index.ts PromoReel2026 "$OUT-silent.mp4" --props="{$PROPS}" --muted \
    --codec=h264 --crf=13 --image-format=jpeg --jpeg-quality=96 --pixel-format=yuv420p --color-space=bt709 --x264-preset=slow \
    --concurrency="${CONCURRENCY:-4}" --log=error "${BROWSER[@]}"
fi

MASTER='volume=7dB,alimiter=limit=0.72:attack=3:release=60:level=false,aresample=48000,atrim=0:25,asetpts=PTS-STARTPTS'
if [ -f public/audio/voiceover.wav ]; then   # VO: music is side-chain ducked, voice stays on top
  ffmpeg -y -v error -i "$OUT-silent.mp4" -i public/audio/music.wav -i public/audio/sfx.wav -i public/audio/voiceover.wav -filter_complex \
    "[3:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=25,asplit[v1][v2];[1:a][v1]sidechaincompress=threshold=0.03:ratio=3:attack=15:release=250[m];[2:a]volume=-3dB[s];[m][s][v2]amix=3:normalize=0,$MASTER[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -movflags +faststart "$OUT.mp4"
else
  ffmpeg -y -v error -i "$OUT-silent.mp4" -i public/audio/music.wav -i public/audio/sfx.wav -filter_complex \
    "[1:a][2:a]amix=2:normalize=0,$MASTER[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -movflags +faststart "$OUT.mp4"
fi
ls -la out/*.mp4
