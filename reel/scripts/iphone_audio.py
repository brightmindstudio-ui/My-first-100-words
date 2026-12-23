#!/usr/bin/env python3
"""Original instrumental (112 BPM, electronic/funk) and interface sounds for the iPhone reel. Synthesised, seeded, licence-free, no voice.
Writes public/audio/iphone_music.wav and iphone_sfx.wav (separate stems)."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
from make_audio import SR, t_, filt, noise, env, put, swell, click, fx
R = Path(__file__).resolve().parent.parent; T = json.loads((R / "src/iphone/timeline.json").read_text())
DUR = T["durationInFrames"] / T["fps"]; N = int(DUR * SR); rng = np.random.default_rng(31)
BEAT = 60 / 112; BAR = 4 * BEAT; S16 = BEAT / 4
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------------------------------------------------------- instruments
def rhodes(m, d, v=1.0):
    t = t_(d + .5); f = hz(m); mod = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) * (1.1 * v) + np.sin(2 * np.pi * 14 * f * t) * np.exp(-t * 26) * .22 * v
    return np.sin(2 * np.pi * f * t + mod) * np.minimum(1, t / .004) * np.exp(-t * 1.15) * np.where(t < d, 1, np.exp(-(t - d) * 11)) * v
def pad(m, d):
    t = t_(d); x = sum(((hz(m) * k * t + p) % 1) * 2 - 1 for k, p in ((1, 0), (1.004, .3), (.996, .7))) / 3
    return filt(x, "low", 850, 2) * np.minimum(1, t / .7) * np.minimum(1, (d - t) / .7)
def bass(m, d, v=1.0):
    t = t_(d); f = hz(m); saw = ((f * t) % 1) * 2 - 1; e = np.exp(-t * 9)
    x = np.sin(2 * np.pi * f * t) * .9 + filt(saw, "low", 420) * .45 + filt(saw, "band", [500, 1500]) * e * .25
    return np.tanh(x * 1.2) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .02) * v
def mute(m, v=1.0):
    d = .13; t = t_(d); f = hz(m); x = ((f * t) % 1) * 2 - 1
    return filt(x, "band", [700, 3600]) * np.exp(-t * 38) * v
def kick(): t = t_(.32); return np.sin(2 * np.pi * np.cumsum(47 + 95 * np.exp(-t * 42)) / SR) * np.exp(-t * 11)
def snare(): t = t_(.2); return (filt(noise(.2), "band", [900, 7500]) * np.exp(-t * 24) * .8 + np.sin(2 * np.pi * 192 * t) * np.exp(-t * 30) * .5)
def hat(o=False): d = .16 if o else .05; t = t_(d); return filt(noise(d), "high", 7800) * np.exp(-t * (20 if o else 85))
def reverb(x, d=1.6, mix=.2):
    t = t_(d); ir = np.stack([filt(rng.standard_normal(len(t)), "band", [280, 6500]) * np.exp(-t * 4.2) for _ in range(2)]); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
    return x + mix * np.stack([fftconvolve(x[c], ir[c])[: x.shape[1]] for c in range(2)])

# Em9  A13  Dmaj9  Bm7
CH = [(40, [55, 59, 62, 66]), (45, [55, 59, 61, 66]), (38, [54, 57, 61, 64]), (47 - 12, [57, 59, 62, 66])]
def music():
    keys, low, dr, gt, pd = (np.zeros((2, N)) for _ in range(5)); bars = int(np.ceil(DUR / BAR)); BREAK = (15, 16)      # bars without drums, under the product lift
    LAST = int(T["cta"] / BAR)
    for b in range(bars):
        t0 = b * BAR; root, ch = CH[b % 4]; full = 2 <= b < LAST and b not in BREAK
        for m in ch: put(pd, pad(m, min(BAR + .5, DUR - t0)), t0, .06, rng.uniform(-.5, .5))
        hits = [(0, 6), (10, 4)] if b < 2 or b in BREAK or b >= LAST else [(0, 3), (6, 2), (10, 3), (13, 1.5)] if b % 2 == 0 else [(0, 3), (3, 2), (10, 4)]
        for s, l in hits:
            if b >= LAST and s: continue
            for k, m in enumerate(ch): put(keys, rhodes(m, l * S16 if b < LAST else 2.6, .8 + .2 * (s == 0)), t0 + s * S16 + k * .006, .105, -.3 + .2 * k)
        if full:
            for s, n, l in [(0, 0, 2.6), (3, 12, 1), (6, 0, 1.6), (7, 7, 1), (10, 10 if b % 2 else 12, 1.4), (12, 0, 1.6), (14, 3 if b % 4 == 0 else 7, 1.4)]: put(low, bass(root + n if root + n < 57 else root + n - 12, l * S16, .9), t0 + s * S16, .23)
            for s in ([0, 7, 10] if b % 2 else [0, 6, 10]) + ([4, 12] if b >= 6 else []): put(dr, kick(), t0 + s * S16, .42 if s in (0, 10) else .26)
            for s in (4, 12): put(dr, snare(), t0 + s * S16, .17, .05)
            for s in range(16):
                sw = .012 if s % 2 else 0; put(dr, hat(s == 14 and b % 2 == 1), t0 + s * S16 + sw, (.085 if s % 4 == 2 else .042) * rng.uniform(.85, 1.1), .25)
            if b >= 4:
                for s, m in [(2, 71), (5, 74), (7, 71), (9, 76), (11, 74), (15, 71)]: put(gt, mute(m + (0 if b % 4 != 2 else -2), .9), t0 + s * S16, .16, -.45)
        elif b >= LAST: put(low, bass(root, 1.7, .8), t0, .2) if b == LAST else None
        else: put(low, bass(root, 1.2, .6), t0, .14)
    t = np.arange(N) / SR; pump = np.ones(N)
    for b in range(2, LAST):
        if b not in BREAK:
            for k in range(4): i = int((b * BAR + k * BEAT) * SR); u = np.arange(min(N - i, int(.3 * SR))) / (.3 * SR); pump[i:i + len(u)] = np.minimum(pump[i:i + len(u)], .74 + .26 * u)
    x = reverb(keys * pump + pd * pump + gt, 1.7, .26) + low * (.6 + .4 * pump) + reverb(dr, .7, .07)
    r = swell(1.9, 400, 9000, .97); put(x, r, 17 * BAR - 1.85, .05)
    f = np.minimum(1, t / 1.6) * np.minimum(1, np.maximum(0, (DUR - t) / 2.2)) ** .8
    x = x * f
    # dip under taps and the final call to action
    duck = np.ones(N)
    for c in [T["field"], T["search"], T["result"], T["menu"], *T["categories"], T["cta"]]:
        d = np.interp(t, [c - .06, c, c + .16, c + .5], [0, 1, 1, 0]); duck = np.minimum(duck, 1 - .34 * d)
    return x * duck

# ---------------------------------------------------------------- interface sounds
def tone(fs, d=.5, k=9, gap=.0): t = t_(d); return sum(np.where(t >= i * gap, np.sin(2 * np.pi * f * (t - i * gap)) * np.exp(-np.maximum(0, t - i * gap) * k), 0) for i, f in enumerate(fs)) / len(fs)
def tap(): x = click(1500, .05, 120, .35) * .8; y = np.sin(2 * np.pi * 210 * t_(.06)) * env(.06, .001, 70); y[: len(x)] += x; return y
def ripple(): d = .28; t = t_(d); return np.sin(2 * np.pi * np.cumsum(900 + 500 * t / d) / SR) * np.exp(-t * 15) * .4
def glassy(): return tone([2349, 3520, 5274], .5, 13) * .8
def key(): return click(rng.uniform(1700, 2100), .03, 210, .8) * rng.uniform(.75, 1)
def bloom(): d = .9; t = t_(d); return tone([523, 784, 1047, 1568], d, 4, .05) * np.minimum(1, t / .05) + swell(d, 700, 9000, .3) * .16
def slide(): return swell(.38, 900, 5200, .35) * .7
def sfx():
    x = np.zeros((2, N)); P = lambda s, at, g=1.0, p=0.0: put(x, s, at, g, p)
    n = filt(noise(6.0), "band", [90, 900]); t = t_(6.0); P(n * np.minimum(1, t / 1.0) * np.minimum(1, (6 - t) / 2.5), 0, .012)         # room tone
    P(glassy(), 1.34, .20); P(fx("whoosh"), 4.1, .10); P(tone([1319, 1976], .8, 6, .07), T["wake"], .24)
    P(slide(), T["unlock"], .17); P(tone([988, 1319], .4, 12, .05), T["unlock"] + .5, .12); P(glassy(), 7.12, .18)
    P(tap(), T["field"], .42); P(slide(), T["keyboard"], .07)
    for i, c in enumerate(T["type"]["text"]): P(key(), T["type"]["from"] + i * T["type"]["step"], .19 if c != " " else .24, rng.uniform(-.2, .2))
    P(tap(), T["search"], .42); P(tone([1047, 1568], .6, 8, .08), T["search"] + .3, .20)
    P(tap(), T["result"], .45); P(bloom(), T["result"] + .15, .24); P(glassy(), T["result"] + .95, .18)
    for s in T["scrolls"]: P(slide(), s["at"], .13)
    P(glassy(), 19.03, .18); P(tap(), T["menu"], .40); P(slide(), T["menu"] + .08, .09)
    for i, c in enumerate(T["categories"]): P(tap(), c, .44); P(ripple(), c + .03, .16); P(tone([[784, 880, 988, 1047, 1175][i]], .35, 14), c + .14, .11)
    e = T["extract"]; P(fx("rise"), e - .05, .22); P(swell(1.3, 500, 8000, .7), e, .10); P(fx("settle"), e + 1.22, .30); P(fx("scan"), e + 1.2, .10); P(fx("magnet"), T["dock"] + .62, .20)
    for c in T["trio"]: P(glassy(), c + .04, .22); P(tap(), c + .02, .13)
    P(fx("pop"), T["calendar"] + .05, .26); P(tap(), T["calendar"] + .78, .26); P(slide(), T["tag"], .13); P(fx("magnet"), T["tag"] + .62, .26); P(glassy(), T["tag"] + .6, .14)
    P(fx("whoosh"), T["endcard"] - .1, .10); [P(fx("settle"), T["endcard"] + .55 + i * .14, .12, -.4 + .27 * i) for i in range(4)]
    P(tone([659, 988, 1319, 1976], 1.6, 3.2, .09), T["logo"] + .1, .17)
    P(fx("hit"), T["cta"], .27); P(tone([165, 247, 330], 2.4, 1.6), T["cta"], .14); P(tone([1319, 1976, 2637], 1.8, 3, .02), T["cta"] + .02, .10)
    return reverb(x, 1.1, .10)

if __name__ == "__main__":
    for name, s, peak in (("music", music(), .50), ("sfx", sfx(), .60)):
        s = s / np.abs(s).max() * peak; wavfile.write(R / f"public/audio/iphone_{name}.wav", SR, (np.clip(s, -1, 1).T * 32767).astype(np.int16)); print(name, s.shape[1] / SR)
    # small mix for the Studio preview only
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", R / "public/audio/iphone_music.wav", "-i", R / "public/audio/iphone_sfx.wav", "-filter_complex", "amix=2:normalize=0", "-b:a", "192k", R / "public/audio/iphone_preview.mp3"], check=True)
