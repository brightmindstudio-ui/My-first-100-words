"""Original 15 s bed for the promo: 120 BPM, soft plucks, round kick, warm pad. Cuts land on beats."""
import numpy as np, wave
SR = 48000; D = 15.0; N = int(SR * D); t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
def add(sig, at, g=1.0, pan=0.0):
    i = int(at * SR); n = min(len(sig), N - i)
    if n <= 0: return
    L[i:i+n] += sig[:n] * g * (1 - max(0, pan)); R[i:i+n] += sig[:n] * g * (1 + min(0, pan))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=0.6):
    x = np.arange(int(SR * d)) / SR; f = hz(m)
    e = np.exp(-x * 7) * np.minimum(1, x / 0.004)
    return (np.sin(2*np.pi*f*x) + 0.28*np.sin(4*np.pi*f*x)*np.exp(-x*10) + 0.08*np.sin(8*np.pi*f*x)*np.exp(-x*22)) * e
def kick():
    x = np.arange(int(SR * 0.32)) / SR; f = 46 + 70 * np.exp(-x * 34)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x * 11) * np.minimum(1, x / 0.003)
def clap():
    x = np.arange(int(SR * 0.12)) / SR; n = np.random.default_rng(3).normal(size=len(x))
    n = np.convolve(n, np.ones(14) / 14, "same")
    return n * np.exp(-x * 38) * np.minimum(1, x / 0.004)
def bass(m, d=0.42):
    x = np.arange(int(SR * d)) / SR
    return np.sin(2*np.pi*hz(m)*x + 0.5*np.sin(2*np.pi*hz(m)*x)) * np.minimum(1, x/0.01) * np.minimum(1, (d-x)/0.08)
def pad(ms, d):
    x = np.arange(int(SR * d)) / SR; s = sum(np.sin(2*np.pi*hz(m)*x) + 0.5*np.sin(2*np.pi*hz(m)*1.003*x) for m in ms)
    return s * np.minimum(1, x/0.25) * np.minimum(1, (d-x)/0.35) / len(ms)
CH = [([62,66,69,73],38), ([59,62,66,69],35), ([55,59,62,66],31), ([57,61,64,69],33)]  # Dmaj7 Bm7 Gmaj7 A
ARP = [0, 2, 1, 3, 2, 0, 3, 1]
for bar in range(8):
    b = bar * 2.0
    ms, root = CH[bar % 4]
    if bar == 7: ms, root = CH[0]
    if b < D: add(pad(ms, min(2.1, D - b)), b, 0.10)
    full = 2 <= bar <= 5
    for k in range(8):
        at = b + k * 0.25
        if bar == 6 and k >= 4: continue          # breath before the logo
        if bar == 7 or at >= 13.0: continue
        add(pluck(ms[ARP[k]] + 12), at, 0.15 if full else 0.11, 0.35 if k % 2 else -0.35)
    for k in range(4):
        at = b + k * 0.5
        if full: add(kick(), at, 0.5)
        elif bar == 1 or (bar == 0 and k in (0, 1)): add(kick(), at, 0.32)
        if full and k % 2: add(clap(), at, 0.22)
        if full: add(bass(root), at + 0.25, 0.2, 0)
for at, m in [(4,74),(6,71),(8,67),(10,69)]:      # a soft bell chord when each pack lands
    for j, iv in enumerate((0, 7, 12)): add(pluck(m + iv, 1.2), at + j*0.03, 0.12)
for j, m in enumerate((62, 69, 74, 78, 81)): add(pluck(m, 1.9), 13.0 + j*0.06, 0.2)
add(kick(), 13.0, 0.5); add(bass(38, 1.4), 13.0, 0.18)
x = np.stack([L, R], 1)
d = int(0.375 * SR); w = x.copy(); w[d:] += 0.22 * x[:-d, ::-1]; w[2*d:] += 0.09 * x[:-2*d]
w = np.tanh(w * 1.25); w *= 0.8 / np.abs(w).max()
w[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR))[:, None]
f = wave.open("public/assets/audio/promo-music.wav", "wb"); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
f.writeframes((w * 32767).astype("<i2").tobytes()); f.close()
