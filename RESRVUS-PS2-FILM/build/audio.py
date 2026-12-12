"""Original soundtrack and sound design for the PS2-style RESRVUS film (all synthesized here).
Voice lines are mixed in from ../audio/Lxx_*.wav when present, placed by timeline.json.
python3 audio.py <out.wav>"""
import sys, os, json, numpy as np
import soundfile as sf

SR = 48000; DUR = 60.0; N = int(SR * DUR)
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, '..', 'audio')
TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))['lines']
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.2):
    e = np.ones(n); ia = max(1, int(a * SR)); ir = max(1, min(n, int(r * SR)))
    e[:ia] = np.linspace(0, 1, ia); e[-ir:] *= np.linspace(1, 0, ir) ** 2; return e
def adsr(n, a, d, s, r):
    e = np.full(n, s, float); ia, idd, ir = int(a * SR), int(d * SR), int(r * SR)
    e[:ia] = np.linspace(0, 1, ia); e[ia:ia + idd] = np.linspace(1, s, idd)[:max(0, min(idd, n - ia))]
    e[-ir:] *= np.linspace(1, 0, ir); return e
def lp(x, k):  # one-pole low-pass
    y = np.empty_like(x); a = 0.0
    for i, v in enumerate(x): a += k * (v - a); y[i] = a
    return y
def lp_fast(x, cutoff):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, cutoff, 'low', fs=SR, output='sos'), x)
def hp_fast(x, cutoff):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, cutoff, 'high', fs=SR, output='sos'), x)
def bp_fast(x, lo, hi):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)

L = np.zeros((2, N))
def add(x, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR); x = x[:max(0, N - i)]
    L[0, i:i + len(x)] += x * gain * (1 - max(0, pan)); L[1, i:i + len(x)] += x * gain * (1 + min(0, pan))

# ---------------- music ----------------
M = np.zeros(N)
BPM = 96; beat = 60 / BPM; bar = 4 * beat
def pad(chord, d, bright=0.3):
    t = t_(d); x = np.zeros_like(t)
    for m in chord:
        for det in (-0.08, 0.08):
            f = hz(m) * 2 ** (det / 12); x += np.sign(np.sin(2 * np.pi * f * t)) * 0.25 + np.sin(2 * np.pi * f * t)
    x = lp_fast(x, 900 + 1800 * bright); return x * adsr(len(t), 0.4, 0.2, 0.8, 0.5) / (len(chord) * 3)
def pluck(m, d=0.35, bright=1.0):
    t = t_(d); f = hz(m)
    x = (2 * ((f * t) % 1) - 1) * 0.6 + np.sin(2 * np.pi * f * t)
    return lp_fast(x, 2500 * bright) * np.exp(-t * 9)
def bass(m, d):
    t = t_(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sign(np.sin(2 * np.pi * f * t))
    return lp_fast(x, 400) * adsr(len(t), 0.01, 0.1, 0.7, 0.08)
def kick():
    t = t_(0.35); f = 110 * np.exp(-t * 18) + 42
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def snare():
    t = t_(0.25); return (bp_fast(rng.standard_normal(len(t)), 1500, 6000) * 0.6 + np.sin(2 * np.pi * 190 * t) * 0.5) * np.exp(-t * 18)
def hat(o=False):
    t = t_(0.18 if o else 0.05); return hp_fast(rng.standard_normal(len(t)), 7000) * np.exp(-t * (20 if o else 70)) * 0.5
def madd(x, t0, g=1.0):
    i = int(t0 * SR); x = x[:max(0, N - i)]; M[i:i + len(x)] += x * g

# start-up chime (original): rising arpeggio + shimmer
for k, m in enumerate([60, 64, 67, 71, 74, 79]):
    madd(pluck(m + 12, 1.2), 0.15 + k * 0.09, 0.35)
madd(pad([60, 67, 71, 76], 2.6, 0.6), 0.1, 0.5)

# Section A (problem) 2.5 – 25.1 : A minor, sparse, slightly tense
A = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]]   # Am F G E
AB = [45, 41, 43, 40]
t0 = 2.5; i = 0
while t0 < 24.0:
    c = i % 4
    madd(pad(A[c], bar, 0.2), t0, 0.55)
    for b in range(4):
        tb = t0 + b * beat
        if tb >= 24.0: break
        madd(bass(AB[c], beat * 0.9), tb, 0.55 if b % 2 == 0 else 0.35)
        if t0 >= 8.6:
            madd(hat(), tb + beat / 2, 0.25)
            if b in (0, 2): madd(kick(), tb, 0.55)
            if b in (1, 3) and t0 >= 12: madd(snare(), tb, 0.22)
        if t0 >= 12 and b in (0, 2):
            madd(pluck(A[c][2] + 12, 0.3, 0.6), tb + beat * 0.75, 0.16)
    t0 += bar; i += 1
