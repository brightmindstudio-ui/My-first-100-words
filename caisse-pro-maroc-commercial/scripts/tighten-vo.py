"""Remove pauses from the voice-over and speed it up (pitch preserved).
Writes public/assets/audio/voiceover_tight.wav and src/data/voMap.json
(segments: original start/end -> new start, in seconds, after speed-up)."""
import json, re, subprocess, sys

SRC = "public/assets/audio/voiceover.wav"
OUT = "public/assets/audio/voiceover_tight.wav"
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 1.2
PAD = 0.06  # silence kept on each side of a cut

dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", SRC]))
log = subprocess.run(["ffmpeg", "-i", SRC, "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = list(zip(starts, ends))

keep, cur = [], 0.0
for s, e in sil:
    if s <= 0.01:
        cur = max(0, e - PAD); continue
    keep.append((cur, s + PAD)); cur = e - PAD
if cur < dur - 0.05:
    keep.append((cur, dur))

parts, labels, segs, t = [], [], [], 0.0
for i, (a, b) in enumerate(keep):
    parts.append(f"[0:a]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS[s{i}]")
    labels.append(f"[s{i}]")
    segs.append({"origStart": round(a, 4), "origEnd": round(b, 4), "newStart": round(t / SPEED, 4)})
    t += b - a
graph = ";".join(parts) + ";" + "".join(labels) + f"concat=n={len(keep)}:v=0:a=1,atempo={SPEED}[out]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-filter_complex", graph, "-map", "[out]", "-ar", "48000", OUT], check=True)
json.dump({"speed": SPEED, "duration": round(t / SPEED, 3), "segments": segs}, open("src/data/voMap.json", "w"), indent=1)
print(f"{len(keep)} segments, new duration {t / SPEED:.2f}s")
