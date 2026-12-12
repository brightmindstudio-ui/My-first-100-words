"""Generate all original low-resolution PS2-style textures (no external assets).
Run with a Python that has Pillow + numpy:  python3 make_textures.py
Writes to assets/textures/. Textures are deliberately small (32-128 px) and are
sampled with 'Closest' filtering in Blender for the retro look."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'textures')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def save(img, name): img.save(os.path.join(OUT, name + '.png')); print('wrote', name)
def noise(w, h, amp): return rng.normal(0, amp, (h, w, 1))
def from_arr(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def font(sz):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()

# --- floor: worn black & white checker tiles (8x8 tiles per 128px) ---
a = np.zeros((128, 128, 3))
for y in range(128):
    for x in range(128):
        a[y, x] = 214 if ((x // 16) + (y // 16)) % 2 == 0 else 34
a += noise(128, 128, 9); a[::16, :] *= 0.75; a[:, ::16] *= 0.75
grime = np.asarray(Image.fromarray((rng.random((16, 16)) * 255).astype(np.uint8)).resize((128, 128), Image.BILINEAR))[..., None] / 255
a = a * (0.82 + 0.18 * grime) * np.array([1.0, 0.98, 0.93])
save(from_arr(a), 'floor_checker')

# --- wall upper: warm plaster with stains ---
a = np.ones((128, 128, 3)) * np.array([222, 204, 168]) + noise(128, 128, 7)
st = np.asarray(Image.fromarray((rng.random((8, 8)) * 255).astype(np.uint8)).resize((128, 128), Image.BICUBIC))[..., None] / 255
a *= 0.86 + 0.14 * st
save(from_arr(a), 'wall_plaster')

# --- wall lower: dark teal wainscot panels ---
a = np.ones((64, 64, 3)) * np.array([28, 92, 92]) + noise(64, 64, 5)
a[:, ::16] *= 0.55; a[:, 1::16] *= 1.25; a[:4, :] *= 1.3; a[-3:, :] *= 0.6
save(from_arr(a), 'wall_wainscot')

# --- wood planks ---
a = np.zeros((64, 64, 3))
for y in range(64):
    plank = y // 8
    base = np.array([112, 70, 40]) * (0.85 + 0.15 * ((plank * 37) % 5) / 4)
    for x in range(64):
        a[y, x] = base * (0.9 + 0.1 * np.sin(x * 0.45 + plank * 2 + y * 0.2))
a += noise(64, 64, 6); a[::8, :] *= 0.55
save(from_arr(a), 'wood')

# --- brick exterior ---
a = np.ones((128, 128, 3)) * np.array([150, 160, 160])
for row in range(16):
    off = 8 if row % 2 else 0
    for col in range(-1, 9):
        x0 = col * 16 + off; y0 = row * 8
        c = np.array([168, 92, 64]) * (0.8 + 0.3 * rng.random())
        a[y0 + 1:y0 + 7, max(0, x0 + 1):max(0, min(128, x0 + 15))] = c
a += noise(128, 128, 8)
save(from_arr(a), 'brick')

# --- sidewalk / asphalt ---
a = np.ones((64, 64, 3)) * 120 + noise(64, 64, 14); a[::32, :] *= .6; a[:, ::32] *= .6
save(from_arr(a), 'sidewalk')
a = np.ones((64, 64, 3)) * 52 + noise(64, 64, 10)
save(from_arr(a), 'asphalt')

# --- leather (barber chair) ---
a = np.ones((32, 32, 3)) * np.array([120, 22, 28]) + noise(32, 32, 10)
a[::8, :] *= .7
save(from_arr(a), 'leather')
a = np.ones((32, 32, 3)) * 150 + noise(32, 32, 18)
save(from_arr(a), 'metal')

# --- barber pole stripes ---
im = Image.new('RGB', (32, 64), (240, 240, 240)); d = ImageDraw.Draw(im)
for i in range(-4, 10):
    col = (200, 30, 40) if i % 2 == 0 else (30, 60, 170)
    d.polygon([(0, i * 12), (32, i * 12 - 16), (32, i * 12 - 10), (0, i * 12 + 6)], fill=col)
save(im, 'pole')

# --- posters (original artwork) ---
im = Image.new('RGB', (64, 96), (236, 224, 196)); d = ImageDraw.Draw(im)
d.rectangle((0, 0, 63, 95), outline=(40, 40, 40), width=2)
for i, (cx, cy) in enumerate([(18, 30), (46, 30), (18, 64), (46, 64)]):
    d.ellipse((cx - 9, cy - 11, cx + 9, cy + 11), fill=(150, 104, 76))
    d.chord((cx - 10, cy - 13, cx + 10, cy + 5), 180, 360, fill=[(20, 20, 20), (60, 40, 20), (20, 20, 20), (90, 60, 30)][i])
    d.rectangle((cx - 7, cy + 11, cx + 7, cy + 16), fill=(30, 30, 30))
d.text((6, 3), 'FADE', fill=(170, 20, 30), font=font(12)); d.text((8, 80), 'STYLES', fill=(30, 30, 30), font=font(10))
save(im, 'poster_styles')
im = Image.new('RGB', (64, 64), (24, 24, 30)); d = ImageDraw.Draw(im)
d.text((5, 6), 'BARBER', fill=(235, 190, 80), font=font(11)); d.text((14, 22), '212', fill=(235, 235, 235), font=font(18))
d.line((6, 48, 58, 48), fill=(200, 40, 40), width=2); d.text((10, 50), 'EST 2009', fill=(150, 150, 150), font=font(8))
save(im, 'sign_barber')

# --- window exterior (sunny Moroccan street, blurred) ---
im = Image.new('RGB', (128, 128)); d = ImageDraw.Draw(im)
for y in range(128): d.line((0, y, 128, y), fill=(int(150 + y * .5), int(195 + y * .2), 235))
for x0, w, h, c in [(0, 34, 70, (225, 200, 160)), (30, 40, 90, (205, 160, 120)), (66, 30, 60, (240, 230, 210)), (92, 40, 80, (190, 140, 110))]:
    d.rectangle((x0, 128 - h, x0 + w, 128), fill=c)
    for wy in range(128 - h + 8, 120, 14):
        for wx in range(x0 + 5, x0 + w - 6, 10): d.rectangle((wx, wy, wx + 4, wy + 6), fill=(70, 90, 110))
d.rectangle((0, 112, 128, 128), fill=(110, 110, 112))
save(im.filter(ImageFilter.GaussianBlur(1.2)), 'window_street')

# --- notebook page (paper appointment book with scribbles) ---
im = Image.new('RGB', (64, 64), (238, 232, 214)); d = ImageDraw.Draw(im)
for y in range(6, 64, 6): d.line((2, y, 62, y), fill=(160, 180, 215))
d.line((12, 0, 12, 64), fill=(210, 90, 90))
for y in range(8, 60, 6):
    x = 15
    while x < 58:
        l = int(rng.integers(3, 9)); d.line((x, y - 2, x + l, y - 2 + int(rng.integers(-1, 2))), fill=(40, 40, 90)); x += l + 2
d.line((14, 20, 58, 32), fill=(200, 20, 20), width=1); d.line((14, 32, 58, 20), fill=(200, 20, 20), width=1)
save(im, 'notebook')

# --- phone screens (pixel placeholders for the retro world; the REAL app is shown crisp in Remotion) ---
im = Image.new('RGB', (32, 64), (18, 22, 30)); d = ImageDraw.Draw(im)
d.ellipse((10, 14, 22, 26), fill=(120, 130, 150)); d.rectangle((6, 32, 26, 34), fill=(200, 200, 210))
d.ellipse((4, 48, 12, 56), fill=(220, 50, 50)); d.ellipse((20, 48, 28, 56), fill=(50, 200, 90))
save(im, 'phone_call')
im = Image.new('RGB', (32, 64), (12, 14, 20))
save(im, 'phone_off')

# --- fabrics ---
a = np.ones((32, 32, 3)) * np.array([26, 26, 30]) + noise(32, 32, 5); save(from_arr(a), 'shirt_black')
a = np.ones((32, 32, 3)) * np.array([52, 54, 60]) + noise(32, 32, 5); a[::4, :] *= .92; save(from_arr(a), 'apron')
a = np.ones((32, 32, 3)) * np.array([40, 58, 96]) + noise(32, 32, 7); save(from_arr(a), 'jeans')
a = np.ones((32, 32, 3)) * np.array([196, 200, 210]) + noise(32, 32, 6); save(from_arr(a), 'cape')
a = np.ones((32, 32, 3)) * np.array([130, 140, 70]) + noise(32, 32, 7); save(from_arr(a), 'tshirt_olive')

# --- faces: drawn in head object space (u=(x+1)/2, v=(z+1)/2, front = -Y) ---
def face(name, skin, beard=True, hair=(22, 16, 12), brow=(25, 18, 12), smile=False):
    S = 128
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    P = lambda x, z: (int((x + 1) / 2 * S), int((1 - (z + 1) / 2) * S))
    # eyes
    for sx in (-1, 1):
        cx, cz = 0.36 * sx, 0.08
        x0, y0 = P(cx - 0.17, cz + 0.08); x1, y1 = P(cx + 0.17, cz - 0.08)
        d.ellipse((x0, y0, x1, y1), fill=(240, 236, 228, 255))
        ix0, iy0 = P(cx - 0.08, cz + 0.08); ix1, iy1 = P(cx + 0.08, cz - 0.08)
        d.ellipse((ix0, iy0, ix1, iy1), fill=(52, 32, 20, 255))
        px0, py0 = P(cx - 0.035, cz + 0.035); px1, py1 = P(cx + 0.035, cz - 0.035)
        d.ellipse((px0, py0, px1, py1), fill=(8, 8, 8, 255))
        # upper lid line
        d.line([P(cx - 0.19, cz + 0.05), P(cx, cz + 0.1), P(cx + 0.19, cz + 0.05)], fill=(30, 20, 15, 255), width=2)
        # brow
        d.line([P(cx - 0.2, cz + 0.2 + (0.0 if sx < 0 else 0)), P(cx + 0.18 * sx * 0 + 0.0, cz + 0.27), P(cx + 0.2, cz + 0.21)], fill=brow + (255,), width=4)
    # mouth
    if smile:
        d.arc((*P(-0.26, -0.28), *P(0.26, -0.52)), 15, 165, fill=(110, 40, 40, 255), width=3)
    else:
        d.line([P(-0.2, -0.42), P(0.2, -0.42)], fill=(110, 45, 42, 255), width=3)
    if beard:  # short trimmed beard + moustache
        bm = Image.new('L', (S, S), 0); bd = ImageDraw.Draw(bm)
        bd.polygon([P(-0.98, -0.05), P(-0.8, -0.6), P(-0.4, -0.95), P(0, -1.0), P(0.4, -0.95), P(0.8, -0.6), P(0.98, -0.05),
                    P(0.7, -0.15), P(0.42, -0.55), P(0, -0.62), P(-0.42, -0.55), P(-0.7, -0.15)], fill=150)
        bd.polygon([P(-0.3, -0.3), P(0.3, -0.3), P(0.26, -0.37), P(-0.26, -0.37)], fill=200)  # moustache
        bd.polygon([P(-0.12, -0.5), P(0.12, -0.5), P(0.1, -0.75), P(-0.1, -0.75)], fill=170)   # chin patch
        bm = bm.filter(ImageFilter.GaussianBlur(1))
        col = Image.new('RGBA', (S, S), hair + (255,)); im = Image.composite(col, im, bm) if True else im
        # keep mouth visible over beard
        d = ImageDraw.Draw(im)
        if smile: d.arc((*P(-0.26, -0.28), *P(0.26, -0.52)), 15, 165, fill=(120, 45, 45, 255), width=3)
        else: d.line([P(-0.2, -0.42), P(0.2, -0.42)], fill=(120, 50, 46, 255), width=3)
    im.save(os.path.join(OUT, name + '.png')); print('wrote', name)

face('face_barber', None, beard=True)
face('face_barber_smile', None, beard=True, smile=True)
face('face_customer', None, beard=False, hair=(40, 30, 20))
print('done')
