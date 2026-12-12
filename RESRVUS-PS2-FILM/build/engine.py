"""2.5D PS2-style cutscene engine.
Characters are the cut-out sprites from the user's reference sheets, staged in the user's
environment paintings. World coordinates = pixels of the background painting (2576x1449).
Each frame is drawn at a low internal resolution, then given the PS2 finish
(16-bit-style dithered colour, blocky 2x upscale, soft output filter)."""
import numpy as np, cv2, math, os, functools
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, '..', 'assets', 'references')
FONTS = os.path.join(HERE, '..', 'assets', 'fonts')

# ---------- assets ----------
@functools.lru_cache(None)
def spr(name):
    return Image.open(os.path.join(HERE, 'sprites', name + '.png')).convert('RGBA')

@functools.lru_cache(None)
def bgimg(name):
    return Image.open(os.path.join(REF, name + '.jpg')).convert('RGB')

@functools.lru_cache(None)
def blurred_bg(name, r):
    return bgimg(name).filter(ImageFilter.GaussianBlur(r))

@functools.lru_cache(None)
def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)

# horizon line of each painting: a 1.7 m person standing at feet-y is 1.06*(y-horizon) px tall
HORIZON = {'env_street_day': 1030, 'env_salon_interior': 773}
def person_h(env, y): return 1.06 * (y - HORIZON[env])

# mouth (x, y, width) and chin y, in sprite pixels, for the lip flap / smile warps
MOUTH = {
    'yas_face_neutral': (199, 191, 50, 232), 'yas_face_smile': (199, 191, 52, 232),
    'yas_face_worried': (199, 193, 48, 232), 'yas_face_surprised': (199, 193, 40, 236),
    'nad_bust': (265, 150, 40, 187),
}

@functools.lru_cache(None)
def nad_bust(pose='front'):
    s = spr('nad_' + pose)
    return s.crop((0, 0, s.width, 430))

def ease(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)

def lerp(a, b, x): return a + (b - a) * x

def lerpv(a, b, x): return tuple(lerp(p, q, x) for p, q in zip(a, b))

