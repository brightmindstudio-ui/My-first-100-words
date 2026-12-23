#!/usr/bin/env python3
"""Original instrumental (120 BPM, electronic/funk, cuts fall on the beat) and interface sounds for the iPhone reel. Synthesised, seeded, licence-free, no voice.
Writes public/audio/iphone_music.wav and iphone_sfx.wav (separate stems)."""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
from make_audio import SR, t_, filt, noise, env, put, swell, click, fx
R = Path(__file__).resolve().parent.parent; T = json.loads((R / "src/iphone/timeline.json").read_text())
DUR = T["durationInFrames"] / T["fps"]; N = int(DUR * SR); rng = np.random.default_rng(31)
BEAT = 60 / 120; BAR = 4 * BEAT; S16 = BEAT / 4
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
    keys, low, dr, gt, pd = (np.zeros((2, N)) for _ in range(5)); t = np.arange(N) / SR; pump = np.ones(N)
    LAST = T["end"]; GAP = (T["burst"] - .5, T["burst"])                                   # short breath before the packs burst out
    on = lambda x: 0 <= x < LAST and not (GAP[0] <= x + 1e-6 < GAP[1])
    for b in range(int(np.ceil(DUR / BAR))):
        t0 = b * BAR; root, ch = CH[b % 4]; final = t0 >= LAST; busy = t0 >= T["burst"]
        for m in ch: put(pd, pad(m, min(BAR + .4, DUR - t0)), t0, .055, rng.uniform(-.5, .5))
        for s_, l in ([(0, 14)] if final else [(0, 3), (6, 2), (10, 3), (13, 1.5)] if b % 2 == 0 else [(0, 3), (3, 2), (7, 2), (10, 4)]):
            x = t0 + s_ * S16
            if final and t0 > LAST + .01: continue
            if on(x) or final:
                for k, m in enumerate(ch): put(keys, rhodes(m, l * S16 if not final else 2.4, .85), x + k * .006, .105, -.3 + .2 * k)
        if final:
            if t0 < LAST + .01: put(low, bass(root, 1.8, .9), t0, .22)
            continue
        for s_, n, l in [(0, 0, 2.4), (3, 12, 1), (6, 0, 1.6), (7, 7, 1), (10, 10 if b % 2 else 12, 1.4), (12, 0, 1.6), (14, 3 if b % 4 == 0 else 7, 1.4)]:
            if on(t0 + s_ * S16): put(low, bass(root + n if root + n < 57 else root + n - 12, l * S16, .9), t0 + s_ * S16, .23)
        for s_ in range(16):
            x = t0 + s_ * S16
            if not on(x): continue
            if s_ % 4 == 0:
                put(dr, kick(), x, .42); i = int(x * SR); u = np.arange(min(N - i, int(.3 * SR))) / (.3 * SR); pump[i:i + len(u)] = np.minimum(pump[i:i + len(u)], .70 + .30 * u)
            if s_ in (4, 12): put(dr, snare(), x, .18, .05)
            put(dr, hat(s_ % 4 == 2 and busy), x + (.010 if s_ % 2 else 0), (.080 if s_ % 4 == 2 else .040) * rng.uniform(.85, 1.1), .25)
            if busy and s_ in (2, 5, 7, 9, 11, 15): put(gt, mute({2: 71, 5: 74, 7: 71, 9: 76, 11: 74, 15: 71}[s_] - (2 if b % 4 == 2 else 0), .9), x, .16, -.45)
    x = reverb(keys * pump + pd * pump + gt, 1.7, .24) + low * (.6 + .4 * pump) + reverb(dr, .7, .06)
    put(x, swell(1.0, 400, 9000, .96), T["burst"] - 1.0, .07); put(x, swell(.9, 400, 9000, .96), LAST - .9, .05)
    x = x * np.minimum(1, t / .05) * np.minimum(1, np.maximum(0, (DUR - t) / 1.3)) ** .8
    duck = np.ones(N)
    for c in [T["search"], T["result"], T["tap"], T["end"] + .4]: duck = np.minimum(duck, 1 - .28 * np.interp(t, [c - .04, c, c + .10, c + .32], [0, 1, 1, 0]))
    return x * duck

