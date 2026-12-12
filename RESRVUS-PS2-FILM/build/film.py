"""RESRVUS — PS2-style cutscene film. Shot list, staging and timing.
Usage: python3 film.py wide|tall <out.mkv> [first_frame last_frame]   (frames are 30 fps)"""
import sys, os, math, json, functools, subprocess, wave
import numpy as np, cv2, qrcode
from PIL import Image, ImageDraw, ImageFilter
from engine import *

FPS = 30; DUR = 60.0
HERE = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(HERE, '..', 'audio')
TL = json.load(open(os.path.join(HERE, 'timeline.json'), encoding='utf-8'))
LINES = TL['lines']

# ---------- lip sync: real voice envelope when the line's WAV exists, else a stand-in ----------
@functools.lru_cache(None)
def voice_env(code):
    for f in os.listdir(AUDIO) if os.path.isdir(AUDIO) else []:
        if f.startswith(code + '_') and f.lower().endswith('.wav'):
            import soundfile as sf
            x, sr = sf.read(os.path.join(AUDIO, f), always_2d=True); x = x.mean(1)
            hop = sr // 60; n = len(x) // hop
            e = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)); e = e / (np.percentile(e, 95) + 1e-9)
            return np.clip(e, 0, 1.3), 60.0
    return None

def mouth(T, who):
    for L in LINES:
        if L['who'] != who or not (L['start'] <= T < L['start'] + L['dur']): continue
        lt = T - L['start']; ve = voice_env(L['code'])
        if ve:
            e, r = ve; i = int(lt * r)
            return float(e[i]) if i < len(e) else 0.0
        k = (hash(L['code']) % 97) / 97.0
        syl = 0.5 + 0.5 * math.sin(2 * math.pi * (4.3 + k) * lt + k * 6) * math.sin(2 * math.pi * 1.1 * lt + 1)
        edge = min(1, lt / 0.12, (L['dur'] - lt) / 0.15)
        return max(0.0, syl) * edge
    return 0.0

def speaking(T, who): return any(L['who'] == who and L['start'] <= T < L['start'] + L['dur'] for L in LINES)

# ---------- phone screen (RESRVUS logo only: no invented app screens) ----------
SCREEN_QUAD = np.float32([[96, 310], [652, 190], [652, 1330], [96, 1496]])
LOGO = Image.open(os.path.join(HERE, '..', 'assets', 'logo', 'logo.png')).convert('RGBA')
LOGO = LOGO.crop(LOGO.getbbox())

@functools.lru_cache(None)
def bust_ext(name, extra=0.5):
    """Vertical close-ups need more torso than the expression sheet has: continue the
    black blazer and black top below the bust (skin at the bottom edge becomes the black top)."""
    im = np.array(spr(name)); h, w = im.shape[:2]; eh = int(h * extra)
    last = im[-6:].astype(float).mean(0)
    skin = (last[:, 0] > 120) & (last[:, 0] > last[:, 2] + 25)
    row = last.copy(); row[skin, :3] = (24, 23, 26); row[:, 3] = np.where(last[:, 3] > 60, 255, 0)
    ext = np.repeat(row[None], eh, 0)
    hair = (~skin) & (last[:, 0] > 55) & (last[:, 3] > 60)   # brown hair ends fade into the blazer
    k = np.clip(np.arange(eh) / (eh * 0.35), 0, 1)[:, None, None]
    ext[:, hair, :3] = ext[:, hair, :3] * (1 - k) + np.array([28, 27, 30]) * k
    shade = np.linspace(1.0, 0.8, eh)[:, None, None]; ext[..., :3] *= shade
    return Image.fromarray(np.concatenate([im, ext.astype(np.uint8)], 0))

@functools.lru_cache(None)
def nad_tall(pose='front'):
    s = spr('nad_' + pose); return s.crop((0, 0, s.width, 560))

@functools.lru_cache(None)
def qr_img():
    q = qrcode.QRCode(border=2, box_size=10); q.add_data('https://resrvus.com'); q.make()
    return q.make_image(fill_color='black', back_color='white').convert('RGBA')

