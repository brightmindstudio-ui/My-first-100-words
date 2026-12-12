"""Prototype post-production for the Scene 1 preview (no Remotion needed yet):
 - PRESS START title card (pixel text, 1.5 s)
 - upscale 360x640 renders 3x nearest-neighbour -> 1080x1920, PS2-ish grade + vignette
 - subtitle 'Bro... again?'
 - original synthesized audio: startup chime, ambience, scissor snips, phone buzz + ring
Usage: python3 preview_post.py <render_dir> <out_dir>"""
import sys, os, glob, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from scipy.io import wavfile
from scipy.signal import butter, lfilter, fftconvolve

RD, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
FPS, TITLE = 30, 45
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(s): return ImageFont.truetype(F, s)

# vignette
W, H = 1080, 1920
yy, xx = np.mgrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
VIG = np.clip(1 - 0.35 * np.clip(r - 0.55, 0, 1) ** 1.5, 0, 1)[..., None]

def grade(im):
    im = ImageEnhance.Contrast(im).enhance(1.12); im = ImageEnhance.Color(im).enhance(1.18)
    a = np.asarray(im).astype(np.float32); a *= np.array([1.04, 1.0, 0.93]); a = a * VIG
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def subtitle(im, text):
    d = ImageDraw.Draw(im); f = font(58)
    w = d.textlength(text, font=f); x = (W - w) / 2; y = 1560
    d.text((x, y), text, font=f, fill=(255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0))
    return im

n = 0
# title card: black, PRESS START pixel text blinking
for i in range(TITLE):
    small = Image.new('RGB', (360, 640), (0, 0, 0)); d = ImageDraw.Draw(small)
    if i >= 8 and (i // 8) % 2 == 1 or i >= 36:
        f = font(26); t = 'PRESS START'; w = d.textlength(t, font=f)
        d.text(((360 - w) / 2, 300), t, font=f, fill=(255, 255, 255))
    small.resize((W, H), Image.NEAREST).save(f'{OUT}/p_{n:04d}.png'); n += 1
frames = sorted(glob.glob(os.path.join(RD, 'f_*.png')))
for k, p in enumerate(frames, start=1):
    im = grade(Image.open(p).convert('RGB').resize((W, H), Image.NEAREST))
    if 112 <= k <= 150: im = subtitle(im, 'Bro… again?')
    im.save(f'{OUT}/p_{n:04d}.png'); n += 1
print('frames', n)

# ---------------- audio ----------------
SR = 48000; T = n / FPS; N = int(SR * T); L = np.zeros(N); rng = np.random.default_rng(3)
def at(t): return int(t * SR)
def env(n, a=0.005, r=0.2):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.arange(n) / (r * SR)); return e
def tone(f, dur, wave='tri'):
    t = np.arange(int(dur * SR)) / SR; ph = (f * t) % 1
    return (2 * np.abs(2 * ph - 1) - 1) if wave == 'tri' else np.sign(np.sin(2 * np.pi * f * t)) * 0.5
def add(sig, t, g=1.0):
    i = at(t); j = min(N, i + len(sig)); L[i:j] += g * sig[:j - i]
def bp(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
# startup chime (original): rising triad arpeggio + low swell
for k, (f, t) in enumerate([(261.6, 0.15), (329.6, 0.27), (392.0, 0.39), (523.3, 0.51), (659.3, 0.63)]):
    add(tone(f, 1.2) * env(at(1.2), 0.004, 0.35), t, 0.16)
add(np.sin(2 * np.pi * 65.4 * np.arange(at(1.4)) / SR) * env(at(1.4), 0.3, 0.6), 0.1, 0.25)
add(tone(1046.5, 0.12, 'sq') * env(at(0.12), 0.002, 0.04), 1.32, 0.12)  # 'start' blip
t0 = TITLE / FPS
# room ambience
amb = bp(rng.normal(0, 1, N - at(t0)), 120, 900) * 0.05
add(amb, t0)
# scissor snips: every 6 frames while cutting (scene frames 1..91)
for f in range(4, 92, 6):
    s = bp(rng.normal(0, 1, at(0.03)), 3500, 9000) * env(at(0.03), 0.001, 0.008)
    add(s, t0 + f / FPS, 0.5); add(s[::-1] * 0.4, t0 + f / FPS + 0.045, 0.4)
# phone: buzz pulses + retro two-tone ring from scene frame 80
for k in range(0, 6):
    st = t0 + (80 + k * 24) / FPS
    if st > T: break
    tt = np.arange(at(0.38)) / SR
    buzz = np.sign(np.sin(2 * np.pi * 150 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt)) * env(len(tt), 0.01, 0.5)
    add(bp(buzz, 80, 2000), st, 0.18)
    for j, f in enumerate([1318.5, 1568.0, 1318.5, 1568.0]):
        add(tone(f, 0.07, 'sq') * env(at(0.07), 0.002, 0.05), st + j * 0.075, 0.07)
# small reverb + stereo
ir = np.exp(-np.arange(at(0.9)) / (0.18 * SR)) * rng.normal(0, 1, at(0.9)) * 0.08
wet = fftconvolve(L, ir)[:N]; mix = L + wet
mix = mix / (np.abs(mix).max() + 1e-9) * 0.7
st = np.stack([mix, np.roll(mix, 30)], 1)
wavfile.write(os.path.join(OUT, 'audio.wav'), SR, (st * 32767).astype(np.int16))
print('audio', T)
