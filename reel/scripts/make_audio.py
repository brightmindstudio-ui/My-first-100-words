#!/usr/bin/env python3
"""Original, licence-free sound for the reel. Everything is synthesised (seeded, deterministic).

Reads src/timeline.json so every effect sits on the exact frame of its visual event.
Writes public/audio/music.wav (already ducked under key SFX) and public/audio/sfx.wav.
"""
import json
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

ROOT = Path(__file__).resolve().parent.parent
T = json.loads((ROOT / "src/timeline.json").read_text())
SR, FPS = 48000, T["fps"]; DUR = T["durationInFrames"] / FPS; N = int(DUR * SR)
rng = np.random.default_rng(2026)
BPM, OFF = 120, 0.2                       # beat grid shifted so beats land on 2.2 s and 4.2 s
B = 60 / BPM
t_ = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def filt(x, kind, f, o=2): return sosfilt(butter(o, np.array(f) / (SR / 2), kind, output="sos"), x)
def noise(d): return rng.standard_normal(int(d * SR))
def env(d, a=.002, k=8.0):
    t = t_(d); return np.minimum(1, t / a) * np.exp(-k * t) * np.minimum(1, (d - t) / .004)
def saw(f, d, n=14):
    t = t_(d); return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, n) if f * k < 15000) * .6
def put(buf, x, at, g=1.0, pan=0.0):
    i = int(round(at * SR))
    if i < 0: x, i = x[-i:], 0
    x = x[: max(0, buf.shape[1] - i)]
    buf[0, i:i + len(x)] += x * g * np.sqrt((1 - pan) / 2) * 1.414; buf[1, i:i + len(x)] += x * g * np.sqrt((1 + pan) / 2) * 1.414


# ------------------------------------------------------------------ instruments
def kick():
    t = t_(.32); f = 47 + 110 * np.exp(-t * 38)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11) + .25 * filt(noise(.32), "high", 3000) * np.exp(-t * 300)
def clap():
    d = .24; t = t_(d); e = sum(np.where(t >= o, np.exp(-(t - o) * k), 0) for o, k in ((0, 160), (.011, 160), (.022, 22)))
    return filt(noise(d), "band", [900, 5200]) * e * .55
def hat(op=False):
    d = .2 if op else .05; return filt(noise(d), "high", 7500, 4) * env(d, .001, 20 if op else 85) * .4
def bass(m, d):
    x = saw(hz(m), d) + .7 * np.sin(2 * np.pi * hz(m) * t_(d)); t = t_(d)
    lo, hi = filt(x, "low", 320), filt(x, "low", 1500); w = np.exp(-t * 16)
    return np.tanh((lo * (1 - w) + hi * w) * 1.4) * env(d, .004, 3.2) * .75
def stab(ms, d=.22):
    x = sum(saw(hz(m) * c, d, 10) for m in ms for c in (.997, 1.003)) / len(ms)
    return filt(filt(x, "low", 3400), "high", 260) * env(d, .003, 13)
def pluck(m, d=.4):
    t = t_(d); f = hz(m); return (np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t * 22) * np.sin(2 * np.pi * 2 * f * t))) * env(d, .002, 9)
def pad(ms, d):
    t = t_(d); x = sum(saw(hz(m) * (1 + c * .003), d, 7) for m in ms for c in (-1, 0, 1)) / len(ms) / 2
    return filt(x, "low", 1100) * np.minimum(1, t / .35) * np.minimum(1, (d - t) / .3)

CH = [([57, 60, 64, 67, 71], 33), ([62, 66, 69, 72, 76], 38), ([60, 64, 67, 71, 74], 36), ([59, 62, 65, 69, 74], 40)]  # Am9 D9 Cmaj9 E7sus-ish
KEY = [0, 3, 5, 7, 10, 12, 15]