def screen_content(kind, t):
    W, H = 560, 1200
    yy = np.linspace(0, 1, H)[:, None]
    a = np.zeros((H, W, 3)); a[..., 0] = 10 + 20 * yy; a[..., 1] = 22 + 40 * (1 - yy); a[..., 2] = 60 + 70 * (1 - yy)
    im = Image.fromarray(a.astype(np.uint8)).convert('RGBA'); d = ImageDraw.Draw(im)
    pulse = 0.5 + 0.5 * math.sin(t * 4)
    if kind == 'qr':
        L = LOGO.resize((150, 150), Image.LANCZOS); im.alpha_composite(L, (W // 2 - 75, 150))
        tw = d.textlength('RESRVUS', font=font('InterDisplay-Bold.otf', 64))
        d.text(((W - tw) / 2, 320), 'RESRVUS', font=font('InterDisplay-Bold.otf', 64), fill='white')
        Q = qr_img().resize((360, 360), Image.NEAREST)
        d.rounded_rectangle((W // 2 - 200, 450, W // 2 + 200, 850), 28, fill='white')
        im.alpha_composite(Q, (W // 2 - 180, 470))
        f = font('InterDisplay-SemiBold.otf', 44); tw = d.textlength('resrvus.com', font=f)
        d.text(((W - tw) / 2, 900), 'resrvus.com', font=f, fill=(180, 210, 255))
    else:  # logo reveal with a notification-style glow ring
        g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
        r = 170 + 60 * ease(min(1, t / 0.6)) + 10 * pulse
        gd.ellipse((W / 2 - r, 520 - r, W / 2 + r, 520 + r), fill=(40, 130, 255, 110))
        g = g.filter(ImageFilter.GaussianBlur(40)); im.alpha_composite(g)
        s = int(240 * (0.85 + 0.15 * ease(t / 0.5)))
        L = LOGO.resize((s, s), Image.LANCZOS); im.alpha_composite(L, (W // 2 - s // 2, 520 - s // 2))
        f = font('InterDisplay-Bold.otf', 72); tw = d.textlength('RESRVUS', font=f)
        d.text(((W - tw) / 2, 720), 'RESRVUS', font=f, fill='white')
    return im

def phone_with_screen(kind, t):
    P = spr('prop_phone').copy(); C = screen_content(kind, t)
    src = np.float32([[0, 0], [C.width, 0], [C.width, C.height], [0, C.height]])
    M = cv2.getPerspectiveTransform(src, SCREEN_QUAD)
    w = cv2.warpPerspective(np.array(C), M, P.size, flags=cv2.INTER_LINEAR)
    P.alpha_composite(Image.fromarray(w)); return P

# ---------- framing helpers ----------
def bust(fr, im, key, T, who, xc, h_frac, bottom=1.0, rot=0.0, smile=0.0, flip=False, scale_open=1.0):
    """Close-up: a bust sprite standing on the bottom edge of the frame, with breathing,
    talking nods and the jaw flap."""
    m = mouth(T, who)
    im = face_anim(im, key, open_px=m * 7 * scale_open, smile_px=smile)
    breathe = 0.004 * math.sin(T * 1.9)
    nod = 0.9 * m * math.sin(T * 9) if speaking(T, who) else 0
    fr.paste_sprite(im, fr.W * xc, fr.H * bottom + 2, fr.H * h_frac, rot=rot + nod + 0.6 * math.sin(T * 0.7),
                    flip=flip, sy=1 + breathe, tint=(255, 248, 238))

def cu_bg(fr, env, cam, blur=7): fr.background(env, cam, blur=blur)

TALL = False
def F(wide, tall): return tall if TALL else wide

# ---------- shots (t = local seconds, T = global seconds) ----------
def sh_walk(fr, t, T):
    k = ease(t / 5.0)
    fr.background('env_street_day', F(lerpv((2060, 1070, 560), (2110, 1120, 470), k),
                                       lerpv((2150, 1080, 720), (2160, 1130, 560), k)))
    p = t / 5.0
    y = lerp(1105, 1335, p ** 1.15); x = lerp(2150, 2105, p)
    h = person_h('env_street_day', y); ph = 2 * math.pi * 1.0 * t
    bob = abs(math.sin(ph)) * h * 0.012
    fr.actor('yas_front', x, y - bob, h, shear=0.10 * math.sin(ph), rot=1.2 * math.sin(ph))
    # robot trots to her left, two hops per her stride
    ry = y - 2; rh = person_h('env_street_day', ry) * 0.38; hop = abs(math.sin(ph * 1.5)) * rh * 0.10
    fr.actor('bot_front', x + h * 0.36, ry - hop, rh, rot=3 * math.sin(ph * 1.5), shadow=0.7)
    fr.fade(1 - t / 0.8)

def sh_counter(fr, t, T):
    fr.background('env_salon_interior', F(lerpv((640, 1290, 300), (700, 1300, 240), ease(t / 3.6)),
                                          lerpv((700, 1270, 430), (720, 1290, 360), ease(t / 3.6))), blur=0)
    ring = t < 0.75
    jx = (math.sin(t * 90) * 3) if ring else 0
    fr.actor('prop_ringing_phone', 690 + jx, 1345, 95, rot=-4 + (math.sin(t * 70) * 3 if ring else 0), shadow=0.5)

def two_shot(fr, t, T, cam_w, cam_t, nad_x=None, yas_from=None, phone=None):
    fr.background('env_street_day', F(cam_w, cam_t))
    nad_x = nad_x or F(560, 610)
    yN = 1250; hN = person_h('env_street_day', yN)
    nod = 0.8 * mouth(T, 'NADIA') * math.sin(T * 9)
    fr.actor('nad_three_q', nad_x, yN, hN, rot=nod + 0.4 * math.sin(T * 1.3), sy=1 + 0.004 * math.sin(T * 2))
    yY = 1262; hY = person_h('env_street_day', yY); xY = F(770, 745)
    walk = 0
    if yas_from is not None:  # arriving from the right
        k = ease(min(1, t / yas_from)); xY = lerp(F(980, 900), xY, k); walk = 1 - k
    ph = T * 2 * math.pi * 1.0
    nodY = 0.8 * mouth(T, 'YASMINE') * math.sin(T * 8)
    fr.actor('yas_three_q', xY, yY - abs(math.sin(ph)) * hY * 0.012 * walk, hY, flip=True,
             shear=0.09 * math.sin(ph) * walk, rot=nodY + 1.0 * math.sin(ph) * walk)
    ry = F(1270, 1282); rh = person_h('env_street_day', ry) * 0.38
    fr.actor('bot_three_q', xY + F(95, 62), ry - abs(math.sin(ph * 1.5)) * rh * 0.08 * (walk + 0.3), rh, flip=True,
             rot=2 * math.sin(T * 3))
    if phone is not None:  # phone handed from Yasmine to Nadia (k 0..1)
        k = ease(phone); px = lerp(xY - 34, nad_x + 36, k); py = lerp(1176, 1170, k) - 14 * math.sin(math.pi * k)
        fr.actor(phone_with_screen('logo', 0.3), px, py, 24, shadow=0, rot=lerp(-10, 8, k))

def sh_meet(fr, t, T):
    two_shot(fr, t, T, lerpv((640, 1140, 360), (660, 1150, 330), ease(t / 3.4)),
             lerpv((700, 1069, 760), (690, 1090, 700), ease(t / 3.4)), yas_from=2.0)
    # Nadia steps out of the door during the first second (fade-in from the doorway)

def nadia_cu(fr, t, T, push=0.0, tilt=0.0, smile=0.0):
    cu_bg(fr, 'env_street_day', F((470, 1120, 330), (470, 1110, 420)), blur=6)
    s = 1 + push * t
    bust(fr, nad_bust('front') if not TALL else nad_tall('front'), 'nad_bust', T, 'NADIA', F(0.40, 0.50), F(0.97, 0.62) * s,
         rot=tilt, smile=smile, scale_open=0.75)

def yas_cu(fr, t, T, face='neutral', push=0.0, smile=0.0):
    cu_bg(fr, 'env_street_day', F((1650, 1010, 330), (1640, 1000, 420)), blur=6)
    s = 1 + push * t
    im = spr('yas_face_' + face) if not TALL else bust_ext('yas_face_' + face)
    bust(fr, im, 'yas_face_' + face, T, 'YASMINE', F(0.62, 0.5), F(0.95, 0.65) * s, smile=smile)

def robot_cu(fr, t, T, faces):
    cu_bg(fr, 'env_street_day', F((900, 1220, 260), (900, 1220, 340)), blur=7)
    f = faces[min(len(faces) - 1, int(t / 0.7))]
    hop = abs(math.sin(t * 7)) * 0.025 if f in ('happy', 'wink') else 0
    fr.paste_sprite(spr('bot_face_' + f), fr.W * 0.5, fr.H * (1.02 - hop), fr.H * F(0.85, 0.55),
                    rot=4 * math.sin(t * 5), tint=(255, 250, 242))

def sh_notebook(fr, t, T):
    fr.background('env_salon_interior', F((600, 1250, 260), (600, 1250, 380)), blur=4)
    k = ease(t / 2.6)
    fr.paste_sprite(spr('prop_notebook'), fr.W * 0.5, fr.H * lerp(0.98, 0.95, k), fr.H * F(0.9, 0.5) * (1 + 0.06 * k),
                    rot=lerp(-6, -2, k), tint=(255, 245, 230))

def phone_insert(fr, t, T, kind):
    cu_bg(fr, 'env_street_day', F((640, 1130, 300), (640, 1120, 420)), blur=10)
    k = ease(t / 0.7)
    P = phone_with_screen(kind, t)
    h = fr.H * F(0.95, 0.62)
    fr.paste_sprite(P, fr.W * 0.5, fr.H * lerp(1.15, 0.97 if not TALL else 0.83, k), h, rot=lerp(8, 2, k) + 0.8 * math.sin(t * 1.4),
                    tint=(255, 255, 255))

def sh_cta(fr, t, T):
    k = ease(t / 4.4)
    fr.background('env_salon_interior', F(lerpv((1100, 1010, 900), (1080, 1030, 820), k),
                                          lerpv((1110, 1010, 880), (1090, 1030, 800), k)))
    nx = F(1520, 1330); yN = 1080
    fr.actor('nad_three_q', nx, yN, person_h('env_salon_interior', yN), flip=True, rot=0.5 * math.sin(T * 1.2))
    yY = 1432
    nod = 0.8 * mouth(T, 'YASMINE') * math.sin(T * 8)
    fr.actor('yas_front', 1000, yY, person_h('env_salon_interior', yY), rot=nod + 0.4 * math.sin(T * 1.5),
             sy=1 + 0.004 * math.sin(T * 2))
    ry = 1440; rh = person_h('env_salon_interior', ry) * 0.38
    fr.actor('bot_front', 1235, ry - abs(math.sin(T * 5)) * rh * 0.04, rh, rot=3 * math.sin(T * 2.5))

SHOTS = [  # (start, end, function)
    (0.0, 5.0, sh_walk),
    (5.0, 8.6, sh_counter),
    (8.6, 12.0, sh_meet),
    (12.0, 16.0, lambda fr, t, T: nadia_cu(fr, t, T, push=0.006, tilt=-1.5)),
    (16.0, 19.3, lambda fr, t, T: nadia_cu(fr, t, T, push=0.02, tilt=2.0)),
    (19.3, 20.4, lambda fr, t, T: robot_cu(fr, t, T, ['open', 'skeptic'])),
    (20.4, 22.5, lambda fr, t, T: yas_cu(fr, t, T, 'worried')),
    (22.5, 25.1, sh_notebook),
    (25.1, 27.6, lambda fr, t, T: yas_cu(fr, t, T, 'smile', push=0.01)),
    (27.6, 29.0, lambda fr, t, T: robot_cu(fr, t, T, ['happy', 'wink'])),
    (29.0, 33.0, lambda fr, t, T: two_shot(fr, t, T, lerpv((660, 1150, 300), (665, 1155, 280), ease(t / 4)),
                                           lerpv((690, 1100, 620), (690, 1115, 560), ease(t / 4)))),
    (33.0, 37.5, lambda fr, t, T: phone_insert(fr, t, T, 'qr')),
    (37.5, 40.3, lambda fr, t, T: nadia_cu(fr, t, T, push=0.008, tilt=-3.0)),
    (40.3, 44.3, lambda fr, t, T: yas_cu(fr, t, T, 'neutral', push=0.006, smile=3.0)),
    (44.3, 47.0, lambda fr, t, T: two_shot(fr, t, T, lerpv((640, 1095, 250), (635, 1100, 228), ease(t / 2.7)), (690, 1110, 450), phone=min(1, max(0, t - 0.4) / 1.6))),
    (47.0, 49.0, lambda fr, t, T: phone_insert(fr, t, T, 'logo')),
    (49.0, 53.3, lambda fr, t, T: nadia_cu(fr, t, T, push=0.008, tilt=1.0, smile=min(4.0, t * 4))),
    (53.3, DUR, sh_cta),
]
END_START = 57.4; END_FADE = 0.5

def game_frame(T, W, H):
    fr = Frame(W, H)
    for s, e, fn in SHOTS:
        if s <= T < e:
            fn(fr, T - s, T); break
    return fr.im

@functools.lru_cache(8)
def end_frame(i, tall):
    d = os.path.join(HERE, 'end_tall' if tall else 'end_wide')
    fs = sorted(os.listdir(d)); return np.array(Image.open(os.path.join(d, fs[min(i, len(fs) - 1)])).convert('RGB'))

def final_frame(n, tall):
    global TALL; TALL = tall
    T = n / FPS
    OW, OH = (1080, 1920) if tall else (1920, 1080)
    IW, IH = OW // 2, OH // 2
    out = None
    if T < END_START + END_FADE:
        out = ps2_finish(game_frame(T, IW, IH), (OW, OH), letterbox=0 if tall else 96)
    if T >= END_START:
        e = end_frame(int((T - END_START) * FPS), tall)
        out = e if out is None else cv2.addWeighted(out, 1 - (T - END_START) / END_FADE, e, (T - END_START) / END_FADE, 0)
    return out

if __name__ == '__main__':
    tall = sys.argv[1] == 'tall'; out = sys.argv[2]
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0; b = int(sys.argv[4]) if len(sys.argv) > 4 else int(DUR * FPS)
    OW, OH = (1080, 1920) if tall else (1920, 1080)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS),
                          '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for n in range(a, b):
        p.stdin.write(np.ascontiguousarray(final_frame(n, tall)).tobytes())
    p.stdin.close(); p.wait()
