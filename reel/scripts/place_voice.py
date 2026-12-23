#!/usr/bin/env python3
"""voice/recording.wav -> public/audio/voiceover.wav

Cuts the recording into the phrases listed under "voice" in src/timeline.json, drops the pauses
between them, and puts each phrase at its time in the reel ("at", seconds). "in"/"out" are seconds
in the recording. "voiceTempo" speeds the voice up slightly; its pitch does not change.
"""
import json, subprocess
from math import gcd
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parent.parent
T = json.loads((ROOT / "src/timeline.json").read_text()); SR = 48000
sr, x = wavfile.read(ROOT / "voice/recording.wav")
x = x.astype(float) / (np.iinfo(x.dtype).max if x.dtype.kind == "i" else 1)
if x.ndim > 1: x = x.mean(1)
g = gcd(SR, sr); x = resample_poly(x, SR // g, sr // g)
v = T.get("voiceTempo", 1)
if v != 1:
    raw = ["-f", "f64le", "-ar", str(SR), "-ac", "1"]
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", *raw, "-i", "-", "-af", f"atempo={v}", *raw, "-"], input=x.tobytes(), capture_output=True, check=True).stdout)
out = np.zeros(int(SR * T["durationInFrames"] / T["fps"])); end = 0
for c in T["voice"]:
    s = x[int(c["in"] / v * SR):int(c["out"] / v * SR)].copy(); a, b = int(.004 * SR), int(.03 * SR)
    s[:a] *= np.linspace(0, 1, a); s[-b:] *= np.cos(np.linspace(0, np.pi / 2, b))
    i = int(c["at"] * SR); assert i >= end and i + len(s) <= len(out), f"phrase at {c['at']} overlaps or runs past the end"
    out[i:i + len(s)] = s; end = i + len(s)
out *= .89 / np.abs(out).max()
wavfile.write(ROOT / "public/audio/voiceover.wav", SR, (out * 32767).astype(np.int16))
print("voice placed:", ", ".join(f"{c['at']:.2f}-{c['at'] + (c['out'] - c['in']) / v:.2f}" for c in T["voice"]))
