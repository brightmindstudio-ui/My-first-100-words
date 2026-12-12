#!/bin/bash
# Render one format: bash render.sh wide|tall <out.mp4>
set -e; cd "$(dirname "$0")"; FMT=$1; OUT=$2; WK=work_$FMT; mkdir -p $WK
NF=1800; P=4; CH=$(( (NF + P - 1) / P ))
for i in $(seq 0 $((P-1))); do a=$((i*CH)); b=$(( (i+1)*CH < NF ? (i+1)*CH : NF ))
  python3 film.py $FMT $WK/part$i.mkv $a $b & done; wait
: > $WK/list.txt; for i in $(seq 0 $((P-1))); do echo "file 'part$i.mkv'" >> $WK/list.txt; done
python3 audio.py $WK/mix.wav
python3 make_subs.py $FMT $WK/subs.ass
ffmpeg -v error -y -f concat -safe 0 -i $WK/list.txt -i $WK/mix.wav \
  -vf "ass=$WK/subs.ass:fontsdir=../assets/fonts" -af "loudnorm=I=-14:TP=-1.5:LRA=11" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t 60 "$OUT"
echo done $OUT
