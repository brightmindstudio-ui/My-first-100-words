"""Splits the approved photo into layers for the iPhone reel.
  bg.jpg      the room, with the phone painted out (only ever seen as a thin rim behind it, or blurred)
  bg_b*.jpg   the same plate at two depth-of-field strengths
  phone.webp  the real iPhone from the photo at 2x, with its screen cut out
  quad.json   screen corners in photo pixels (UI is projected on to them)
"""
import json, os, sys
from pathlib import Path
import cv2, numpy as np
import superres
ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "public/iphone"; CACHE = Path(os.environ.get("REEL_CACHE", ROOT / ".cache")); CACHE.mkdir(exist_ok=True, parents=True)
im = cv2.imread(str(D / "source/background.png")); H, W = im.shape[:2]
X0, Y0, X1, Y1, K = 470, 980, 1140, 2330, 2                      # phone crop, output scale

c = CACHE / "iphone_phone_x4.png"
if not c.exists():
    import urllib.request
    pth = CACHE / "realesr-general-x4v3.pth"
    if not pth.exists(): urllib.request.urlretrieve("https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth", pth)
    cv2.imwrite(str(c), superres.upscale(superres.session(str(pth)), im[Y0:Y1, X0:X1, ::-1])[..., ::-1])
ph = cv2.resize(cv2.imread(str(c)), None, fx=K / 4, fy=K / 4, interpolation=cv2.INTER_AREA); h, w = ph.shape[:2]

# ---- screen hole: everything enclosed by the black bezel ----
g = ph.astype(np.float32).mean(2); dark = (cv2.GaussianBlur(g, (0, 0), 1) < 72).astype(np.uint8)
n, lab = cv2.connectedComponents(dark, connectivity=4)
sx, sy = int((1061 - X0) * K), int((1500 - Y0) * K); bez = (lab == lab[sy, sx]).astype(np.uint8)
ff = cv2.copyMakeBorder(bez, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0); m = np.zeros((h + 4, w + 4), np.uint8)
cv2.floodFill(ff, m, (0, 0), 2); hole = (ff[1:-1, 1:-1] == 0).astype(np.uint8)
n, lab, st, _ = cv2.connectedComponentsWithStats(hole); hole = (lab == 1 + st[1:, 4].argmax()).astype(np.uint8)
hole = cv2.morphologyEx(hole, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); hole = cv2.dilate(hole, np.ones((5, 5), np.uint8))
hole = np.clip((cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2.2) - .5) * 2.4 + .5, 0, 1)

# specks and scratches on the notch
sp = np.zeros((h, w), np.uint8)
for x0, y0, x1, y1 in ((720, 1076, 762, 1086), (735, 1024, 750, 1046), (755, 1044, 860, 1058), (1064, 1100, 1073, 1112), (1046, 1148, 1053, 1158)): sp[int((y0 - Y0) * K):int((y1 - Y0) * K), int((x0 - X0) * K):int((x1 - X0) * K)] = 1
sp = cv2.dilate(((sp > 0) & (ph.max(2) > 40) & (hole < .7)).astype(np.uint8), np.ones((5, 5), np.uint8)) * (hole < .9).astype(np.uint8)
ph = cv2.inpaint(ph, sp, 4, cv2.INPAINT_TELEA)

# ---- outer edge of the case ----
gc = np.full((h, w), cv2.GC_BGD, np.uint8)
def P(pts): return np.array([[(x - X0) * K, (y - Y0) * K] for x, y in pts], np.int32)
rough = np.zeros((h, w), np.uint8)
quad_out = np.float32([[492, 1002.5], [1080, 1011.5], [1116, 2263], [501, 2299]])
def rrect(q, r, n=24):
    """rounded rectangle projected on a quad"""
    w_, h_ = 590, 1290; M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w_, 0], [w_, h_], [0, h_]]), q); p = []
    for cx, cy, a0 in ((r, r, 180), (w_ - r, r, 270), (w_ - r, h_ - r, 0), (r, h_ - r, 90)):
        for a in np.radians(np.linspace(a0, a0 + 90, n)): p.append((cx + r * np.cos(a), cy + r * np.sin(a)))
    return cv2.perspectiveTransform(np.float32([p]), M)[0]