def music():
    dr, mu = np.zeros((2, N)), np.zeros((2, N)); K, C, H, O = kick(), clap(), hat(), hat(True); duck = np.ones(N)
    def lv(t):                            # arrangement, follows the storyboard
        if t < 2.2: return "tease"
        if t < 4.2: return "build"
        if t < 9.0: return "full"
        if t < 12.0: return "float"
        if t < 15.0: return "tight"
        if t < 18.3: return "full"
        if t < 21.2: return "lift"
        return "end"
    for q in range(-1, int(DUR / B * 4) + 1):
        t = OFF + q * B / 4; s = lv(t); st = q % 16; bar = (q // 16) % 4; sw = t + (B / 4 * .12 if q % 2 else 0)
        if t < 0 or t > 22.7: continue
        ch, root = CH[bar]
        if (st % 4 == 0 and s in ("full", "build", "lift", "tight")) or (s == "float" and st in (0, 10)) or (s == "tease" and st in (0, 8)) or (s == "end" and t < 21.4):
            put(dr, K, t, .7); i = int(t * SR); e = np.arange(int(.22 * SR)) / SR; j = min(N, i + len(e)); duck[i:j] = np.minimum(duck[i:j], (1 - .55 * np.exp(-e * 14))[: j - i])
        if s in ("full", "lift") and st in (4, 12): put(dr, C, t, .95)
        if s == "tight" and st in (4, 12): put(dr, C, t, .35)
        if s in ("full", "lift", "build") and st % 4 == 2: put(dr, O, t, .7, .25)
        if s in ("full", "tight", "lift") and st % 4 != 2: put(dr, H, sw, .65 if st % 2 == 0 else .38, -.25)
        if s in ("full", "lift") and st in (0, 3, 6, 8, 11, 14):
            put(mu, bass(root + {3: 12, 11: 10, 14: 7}.get(st, 0), .2), sw, .5)
        if s in ("build", "tight") and st in (0, 6, 10): put(mu, bass(root, .24), sw, .5)
        if s in ("full", "lift") and st in (2, 7, 10, 15): put(mu, stab(ch), sw, .62, .3 if st % 2 else -.3)
        if s in ("tease", "float", "tight", "lift") and st % 2 == 0:
            put(mu, pluck(69 + KEY[(q * 3 // 2 + bar) % 7]), sw, .26, .5 * np.sin(q))
        if s in ("tease", "build", "float", "lift") and st == 0: put(mu, pad(ch[:4], 2.0), t, .34)
    put(mu, pad([57, 64, 67, 71, 76], 3.7), 21.25, .5); put(mu, bass(33, 1.6), 22.57, .7)
    for i, m in enumerate((69, 72, 76, 81)): put(mu, pluck(m, 1.6), 22.57 + i * .06, .34, -.4 + .27 * i)
    # small room, sidechain
    ir = np.stack([filt(noise(.9), "low", 5200) * np.exp(-t_(.9) * 6.5) for _ in range(2)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
    mu = mu * duck + .22 * np.stack([fftconvolve(mu[c], ir[c])[:N] for c in range(2)])
    return dr * .8 + mu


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
    m, s = music(), np.zeros((2, N)); duck = np.zeros(N)
    for i, e in enumerate(T["sfx"]):
        at = e["f"] / FPS; put(s, fx(e["type"]), at, e["g"] * .62, [0, .22, -.22][i % 3] if e["type"] in ("flick", "magnet", "tick") else 0)
        if e["type"] in ("tap", "magnet", "print", "lock", "pop", "bass", "paper", "beep"):   # -3 dB under key effects
            a, b = int((at - .03) * SR), int((at + .28) * SR); duck[max(0, a):b] = 1
    k = int(.05 * SR); duck = fftconvolve(duck, np.hanning(k) / np.hanning(k).sum(), "same").clip(0, 1)
    m = m / np.abs(m).max() * .60 * 10 ** (-3 * duck / 20)
    m[:, :int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR)); tail = int(.5 * SR); m[:, -tail:] *= np.cos(np.linspace(0, np.pi / 2, tail)); s[:, -tail:] *= np.cos(np.linspace(0, np.pi / 2, tail))
    peak = np.abs(m + s).max(); g = min(1, .89 / peak)
    for name, x in (("music", m), ("sfx", s)): wavfile.write(out / f"{name}.wav", SR, (x.T * g * 32767).astype(np.int16))
    print(f"{DUR}s, {len(T['sfx'])} effects, mix peak before gain {peak:.2f}")


main()
