#!/usr/bin/env bash
# Assemble: 9:16 cut + RESRVUS end card (0.5 s dissolve) + optional burned subtitles (subs.ass).
# usage: assemble.sh <work_dir> <out.mp4> [subs.ass]
set -euo pipefail
WK=$1; OUT=$2; SUBS=${3:-}
HERE=$(cd "$(dirname "$0")" && pwd)
python3 - "$WK" <<'EOF'
import sys, numpy as np
from scipy.io import wavfile
SR=48000; T=4.5; t=np.arange(int(SR*T))/SR; out=np.zeros_like(t)
def note(f,t0,dur,g):
    m=(t>=t0)&(t<t0+dur); tt=t[m]-t0
    out[m]+=g*np.sin(2*np.pi*f*tt)*np.exp(-tt/0.9)*(1-np.exp(-tt/0.01))
for f,t0 in [(523.25,0.3),(659.25,0.45),(783.99,0.6),(1046.5,0.8)]: note(f,t0,3.0,0.18)
note(130.81,0.3,3.5,0.25)
out/=np.abs(out).max()+1e-9; out*=0.5
wavfile.write(sys.argv[1]+'/endchime.wav',SR,(np.stack([out,out],1)*32767).astype(np.int16))
EOF
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WK/cut.mkv")
OFF=$(python3 -c "print(round($D-0.5,3))")
SUBF=""
if [ -n "$SUBS" ]; then SUBF=",ass=$SUBS:fontsdir=$HERE/../assets/fonts"; fi
ffmpeg -loglevel error -y -i "$WK/cut.mkv" -framerate 30 -i "${END_DIR:-$WK/../end}/e_%04d.png" -i "$WK/endchime.wav" \
  -filter_complex "[0:v]fps=30,format=yuv420p,setsar=1,settb=AVTB,setpts=PTS-STARTPTS${SUBF}[v0];[1:v]fps=30,format=yuv420p,setsar=1,settb=AVTB,setpts=PTS-STARTPTS[v1];[v0][v1]xfade=transition=fade:duration=0.5:offset=$OFF[v];\
[0:a]afade=t=out:st=$(python3 -c "print(round($D-0.8,3))"):d=0.8[a0];[2:a]adelay=$(python3 -c "print(int(($D-0.5)*1000))")|$(python3 -c "print(int(($D-0.5)*1000))")[a2];\
[a0][a2]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -profile:v high \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration -of compact "$OUT"