cv2.fillPoly(rough, [P(rrect(quad_out, 104))], 1)
gc[cv2.dilate(rough, np.ones((37, 37), np.uint8)) > 0] = cv2.GC_PR_BGD
gc[rough > 0] = cv2.GC_PR_FGD
gc[cv2.erode(rough, np.ones((37, 37), np.uint8)) > 0] = cv2.GC_FGD
cv2.grabCut(ph, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
out = ((gc == 1) | (gc == 3)).astype(np.uint8)
out = cv2.morphologyEx(cv2.morphologyEx(out, cv2.MORPH_OPEN, cv2.getStructuringElement(2, (25, 25))), cv2.MORPH_CLOSE, cv2.getStructuringElement(2, (25, 25)))
n, lab, st, _ = cv2.connectedComponentsWithStats(out); out = (lab == 1 + st[1:, 4].argmax()).astype(np.float32)
out = np.clip((cv2.GaussianBlur(out, (0, 0), 4) - .56) * 2.2 + .5, 0, 1)
edge = rough.copy(); edge[:, :int(26 * K)] = np.maximum(edge[:, :int(26 * K)], out[:, :int(26 * K)] > .5)   # side buttons keep their shape
edge = cv2.GaussianBlur(edge.astype(np.float32), (0, 0), 1.3); out = np.minimum(out, edge) if not os.environ.get("NOEDGE") else out
a = out * (1 - hole)
from PIL import Image
Image.fromarray(np.dstack([ph[..., ::-1], (a * 255).astype(np.uint8)])).save(D / "phone.webp", quality=95, exact=True)

# ---- plate without the phone ----
mk = np.zeros((H, W), np.uint8); mk[Y0:Y1, X0:X1] = cv2.resize((out > .02).astype(np.uint8), (X1 - X0, Y1 - Y0)); mk = cv2.dilate(mk, np.ones((9, 9), np.uint8))
s = .25; sm = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); ms = cv2.dilate(cv2.resize(mk, (sm.shape[1], sm.shape[0])), np.ones((3, 3), np.uint8))
fill = cv2.resize(cv2.GaussianBlur(cv2.inpaint(sm, ms, 5, cv2.INPAINT_TELEA), (0, 0), 3), (W, H), interpolation=cv2.INTER_CUBIC)
f = cv2.GaussianBlur(mk.astype(np.float32), (0, 0), 2)[..., None]; bg = im * (1 - f) + fill * f

# ---- the screen's mirror image on the glass: remove the photographed page, the live one is projected instead ----
RQ = np.float32([[546, 2338], [1069, 2330], [1064, 2816], [546, 2816]])    # inner reflected screen
rm = np.zeros((H, W), np.float32); cv2.fillPoly(rm, [np.int32([[560, 2368], [610, 2350], [1010, 2334], [1050, 2350], [1062, 2400], [1058, 2815], [548, 2815], [548, 2400]])], 1)
rm = cv2.GaussianBlur(rm, (0, 0), 5)[..., None]
low = cv2.GaussianBlur(bg, (0, 0), 26); grain = im.astype(np.float32) - cv2.GaussianBlur(im.astype(np.float32), (0, 0), 1.6)
bg = bg * (1 - rm * .92) + (low + grain) * rm * .92
bg = np.clip(bg, 0, 255).astype(np.uint8); cv2.imwrite(str(D / "bg.jpg"), bg, [1, 94])
for i, sg in ((1, 7), (2, 20)):
    k = 2 if i == 1 else 4; b = cv2.resize(bg, None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA)
    # lens-like blur: disc, not gaussian
    r = int(sg / k * 1.9); d = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)).astype(np.float32); lin = (b / 255.) ** 2.2
    b = cv2.GaussianBlur(cv2.filter2D(lin, -1, d / d.sum(), borderType=cv2.BORDER_REFLECT), (0, 0), 1.2) ** (1 / 2.2) * 255
    b = np.clip(b, 0, 255).astype(np.uint8)
    cv2.imwrite(str(D / f"bg_b{i}.jpg"), b, [1, 95])

def line(p, q): return np.cross([*p, 1], [*q, 1])
def cross(a, b): v = np.cross(a, b); return [round(float(v[0] / v[2]), 2), round(float(v[1] / v[2]), 2)]
L, R = line((535.5, 1100), (541.5, 2050)), line((1041, 1100), (1071, 2050)); T, B = line((620, 1045), (960, 1050.5)), line((620, 2251), (960, 2225))
q = [cross(T, L), cross(T, R), cross(B, R), cross(B, L)]
json.dump({"photo": [W, H], "phone": [X0, Y0, X1, Y1], "screen": q}, open(ROOT / "src/iphone/plate.json", "w")); print(q)