# riser into the solution
rt = t_(1.1); madd(hp_fast(rng.standard_normal(len(rt)), 2000) * (rt / 1.1) ** 2 * 0.35, 24.0)
# Section B (solution) 25.1 – 57.4 : bright C major, fuller groove
B = [[60, 64, 67, 71], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]  # Cmaj7 G Am F
BB = [36, 43, 45, 41]
MEL = [[76, 74, 72, 74], [74, 71, 67, 71], [72, 76, 79, 76], [77, 76, 72, 69]]
t0 = 25.1; i = 0
while t0 < 57.4:
    c = i % 4; full = t0 >= 29.0
    madd(pad(B[c], bar, 0.55), t0, 0.5)
    for b in range(4):
        tb = t0 + b * beat
        if tb >= 57.4: break
        madd(bass(BB[c], beat * 0.45), tb, 0.6); madd(bass(BB[c] + 12, beat * 0.4), tb + beat / 2, 0.3)
        madd(kick(), tb, 0.6 if b in (0, 2) or full else 0)
        madd(hat(b == 3), tb + beat / 2, 0.3); madd(hat(), tb, 0.12)
        if b in (1, 3): madd(snare(), tb, 0.3)
        if full: madd(pluck(MEL[c][b], 0.5), tb, 0.2)
    t0 += bar; i += 1
# outro sting at the end card
for k, m in enumerate([72, 76, 79, 84]): madd(pluck(m, 1.6), 57.45 + k * 0.08, 0.3)
madd(pad([48, 60, 64, 67, 72], 2.6, 0.7), 57.4, 0.6)

# duck music under dialogue
duck = np.ones(N)
for l in TL:
    a = int((l['start'] - 0.15) * SR); b = int((l['start'] + l['dur'] + 0.2) * SR)
    duck[max(0, a):min(N, b)] = 0.45
duck = lp_fast(duck, 6)
M *= duck
L[0] += M * 0.55; L[1] += M * 0.55

# ---------------- ambience ----------------
def noise(d): return rng.standard_normal(int(d * SR))
def street(d):
    x = lp_fast(noise(d), 500) * 0.25 + bp_fast(noise(d), 1500, 4000) * 0.02
    return x
def room(d):  # salon: soft murmur + distant dryer
    t = t_(d); return lp_fast(noise(d), 300) * 0.18 + bp_fast(noise(d), 2500, 5000) * 0.012 * (0.6 + 0.4 * np.sin(t * 0.7))
for a, b, kind in [(0, 5.0, 's'), (5.0, 8.6, 'r'), (8.6, 22.5, 's'), (22.5, 25.1, 'r'), (25.1, 53.3, 's'), (53.3, 60, 'r')]:
    x = (street if kind == 's' else room)(b - a) * env(int((b - a) * SR), 0.15, 0.15)
    add(x, a, 0.5)
# a passing car under the walk
ct = t_(3.0); car = lp_fast(noise(3.0), 700) * np.exp(-((ct - 1.5) / 0.7) ** 2) * 0.6
add(car, 1.0, 0.6, pan=-0.4)

# ---------------- foley ----------------
def heel():
    t = t_(0.09); return (bp_fast(rng.standard_normal(len(t)), 1800, 6000) * 0.7 + np.sin(2 * np.pi * 900 * t) * 0.3) * np.exp(-t * 60)
def robostep():
    t = t_(0.05); return np.sin(2 * np.pi * 1400 * t) * np.exp(-t * 90) * 0.4
for k in range(10): add(heel(), 0.02 + 0.5 * k, 0.25 + 0.04 * k)
for k in range(15): add(robostep(), 0.15 + k / 3, 0.15)
for k in range(4): add(heel(), 8.6 + 0.5 * k, 0.35, pan=0.3)

