#!/usr/bin/env python3
"""Original, licence-free sound effects for the reel (no music). Everything is synthesised (seeded, deterministic).

Reads src/timeline.json so every effect sits on the exact frame of its visual event.
Writes public/audio/sfx.wav. The level in the final mix is SFX_GAIN in scripts/render.sh.
"""
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
T = json.loads((ROOT / "src/timeline.json").read_text())
SR, FPS = 48000, T["fps"]; DUR = T["durationInFrames"] / FPS; N = int(DUR * SR)
REEL, SRC = zip(*T["sync"])               # cues are storyboard frames; the reel is re-timed to the voice
rng = np.random.default_rng(2026)
t_ = lambda d: np.arange(int(d * SR)) / SR


def filt(x, kind, f, o=2): return sosfilt(butter(o, np.array(f) / (SR / 2), kind, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def env(d, a=.002, k=8.0):
    t = t_(d); return np.minimum(1, t / a) * np.exp(-k * t) * np.minimum(1, (d - t) / .004)
def put(buf, x, at, g=1.0, pan=0.0):
    i = int(round(at * SR))
    if i < 0: x, i = x[-i:], 0
    x = x[: max(0, buf.shape[1] - i)]
    buf[0, i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2) * 1.414; buf[1, i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2) * 1.414


# ------------------------------------------------------------------ sound effects
def swell(d, lo, hi, peak=.6):
    t = t_(d); u = t / d; x = np.zeros_like(t); n = noise(d)
    for a, b, w in ((lo, lo * 2.2, 1 - u), (lo * 2, hi * .6, np.sin(np.pi * u)), (hi * .5, hi, u)): x += filt(n, "band", [a, min(b, 20000)]) * w
    return x * np.where(u < peak, (u / peak) ** 2, ((1 - u) / (1 - peak)) ** 1.6) * .8
def click(f, d=.05, k=110, nz=.5):
    return (np.sin(2 * np.pi * f * t_(d)) + nz * filt(noise(d), "high", 2500)) * env(d, .0006, k)
def crackle(d, n):
    x = np.zeros(int(d * SR))
    for _ in range(n):
        i = rng.integers(0, len(x) - 700); g = rng.uniform(.2, 1); x[i:i + 600] += filt(noise(600 / SR), "band", [2200, 9000]) * np.exp(-np.arange(600) / 110) * g
    return x
def fx(k):
    if k == "whoosh": return swell(.42, 350, 7000, .55) * .8
    if k == "paper": return swell(.55, 1500, 12000, .5) * .6 + crackle(.55, 46) * .35
    if k == "hit": t = t_(.7); return np.sin(2 * np.pi * np.cumsum(42 + 50 * np.exp(-t * 20)) / SR) * np.exp(-t * 6.5)
    if k == "impact": t = t_(.4); return (np.sin(2 * np.pi * np.cumsum(98 + 70 * np.exp(-t * 40)) / SR) * np.exp(-t * 13) + .28 * np.sin(2 * np.pi * 392 * t) * np.exp(-t * 16)) * .8
    if k == "tick": return click(2100, .04, 150) * .5
    if k == "print":                      # stepper motor of a thermal printer
        d = .24; t = t_(d); return (filt(noise(d), "band", [1400, 5200]) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 92 * t))) * .5 + np.sin(2 * np.pi * 740 * t) * .1) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .02)
    if k == "scan": d = .75; t = t_(d); return np.sin(2 * np.pi * np.cumsum(700 + 900 * t / d) / SR) * np.sin(np.pi * t / d) ** 2 * .22 + swell(d, 3000, 11000, .5) * .22
    if k == "magnet": x = np.zeros(int(.16 * SR)); a, b = click(1350, .07, 90), click(520, .12, 45, .3); x[: len(a)] += a; x[int(.012 * SR):int(.012 * SR) + len(b)] += b; return x * .85
    if k == "settle": t = t_(.6); return (np.sin(2 * np.pi * 131 * t) * np.exp(-t * 14) + .3 * np.sin(2 * np.pi * 784 * t) * np.exp(-t * 7) + .2 * np.sin(2 * np.pi * 1176 * t) * np.exp(-t * 9)) * .75
    if k == "tap": return click(1750, .06, 95, .4) * .9
    if k == "beep": t = t_(.11); return np.sin(2 * np.pi * 1976 * t) * np.minimum(1, t / .003) * np.minimum(1, (.11 - t) / .02) * .4
    if k == "lock": x = np.zeros(int(.2 * SR)); a, b = click(2600, .04, 130, .9), click(880, .1, 60, .8); x[: len(a)] += a * .7; o = int(.055 * SR); x[o:o + len(b)] += b; return x * .8
    if k == "flick": return swell(.12, 1800, 10000, .3) * .7 + np.pad(click(1100, .05, 100, .7) * .5, (int(.05 * SR), int(.02 * SR)))[: int(.12 * SR)]
    if k == "pop": t = t_(.45); return sum(np.where(t >= o, np.sin(2 * np.pi * f * (t - o)) * np.exp(-(t - o) * 13), 0) for f, o in ((880, 0), (1319, .085))) * .5
    if k == "rise": d = 1.2; t = t_(d); return sum(np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * (t / d) ** 2)) / SR) for f in (330, 440, 659)) / 3 * (t / d) ** 1.5 * np.minimum(1, (d - t) / .03) * .4
    if k == "bass": t = t_(1.5); return np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(44 + 62 * np.exp(-t * 16)) / SR)) * np.exp(-t * 3.2) + .16 * filt(noise(1.5), "high", 3500) * np.exp(-t * 9)
    raise KeyError(k)


def main():
    out = ROOT / "public/audio"; out.mkdir(exist_ok=True, parents=True)
    s = np.zeros((2, N))
    for i, e in enumerate(T["sfx"]):
        put(s, fx(e["type"]), np.interp(e["f"] / FPS, SRC, REEL), e["g"], [0, .22, -.22][i % 3] if e["type"] in ("flick", "magnet", "tick") else 0)
    tail = int(.5 * SR); s[:, -tail:] *= np.cos(np.linspace(0, np.pi / 2, tail))
    s *= .887 / np.abs(s).max()
    wavfile.write(out / "sfx.wav", SR, (s.T * 32767).astype(np.int16))
    print(f"{DUR}s, {len(T['sfx'])} effects")


if __name__ == "__main__": main()
