import numpy as np, scipy.signal as sg, wave, sys
SR = 48000; DUR = 37.5; N = int(SR * DUR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)       # dry
RL = np.zeros(N); RR = np.zeros(N)     # reverb send
def mf(m): return 440.0 * 2 ** ((m - 69) / 12)
def put(buf, start, sig):
    i = int(start * SR)
    if i >= N: return
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), N - i); buf[i:i + n] += sig[:n]
def add(start, sig, pan=0.0, rev=0.0, gain=1.0):
    sig = sig * gain; l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    put(L, start, sig * l * 1.414); put(R, start, sig * r * 1.414)
    if rev: put(RL, start, sig * l * rev * 1.414); put(RR, start, sig * r * rev * 1.414)
def tt(d): return np.arange(int(d * SR)) / SR
def env_adsr(d, a, rel):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4)); e *= np.clip((d - t) / max(rel, 1e-4), 0, 1); return e
def lp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2), 'low'); return sg.lfilter(b, a, x)
def hp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2), 'high'); return sg.lfilter(b, a, x)
def bp(x, f1, f2, o=2): b, a = sg.butter(o, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return sg.lfilter(b, a, x)

# ---------- instruments ----------
def pad(notes, d, a=1.2, rel=1.5, bright=8.0, voices=5):
    t = tt(d); out = np.zeros(len(t))
    for m in notes:
        f0 = mf(m)
        for v in range(voices):
            det = (v - (voices - 1) / 2) * 0.09; f = f0 * 2 ** (det / 12); ph = rng.uniform(0, 2 * np.pi)
            for k in range(1, 16):
                if f * k > 6000: break
                out += np.sin(2 * np.pi * f * k * t + ph * k) * (1 / k) * np.exp(-k / bright)
    out *= env_adsr(d, a, rel) / (len(notes) * voices) * (1 + 0.08 * np.sin(2 * np.pi * 0.23 * t))
    return out
def pluck(m, d=0.6, bright=1.0):
    t = tt(d); f = mf(m); out = np.zeros(len(t))
    for k in range(1, 14):
        if f * k > 9000: break
        out += np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (4 + k * 3.0 / bright))
    return out * np.minimum(1, t / 0.002)
def bass(m, d):
    t = tt(d); f = mf(m); s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return np.tanh(s * 1.3) * env_adsr(d, 0.008, 0.06) * np.exp(-t * 1.2)
def kick(g=1.0):
    t = tt(0.55); f = 45 + 95 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 6.5) + lp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 90) * 0.25
    return s * g
def hat(d=0.06):
    t = tt(d); return hp(rng.standard_normal(len(t)), 7500) * np.exp(-t * 70)
def snare(g=1.0):
    t = tt(0.25); n = bp(rng.standard_normal(len(t)), 1200, 8000) * np.exp(-t * 22); body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return (n * 0.8 + body * 0.5) * g
def boom(d=4.0, f=38):
    t = tt(d); fr = f + 40 * np.exp(-t * 8); ph = 2 * np.pi * np.cumsum(fr) / SR
    s = np.sin(ph) * np.exp(-t * 1.1) + lp(rng.standard_normal(len(t)), 400) * np.exp(-t * 3) * 0.8 + lp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 18) * 0.3
    return np.tanh(s * 1.4)
def whoosh(d=0.9, peak=0.5, lo=300, hi=6000):
    t = tt(d); n = rng.standard_normal(len(t)); e = np.exp(-((t - peak) / (d * 0.28)) ** 2)
    sweep = np.clip(t / d, 0, 1)
    a = bp(n, lo, lo * 4); b = bp(n, hi / 4, hi)
    return (a * (1 - sweep) + b * sweep) * e
def blip(m, d=0.35, g=1.0):
    t = tt(d); f = mf(m); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 14) * np.minimum(1, t / 0.003) * g
def riser(d):
    t = tt(d); x = t / d; f = 180 * 2 ** (x * 3.2); ph = 2 * np.pi * np.cumsum(f) / SR
    tone = (np.sin(ph) + 0.4 * np.sin(2 * ph)) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(4 + 26 * x ** 2) / SR))
    noise = hp(rng.standard_normal(len(t)), 2500) * x ** 2
    return (tone * 0.35 + noise * 0.6) * x ** 1.6
def shimmer(d, base=86):
    t = tt(d); out = np.zeros(len(t))
    for i, m in enumerate([base, base + 7, base + 12, base + 16]):
        out += np.sin(2 * np.pi * mf(m) * t + i) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + i * 1.3) * t + i))
    return out * env_adsr(d, d * 0.6, d * 0.4) / 4
def click():
    t = tt(0.12); return (bp(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t * 90) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 60) * 0.5)