def ringtone():
    out = np.zeros(int(0.8 * SR))
    for k, m in enumerate([84, 88, 91, 88]):
        t = t_(0.17); x = (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t)) * np.exp(-t * 10)
        i = int(k * 0.18 * SR); out[i:i + len(x)] += x
    t = t_(0.8); out += np.sign(np.sin(2 * np.pi * 150 * t)) * 0.08 * (np.sin(2 * np.pi * 22 * t) > 0)
    return out
add(ringtone(), 5.0, 0.35)
def click(f=2500, d=0.02): t = t_(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 200)
add(click(), 5.72, 0.3)
def beep(f, d, g=1.0): t = t_(d); return np.sin(2 * np.pi * f * t) * env(len(t), 0.005, 0.03) * g
add(np.concatenate([beep(620, 0.12), np.zeros(int(0.05 * SR)), beep(480, 0.16)]), 8.35, 0.15)

def robot(kind):
    if kind == 'sad':
        t = t_(0.5); f = 900 * np.exp(-t * 1.6); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, 0.15)
        t2 = t_(0.4); f2 = 700 * np.exp(-t2 * 2.0); x2 = np.sin(2 * np.pi * np.cumsum(f2) / SR) * env(len(t2), 0.01, 0.2)
        return np.concatenate([x, np.zeros(int(0.06 * SR)), x2])
    if kind == 'happy':
        out = []
        for m in [84, 88, 91, 96]:
            t = t_(0.09); out.append(np.sign(np.sin(2 * np.pi * hz(m) * t)) * 0.4 * env(len(t), 0.003, 0.02))
        return np.concatenate(out)
    t = t_(0.18); return (np.sin(2 * np.pi * 1300 * t) * (np.sin(2 * np.pi * 30 * t) > 0)) * env(len(t), 0.003, 0.05) * 0.6
add(robot('chirp'), 0.9, 0.12); add(robot('happy'), 3.2, 0.12)
add(robot('chirp'), 10.4, 0.12, pan=0.3)
add(robot('sad'), 19.4, 0.2)
add(robot('happy'), 27.7, 0.22)
add(robot('chirp'), 32.8, 0.1, pan=0.3)
add(robot('happy'), 46.2, 0.15, pan=0.3)
add(robot('happy'), 54.0, 0.14)

def whoosh(d=0.6):
    t = t_(d); x = bp_fast(rng.standard_normal(len(t)), 600, 5000) * np.sin(np.pi * t / d) ** 2; return x * 0.6
for tw in (25.0, 32.85, 46.85, 53.2): add(whoosh(), tw - 0.3, 0.25)
def sparkle():
    out = np.zeros(int(0.9 * SR))
    for k in range(9):
        f = hz(96 + (k * 5) % 12); t = t_(0.25); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 18)
        i = int(k * 0.07 * SR); out[i:i + len(x)] += x
    return out
add(sparkle(), 27.8, 0.12)
def ding():
    out = np.zeros(int(1.2 * SR))
    for k, m in enumerate([88, 95]):
        t = t_(1.0); x = (np.sin(2 * np.pi * hz(m) * t) + 0.2 * np.sin(2 * np.pi * hz(m) * 2.76 * t)) * np.exp(-t * 4)
        i = int(k * 0.11 * SR); out[i:i + len(x)] += x
    return out
add(ding(), 47.25, 0.28)
add(ding(), 35.2, 0.12)

# ---------------- voices ----------------
found = []
for l in TL:
    for f in sorted(os.listdir(AUD)) if os.path.isdir(AUD) else []:
        if f.startswith(l['code'] + '_') and f.lower().endswith('.wav'):
            x, sr = sf.read(os.path.join(AUD, f), always_2d=True); x = x.mean(1)
            if sr != SR:
                from scipy.signal import resample_poly
                x = resample_poly(x, SR, sr)
            x = x / (np.abs(x).max() + 1e-9) * 0.7
            add(x, l['start'], 1.0, pan=0.12 if l['who'] == 'NADIA' else -0.12); found.append(l['code'])
print('voice lines mixed:', found or 'none (none recorded yet)')

L /= max(1.0, np.abs(L).max() / 0.95)
sf.write(sys.argv[1], L.T, SR, subtype='PCM_24')