# ---------- face warps ----------
def face_anim(img, key, open_px=0.0, smile_px=0.0):
    """Jaw-flap: push the lower lip/chin down by open_px and paint the mouth interior.
    Smile: lift the mouth corners by smile_px. Works on the full-resolution sprite."""
    if open_px < 0.4 and smile_px < 0.4: return img
    mx, my, mw, chin = MOUTH[key]
    a = np.array(img); h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dy = np.zeros((h, w), np.float32)
    if open_px >= 0.4:
        # weight: 1 just below the lip line inside the jaw, fading to 0 at the chin and sides
        jw = mw * 1.25
        wx = np.clip(1 - ((xx - mx) / jw) ** 2, 0, 1)
        below = np.clip((yy - (my - 2)) / 4, 0, 1) * np.clip(1 - (yy - my) / (chin - my + 18), 0, 1)
        dy += open_px * wx * below
    if smile_px >= 0.4:
        for cx in (mx - mw * 0.5, mx + mw * 0.5):
            g = np.exp(-(((xx - cx) / (mw * 0.32)) ** 2 + ((yy - my) / (mw * 0.32)) ** 2))
            dy -= smile_px * g
    out = cv2.remap(a, xx, yy - dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    if open_px >= 0.8:
        o = Image.fromarray(out); d = ImageDraw.Draw(o)
        ow = mw * 0.40 * (0.8 + 0.2 * min(1, open_px / 6))
        d.ellipse((mx - ow, my - 0.5, mx + ow, my + open_px * 0.9), fill=(70, 26, 30, 255))
        d.rectangle((mx - ow * 0.55, my - 0.5, mx + ow * 0.55, my + min(2.0, open_px * 0.3)), fill=(225, 215, 205, 255))
        return o
    return Image.fromarray(out)

# ---------- canvas ----------
class Frame:
    def __init__(self, W, H):
        self.W, self.H = W, H
        self.im = Image.new('RGB', (W, H), (0, 0, 0))
        self.cam = None

    def background(self, env, cam, blur=0, tint=None):
        """cam = (cx, cy, view_h) in world pixels."""
        cx, cy, vh = cam; img = bgimg(env)
        vh = min(vh, img.height, img.width * self.H / self.W); vw = vh * self.W / self.H
        cx = min(max(cx, vw / 2), img.width - vw / 2); cy = min(max(cy, vh / 2), img.height - vh / 2)
        self.cam = (cx, cy, vh); self.env = env
        src = blurred_bg(env, int(blur)) if blur else bgimg(env)
        self.im = src.transform((self.W, self.H), Image.EXTENT,
                                (cx - vw / 2, cy - vh / 2, cx + vw / 2, cy + vh / 2), Image.BILINEAR)
        if tint: self.im = ImageChops.multiply(self.im, Image.new('RGB', self.im.size, tint))

    def solid(self, col): self.im = Image.new('RGB', (self.W, self.H), col)

    def w2s(self, wx, wy):
        cx, cy, vh = self.cam; s = self.H / vh
        return (wx - cx) * s + self.W / 2, (wy - cy) * s + self.H / 2, s

    def paste_sprite(self, im, x, y_bottom, h, anchor_x=0.5, rot=0.0, flip=False, sx=1.0, sy=1.0,
                     tint=(255, 247, 235), shear=0.0, alpha=1.0, shadow=0.0):
        """Draw sprite with its bottom-centre at screen (x, y_bottom), height h px."""
        if h < 2: return
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        tw = max(1, int(round(im.width * h / im.height * sx))); th = max(1, int(round(h * sy)))
        s = im.resize((tw, th), Image.LANCZOS if th < im.height else Image.BILINEAR)
        if shear:  # walking stride: shear the legs (lower 45 %) left/right
            a = np.array(s); cut = int(th * 0.55); legs = a[cut:]
            lh = legs.shape[0]
            M = np.float32([[1, shear, -shear * lh / 2], [0, 1, 0]])
            a[cut:] = cv2.warpAffine(legs, M, (tw, lh), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
            s = Image.fromarray(a)
        if tint and tint != (255, 255, 255):
            rgb = ImageChops.multiply(s.convert('RGB'), Image.new('RGB', s.size, tint)); rgb.putalpha(s.getchannel('A')); s = rgb
        if rot:
            s = s.rotate(rot, resample=Image.BICUBIC, expand=True, center=(s.width / 2, s.height))
        if alpha < 1: s.putalpha(s.getchannel('A').point(lambda v: int(v * alpha)))
        if shadow > 0:  # soft contact shadow
            sh = Image.new('L', self.im.size, 0); d = ImageDraw.Draw(sh)
            rw = tw * 0.42; rh = max(2, tw * 0.07)
            d.ellipse((x - rw, y_bottom - rh, x + rw, y_bottom + rh), fill=int(150 * shadow))
            sh = sh.filter(ImageFilter.GaussianBlur(max(1, rh * 0.8)))
            self.im = Image.composite(Image.new('RGB', self.im.size, (35, 30, 25)), self.im, sh)
        px = int(round(x - s.width * anchor_x)); py = int(round(y_bottom - s.height))
        base = self.im.convert('RGBA'); base.alpha_composite(s, (px, py)) if (px >= 0 and py >= 0) else base.paste(s, (px, py), s)
        self.im = base.convert('RGB')

    def actor(self, name, wx, wy, wh, **kw):
        """Place a full-body sprite at world feet position (wx, wy), world height wh."""
        x, y, s = self.w2s(wx, wy)
        kw.setdefault('shadow', 0.8)
        self.paste_sprite(spr(name) if isinstance(name, str) else name, x, y, wh * s, **kw)

    def overlay(self, im, x, y, alpha=1.0):
        base = self.im.convert('RGBA')
        if alpha < 1: im = im.copy(); im.putalpha(im.getchannel('A').point(lambda v: int(v * alpha)))
        base.paste(im, (int(x), int(y)), im); self.im = base.convert('RGB')

    def fade(self, k, col=(0, 0, 0)):
        if k > 0: self.im = Image.blend(self.im, Image.new('RGB', self.im.size, col), min(1, k))

# ---------- PS2 finish ----------
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 - 0.5)

@functools.lru_cache(None)
def vignette(W, H):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    return (1 - 0.22 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2))[..., None]

def ps2_finish(im, out_size, letterbox=0):
    a = np.asarray(im).astype(np.float32)
    # game-era grade: slight warm cast, lifted blacks, a little extra saturation
    g = a.mean(2, keepdims=True); a = g + (a - g) * 1.12
    a = a * np.array([1.03, 1.0, 0.95]) + 6
    a = (a - 128) * 1.05 + 128
    # 15-bit colour with ordered dither (5 bits per channel)
    h, w = a.shape[:2]
    t = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w][..., None] * 8.0
    a = np.clip(np.round((a + t) / 8.0) * 8.0, 0, 255).astype(np.uint8)
    W, H = out_size
    up = cv2.resize(a, (W, H), interpolation=cv2.INTER_NEAREST)
    up = cv2.GaussianBlur(up, (0, 0), 0.9)  # soft composite-output look
    up = np.clip(up * vignette(W, H), 0, 255).astype(np.uint8)
    if letterbox:
        up[:letterbox] = 0; up[-letterbox:] = 0
    return up