# ---------- harmony ----------
BEAT = 0.45; BAR = 1.8
CH = {'Dm': (38, [50, 53, 57, 64]), 'Bb': (34, [46, 50, 53, 60]), 'F': (41, [53, 57, 60, 67]), 'C': (36, [48, 52, 55, 62])}
PROG = ['Dm', 'Bb', 'F', 'C']
ARP = {'Dm': [62, 65, 69, 74, 76, 74, 69, 65], 'Bb': [58, 62, 65, 70, 72, 70, 65, 62], 'F': [60, 65, 69, 72, 76, 72, 69, 65], 'C': [60, 64, 67, 72, 74, 72, 67, 64]}

# ---------- ACT 1: awakening (0 - 5.4) ----------
add(0.0, pad([38, 45, 50], 6.2, a=3.0, rel=1.5, bright=3.0), rev=0.5, gain=0.55)       # dark drone
t = tt(5.6); add(0.0, np.sin(2 * np.pi * 36.7 * t) * np.clip(t / 5.0, 0, 1) ** 2 * env_adsr(5.6, 0.01, 0.4), gain=0.35)  # sub swell
add(0.75, whoosh(1.2, 0.5, 200, 5000), pan=-0.3, rev=0.4, gain=0.35)                     # light streak
add(1.6, shimmer(2.0, 86), rev=0.8, gain=0.10)
add(3.25, riser(0.25) * 0, gain=0)
add(3.45, boom(3.0, 36), gain=0.55)                                                      # eyes ignite
add(3.45, blip(81, 1.2, 1.0) + blip(88, 1.2, 0.6), rev=0.9, gain=0.22)
add(3.55, pad([50, 57, 62, 64, 69], 2.2, a=0.9, rel=1.0, bright=5.0), rev=0.6, gain=0.4)
add(4.45, whoosh(1.0, 0.45, 800, 9000), pan=0.3, rev=0.3, gain=0.14)                      # light sweep
add(4.9, riser(0.5), rev=0.3, gain=0.25)

