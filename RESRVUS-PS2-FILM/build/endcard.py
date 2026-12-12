"""RESRVUS closing card, 1080x1920 @30fps, with the official logo (assets/logo.png).
python3 endcard.py <logo.png> <fonts_dir> <out_dir> <seconds>"""
import sys, os, math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
LOGO, FD, OUT, SEC = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
os.makedirs(OUT, exist_ok=True)
WIDE = len(sys.argv) > 5 and sys.argv[5] == 'wide'
W, H, FPS = (1920, 1080, 30) if WIDE else (1080, 1920, 30)
F = lambda w, s: ImageFont.truetype(os.path.join(FD, f'InterDisplay-{w}.otf'), s)
logo = Image.open(LOGO).convert('RGBA')
bb = logo.getbbox(); logo = logo.crop(bb).resize((300, 300), Image.LANCZOS)
# background: deep navy with a soft blue glow (brand blue)
yy, xx = np.mgrid[0:H, 0:W]
GY = 300 if WIDE else 760
g = np.exp(-(((xx - W / 2) / 620) ** 2 + ((yy - GY) / 620) ** 2))
bg = np.stack([8 + 18 * g, 14 + 52 * g, 34 + 120 * g], -1)
BG = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8))
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
gd.ellipse((W / 2 - 230, GY - 240, W / 2 + 230, GY + 220), fill=(30, 110, 255, 120)); glow = glow.filter(ImageFilter.GaussianBlur(70))
ease = lambda t: 1 - (1 - max(0, min(1, t))) ** 3
def text_c(d, y, s, f, fill, spacing=0):
    if spacing:
        w = sum(d.textlength(ch, font=f) for ch in s) + spacing * (len(s) - 1); x = (W - w) / 2
        for ch in s: d.text((x, y), ch, font=f, fill=fill); x += d.textlength(ch, font=f) + spacing
    else:
        w = d.textlength(s, font=f); d.text(((W - w) / 2, y), s, font=f, fill=fill)
N = int(SEC * FPS)
for i in range(N):
    t = i / FPS
    im = BG.copy().convert('RGBA'); im.alpha_composite(glow)
    a = ease(t / 0.7); s = 0.9 + 0.1 * a
    LS = 190 if WIDE else 300
    L = logo.resize((int(LS * s), int(LS * s)), Image.LANCZOS); L.putalpha(L.getchannel('A').point(lambda v: int(v * a)))
    im.alpha_composite(L, (int(W / 2 - L.width / 2), int((215 if WIDE else 600) - L.height / 2)))
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    def fade(t0): return int(255 * ease((t - t0) / 0.5))
    if WIDE:
        text_c(d, 340, 'RESRVUS', F('Bold', 110), (255, 255, 255, fade(0.35)), spacing=9)
        text_c(d, 505, 'YOUR BUSINESS.  YOUR BOOKINGS.  YOUR TIME.', F('SemiBold', 50), (210, 225, 255, fade(0.9)))
        al = fade(1.6); d.rounded_rectangle((W / 2 - 240, 620, W / 2 + 240, 720), 50, fill=(255, 215, 0, al))
        text_c(d, 641, 'REGISTER NOW', F('Bold', 48), (10, 20, 45, al), spacing=3)
        text_c(d, 770, 'resrvus.com', F('Medium', 46), (255, 255, 255, fade(2.1)))
    else:
        text_c(d, 800, 'RESRVUS', F('Bold', 128), (255, 255, 255, fade(0.35)), spacing=10)
        text_c(d, 1000, 'YOUR BUSINESS.', F('SemiBold', 54), (210, 225, 255, fade(0.9)))
        text_c(d, 1070, 'YOUR BOOKINGS.', F('SemiBold', 54), (210, 225, 255, fade(1.15)))
        text_c(d, 1140, 'YOUR TIME.', F('SemiBold', 54), (210, 225, 255, fade(1.4)))
        al = fade(2.0)
        bx0, by0, bx1, by1 = W / 2 - 250, 1290, W / 2 + 250, 1400
        d.rounded_rectangle((bx0, by0, bx1, by1), 55, fill=(255, 215, 0, al))
        text_c(d, 1314, 'REGISTER NOW', F('Bold', 52), (10, 20, 45, al), spacing=3)
        text_c(d, 1450, 'resrvus.com', F('Medium', 48), (255, 255, 255, fade(2.4)))
    im.alpha_composite(layer)
    im.convert('RGB').save(f'{OUT}/e_{i:04d}.png')
print('frames', N)