# ---------------------------------------------------------------- interface sounds
def tone(fs, d=.5, k=9, gap=.0): t = t_(d); return sum(np.where(t >= i * gap, np.sin(2 * np.pi * f * (t - i * gap)) * np.exp(-np.maximum(0, t - i * gap) * k), 0) for i, f in enumerate(fs)) / len(fs)
def tap(): x = click(1500, .05, 120, .35) * .8; y = np.sin(2 * np.pi * 210 * t_(.06)) * env(.06, .001, 70); y[: len(x)] += x; return y
def ripple(): d = .28; t = t_(d); return np.sin(2 * np.pi * np.cumsum(900 + 500 * t / d) / SR) * np.exp(-t * 15) * .4
def glassy(): return tone([2349, 3520, 5274], .5, 13) * .8
def key(): return click(rng.uniform(1700, 2100), .03, 210, .8) * rng.uniform(.75, 1)
def bloom(): d = .9; t = t_(d); return tone([523, 784, 1047, 1568], d, 4, .05) * np.minimum(1, t / .05) + swell(d, 700, 9000, .3) * .16
def slide(): return swell(.38, 900, 5200, .35) * .7
def buzz():
    """Phone vibration on a table, one short burst."""
    d = np.arange(int(.22 * SR)) / SR
    return np.tanh(2.2 * np.sin(2 * np.pi * 165 * d)) * (.75 + .25 * np.sin(2 * np.pi * 31 * d)) * np.minimum(1, d / .01) * np.minimum(1, (.22 - d) / .05)

def sfx():
    x = np.zeros((2, N)); P = lambda s, at, g=1.0, p=0.0: put(x, s, max(0, at), g, p)
    P(glassy(), .03, .26); P(tone([1319, 1976], .7, 7, .07), .05, .22)                                                             # notification
    P(buzz(), .30, .13); P(buzz(), .60, .13); P(fx("hit"), .02, .20)                                                                 # alarm: 8 days left
    P(slide(), T["unlock"] - .02, .24); P(tone([988, 1319], .35, 13, .05), T["unlock"] + .28, .10)
    for i, c in enumerate(T["type"]["text"]): P(key(), T["type"]["from"] + i * T["type"]["step"], .17 if c != " " else .22, rng.uniform(-.2, .2))
    P(tap(), T["search"], .40); P(tone([1047, 1568], .5, 9, .07), T["search"] + .2, .16)
    P(tap(), T["result"], .42); P(bloom(), T["result"] + .08, .20)
    for s in T["scrolls"]: P(slide(), s["at"], .18); P(glassy(), s["at"] + .32, .09)
    P(tap(), T["tap"], .48); P(ripple(), T["tap"] + .03, .18)
    b = T["burst"]; P(fx("whoosh"), b - .06, .22); P(fx("hit"), b, .20); P(fx("settle"), b + .38, .24); P(glassy(), b + .36, .18)
    for s in T["swipes"]: P(slide(), s - .05, .27); P(tap(), s + .2, .22)
    o = T["offer"]; P(fx("whoosh"), o - .1, .16); P(fx("hit"), o + .02, .22); P(tap(), o + .15, .22); P(tap(), o + .36, .28)
    e = T["end"]; P(fx("whoosh"), e - .1, .14); [P(fx("pop"), e + .06 + i * .07, .12, -.4 + .27 * i) for i in range(4)]
    P(glassy(), e + .42, .24); P(tone([1319, 1976, 2637], 1.6, 3, .05), e + .43, .15); P(fx("hit"), e + .4, .18); P(glassy(), e + .64, .16)
    return reverb(x, 1.0, .10)

if __name__ == "__main__":
    for name, s, peak in (("music", music(), .50), ("sfx", sfx(), .60)):
        s = s / np.abs(s).max() * peak; wavfile.write(R / f"public/audio/iphone_{name}.wav", SR, (np.clip(s, -1, 1).T * 32767).astype(np.int16)); print(name, s.shape[1] / SR)
    # small mix for the Studio preview only
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", R / "public/audio/iphone_music.wav", "-i", R / "public/audio/iphone_sfx.wav", "-filter_complex", "amix=2:normalize=0", "-b:a", "192k", R / "public/audio/iphone_preview.mp3"], check=True)