# ---------- ACT 2+: music from 5.4 ----------
T0 = 5.4
bar_starts = np.arange(T0, 31.5 - 1e-6, BAR)
for bi, bs in enumerate(bar_starts):
    ch = PROG[bi % 4]; bn, pn = CH[ch]
    act_drums = bs >= 9.0 - 1e-6
    # pads (fuller after 9.0)
    add(bs, pad(pn, BAR + 1.0, a=0.35, rel=1.0, bright=6 if bs < 9 else 9), rev=0.45, gain=0.30 if bs < 9 else 0.34)
    # arp 16ths
    for k in range(16):
        st = bs + k * BEAT / 4
        if st >= 31.45: break
        m = ARP[ch][k % 8] + (12 if (k // 8) % 2 and bs >= 9 else 0)
        g = (0.10 if bs < 9 else 0.13) * (1.0 if k % 4 == 0 else 0.7)
        if bs >= 27.9 - 1e-6: g *= 0.8
        add(st, pluck(m, 0.5, bright=0.8 if bs < 9 else 1.2), pan=0.35 * np.sin(k * 0.9), rev=0.35, gain=g)
    # bass 8ths
    if bs >= 9.0 - 1e-6 or bs >= 7.2 - 1e-6:
        for k in range(8):
            st = bs + k * BEAT / 2
            if st >= 31.4: break
            m = bn + (12 if k % 2 else 0)
            add(st, bass(m, BEAT / 2 * 0.95), gain=0.26)
    # drums
    if act_drums:
        for k in range(4):
            st = bs + k * BEAT
            if st < 29.7: add(st, kick(), gain=0.75)
            if st < 29.7: add(st + BEAT / 2, hat(), pan=0.25, gain=0.12)
            if st < 29.7 and k % 2 == 1: add(st, snare(), pan=-0.05, rev=0.3, gain=0.22)
        for k in range(8):
            st = bs + k * BEAT / 2 + BEAT / 4
            if st < 29.6: add(st, hat(0.03), pan=-0.3, gain=0.05)

# activation hit at 5.4
add(5.4, boom(3.5, 40), gain=0.6)
add(5.4, whoosh(1.4, 0.15, 150, 3000), rev=0.6, gain=0.35)
add(5.4, pad([62, 69, 74, 76], 2.5, a=0.02, rel=2.0, bright=10), rev=0.8, gain=0.22)
for i in range(10):  # tiles pop
    add(5.4 + 0.25 + i * 0.09 + 0.3, blip([74, 76, 81, 84, 86, 88, 93, 96, 98, 100][i], 0.4, 0.9), pan=-0.8 + i * 0.17, rev=0.6, gain=0.07)

# transitions
for c in [9.0, 19.8, 27.9]:
    add(c - 0.55, whoosh(1.1, 0.55, 300, 7000), rev=0.35, gain=0.45)
    add(c, boom(1.6, 45), gain=0.35)
for c in [12.6, 16.2, 22.5, 25.2]:
    add(c - 0.45, whoosh(0.9, 0.45, 400, 8000), pan=0.4 if c in (12.6, 22.5) else -0.4, rev=0.3, gain=0.32)

# booking blips (scale tones by chord)
scale = [74, 76, 77, 79, 81, 84, 86]
for k in range(9): add(9.0 + 0.55 + k * 0.27, blip(scale[k % 7], 0.3), pan=-0.4 + k * 0.1, rev=0.5, gain=0.08)
for o in range(15): add(12.6 + 0.5 + o * 0.15, blip([81, 84, 86, 88, 91][o % 5], 0.25), pan=-0.5 + (o % 4) * 0.33, rev=0.5, gain=0.06)
for k in range(9): add(16.2 + 0.45 + k * 0.26, blip([77, 81, 84, 79, 82, 86, 84, 88, 89][k], 0.3), pan=0.5 - k * 0.12, rev=0.5, gain=0.075)
# notification ding (beat 1) and assistant chirp (beat 3)
add(19.8 + 0.45, blip(88, 0.8, 1.0) + blip(93, 0.8, 0.7), rev=0.7, gain=0.12)
add(25.2 + 0.7, blip(86, 0.25) , rev=0.5, gain=0.12); add(25.2 + 0.82, blip(93, 0.35), rev=0.6, gain=0.12)
# ecosystem: emblems arrive + build
for i in range(3): add(27.9 + 0.1 + i * 0.16 + 0.3, blip([74, 81, 86][i], 0.5), pan=[-0.6, 0.6, 0][i], rev=0.6, gain=0.12)
add(29.7, riser(1.8), rev=0.4, gain=0.5)
for k in range(16):  # snare roll accelerating
    st = 30.6 + 0.85 * (1 - (1 - k / 16) ** 1.6)
    add(st, snare(0.4 + 0.6 * k / 16), rev=0.3, gain=0.16)
rev_sw = pad([58, 62, 65, 69, 72], 1.6, a=1.5, rel=0.02, bright=10); add(29.9, rev_sw, rev=0.5, gain=0.25)

# ---------- ACT FINAL: brand reveal 31.5 ----------
add(31.5, boom(5.5, 34), gain=0.95)
add(31.45, whoosh(0.8, 0.1, 200, 9000), rev=0.8, gain=0.4)
add(31.5, pad([34, 46, 50, 53, 57, 60], 3.0, a=0.03, rel=2.0, bright=10), rev=0.7, gain=0.42)   # Bbmaj9
add(33.3, pad([41, 53, 57, 60, 67, 72], 4.2, a=0.6, rel=2.6, bright=9), rev=0.7, gain=0.38)    # F add9
add(31.5, shimmer(5.5, 89), rev=0.9, gain=0.09)
for i, d in enumerate([0, 0.14, 0.28, 0.48]):
    add(31.5 + 0.35 + d + 0.32, click(), pan=[-0.4, 0.4, -0.4, 0.4][i], rev=0.4, gain=0.35)
    add(31.5 + 0.35 + d + 0.32, blip([77, 81, 84, 89][i], 0.5), rev=0.6, gain=0.09)
add(33.95 - 0.3, shimmer(1.0, 96), rev=0.9, gain=0.10)      # glint
add(33.45, whoosh(1.2, 0.5, 1500, 10000), rev=0.6, gain=0.18)  # wordmark
add(34.35, blip(84, 1.5, 0.8) + blip(91, 1.5, 0.5), rev=0.9, gain=0.10)  # tagline
for k in range(8):  # gentle final arp
    add(33.3 + k * 0.225, pluck([65, 69, 72, 77, 79, 77, 72, 69][k], 0.8), pan=0.3 * np.sin(k), rev=0.6, gain=0.07 * (1 - k / 12))

# ---------- reverb ----------
def ir(seconds=2.8, seed=1):
    r = np.random.default_rng(seed); t = tt(seconds); n = r.standard_normal(len(t)) * np.exp(-t * 3.0 / seconds * 2.3)
    return lp(n, 7000) * (np.minimum(1, t / 0.02))
irl, irr = ir(seed=1), ir(seed=2)
wl = sg.fftconvolve(RL, irl)[:N]; wr = sg.fftconvolve(RR, irr)[:N]
sc = 0.18 / max(np.abs(wl).max(), np.abs(wr).max(), 1e-9) * max(np.abs(RL).max(), 1e-9)
L2 = L + wl * sc * 1.0; R2 = R + wr * sc * 1.0
mix = np.stack([L2, R2], 1)
mix = hp(mix.T, 25).T
# glue: soft saturation + normalisation
mix = mix / np.abs(mix).max() * 1.6
mix = np.tanh(mix) / np.tanh(1.6)
fade_in = np.minimum(1, np.arange(N) / (0.05 * SR)); fade_out = np.clip((DUR - np.arange(N) / SR) / 0.6, 0, 1)
mix *= (fade_in * fade_out)[:, None]
mix = mix / np.abs(mix).max() * 0.89
out = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'score.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('ok', out.shape)
