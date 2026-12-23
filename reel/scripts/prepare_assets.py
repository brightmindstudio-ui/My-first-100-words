#!/usr/bin/env python3
"""Turn the square promo creatives into clean, price-free reel assets.

  source/*.WEBP -> crop hardware -> 4x upscale -> mask amounts on screens/receipts
                -> cut out -> split IMG_7875 into screen / printer / paper / drawer

Coordinates are in "crop x4" pixels: (source_px - crop_origin) * 4. They are traced for the
supplied creatives; if you swap an image, re-trace the matching entry (see README).
"""
import hashlib, json, os, sys, urllib.request
from pathlib import Path
import cv2, numpy as np
sys.path.insert(0, str(Path(__file__).parent))
import superres

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "public/reel-assets/source", ROOT / "public/reel-assets"
CACHE = Path(os.environ.get("REEL_CACHE", ROOT / ".cache")); CACHE.mkdir(exist_ok=True, parents=True)
SR_URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth"

FILES = {"PACK_01": "IMG_7878.WEBP", "PACK_02": "IMG_7876.WEBP",
         "PACK_03": "IMG_7879.WEBP", "PACK_04": "IMG_7875.WEBP"}
CROP = {"IMG_7878": (10, 375, 910, 970), "IMG_7876": (60, 365, 815, 930),
        "IMG_7875": (80, 362, 950, 970), "IMG_7879": (75, 365, 960, 984), "LOGO": (405, 10, 860, 135)}
LOGO_FROM = "IMG_7875"

# Blank areas that hold amounts: (x0,y0,x1,y1, [skeleton bars])
AMOUNTS = {
    "IMG_7875": [(1990, 505, 2385, 645, [(2010, 545, 2240, 590)])],
    "IMG_7878": [(2870, 455, 3240, 585, [(2895, 500, 3120, 542)])],
    "IMG_7876": [(1445, 970, 1550, 1125, [(1475, 992, 1532, 1010), (1475, 1036, 1532, 1054), (1475, 1084, 1532, 1106)])],
    "IMG_7879": [(2050, 478, 2430, 596, [(2075, 512, 2300, 556)])],
}
# Receipt paper quads TL,TR,BR,BL
PAPER = {
    "IMG_7875": [(2730, 1242), (3162, 1245), (3210, 1525), (2750, 1525)],
    "IMG_7878": [(502, 54), (1098, 58), (1056, 396), (474, 394)],
    "IMG_7876": [(346, 1008), (787, 1000), (798, 1278), (357, 1288)],
    "IMG_7879": [(2876, 1441), (3216, 1441), (3250, 1667), (2893, 1667)],
}
# Curled paper keeps its photographed shape and shading; only the print is replaced by blank bars
CURL = {"IMG_7879": [(2859, 1441), (3196, 1440), (3212, 1466), (3226, 1500), (3237, 1535), (3246, 1590), (3252, 1625), (3252, 1667), (2891, 1667),
                     (2890, 1610), (2881, 1526), (2847, 1525), (2848, 1500), (2852, 1465)]}
# Regions where hardware may exist (keeps floor shadows out)
KEEP = {
    "IMG_7875": [[(0, 0), (2620, 0), (2620, 1300), (3480, 1300), (3480, 2352), (2620, 2354), (2590, 2342), (2512, 2200),
                  (2512, 2306), (2412, 2306), (2408, 2350), (2305, 2350), (2300, 2306), (270, 2306), (262, 2350), (165, 2350), (158, 2306), (0, 2306)]],
    "IMG_7878": [[(0, 0), (3600, 0), (3600, 2052), (3395, 2052), (3385, 2086), (3275, 2086), (3265, 2052), (402, 2052), (395, 2080), (285, 2080), (278, 2052), (0, 2052)]],
    "IMG_7876": [[(0, 0), (3020, 0), (3020, 2042), (2875, 2046), (2868, 2086), (2795, 2088), (2786, 2050), (1402, 2114), (1396, 2154), (1322, 2154), (1312, 2119), (1262, 2119),
                  (1150, 1950), (1142, 2114), (88, 2124), (0, 2124)]],
    "IMG_7879": [[(0, 0), (2650, 0), (2650, 1700), (2674, 1830), (2668, 2338), (2652, 2351), (2597, 2352), (2590, 2388), (2572, 2395), (2505, 2395), (2487, 2386), (2480, 2352),
                  (256, 2352), (248, 2388), (230, 2395), (152, 2395), (136, 2386), (127, 2352), (72, 2351), (54, 2338), (0, 2300)],
                 [(2673, 1500), (3520, 1500), (3520, 2300), (3488, 2352), (3466, 2374), (3420, 2386), (2800, 2390), (2768, 2374), (2735, 2310), (2673, 2172)]],
}
# Keys hanging below the drawer: filled polygons + ring arcs (polyline, stroke width)
KEYS = {
    "IMG_7875": ([[(1330, 2296), (1354, 2296), (1352, 2345), (1347, 2352), (1346, 2398), (1336, 2398), (1335, 2352), (1329, 2340)]], []),
    "IMG_7878": ([[(2752, 2102), (2775, 2095), (2822, 2113), (2862, 2224), (2852, 2236), (2786, 2229), (2757, 2128)],
                  [(2805, 2230), (2829, 2232), (2863, 2330), (2859, 2346), (2845, 2341)]],
                 [([(2897, 2046), (2893, 2085), (2872, 2118), (2840, 2138)], 11), ([(2776, 2046), (2767, 2075), (2770, 2106)], 15)]),
    "IMG_7876": ([[(2650, 2056), (2672, 2043), (2700, 2075), (2693, 2146), (2661, 2141), (2645, 2100)],
                  [(2665, 2138), (2691, 2138), (2690, 2200), (2675, 2203), (2668, 2190)]],
                 [([(2630, 2046), (2648, 2064)], 9), ([(2713, 2046), (2692, 2066)], 9)]),
    "IMG_7879": ([[(1406, 2340), (1433, 2340), (1432, 2370), (1427, 2378), (1424, 2394), (1426, 2410), (1425, 2462), (1421, 2468), (1413, 2468), (1410, 2456), (1411, 2425), (1413, 2400), (1411, 2378), (1406, 2370)]], []),
}
# Background seen between the parts (stays transparent), and glossy surfaces that must stay opaque
GAPS = {"IMG_7879": [(1600, 1240), (2215, 1240), (2215, 1400), (2262, 1545), (2225, 1556), (2212, 1580), (2140, 1470), (1700, 1470), (1680, 1440)]}
SOLID = {"IMG_7879": [[(70, 1832), (2655, 1832), (2650, 2338), (70, 2338)], [(450, 1480), (2130, 1480), (2215, 1590), (2560, 1590), (2590, 1760), (2640, 1832), (85, 1820)],
                      [(2690, 1535), (2835, 1535), (2835, 1790), (3470, 1790), (3480, 2340), (2790, 2375), (2690, 2170)],
                      [(1090, 1262), (1650, 1262), (1685, 1440), (1690, 1475), (1055, 1475), (1055, 1445)], [(2236, 1562), (2565, 1562), (2575, 1760), (2222, 1760)]]}
# The tiny white brand marks on the hardware lose legibility in the source; the same mark is re-set crisply.
MARKS = {
    "IMG_7875": [((1240, 1147), (1534, 1147), (1534, 1222), (1240, 1222)),
                 ((215, 1898), (552, 1898), (552, 1998), (215, 1998)),
                 ((2664, 1740), (2966, 1740), (2966, 1828), (2664, 1828))],
    "IMG_7876": [((1782, 1249), (1986, 1246), (1987, 1302), (1783, 1305)),
                 ((1368, 1777), (1594, 1771), (1595, 1829), (1369, 1835)),
                 ((268, 1424), (496, 1424), (496, 1484), (268, 1484))],
    "IMG_7879": [((1226, 1117), (1589, 1117), (1589, 1208), (1226, 1208)),
                 ((224, 1936), (588, 1936), (588, 2034), (224, 2034)),
                 ((2848, 1845), (3100, 1845), (3100, 1915), (2848, 1915))],
}


def poly(shape, pts):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [np.round(np.array(pts) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255


def rr(img, box, color, r=None):
    x0, y0, x1, y1 = box; r = r or (y1 - y0) // 2
    cv2.rectangle(img, (x0 + r, y0), (x1 - r, y1), color, -1); cv2.rectangle(img, (x0, y0 + r), (x1, y1 - r), color, -1)
    for cx in (x0 + r, x1 - r):
        for cy in (y0 + r, y1 - r): cv2.circle(img, (cx, cy), r, color, -1, cv2.LINE_AA)


def paper_texture(w, h):
    """Thermal paper with skeleton lines only: no digits, no currency."""
    t = np.zeros((h, w, 3), np.uint8)
    t[:] = np.linspace(250, 240, h)[:, None, None] + np.array([0, 1, 2])
    ink, y, i = (176, 184, 194), int(w * .10), 0
    while y < h - w * .08:
        if i % 5 == 4:
            for x in range(int(w * .1), int(w * .9), int(w * .045)): cv2.line(t, (x, y), (x + int(w * .02), y), (150, 160, 172), 3)
        else:
            rr(t, (int(w * .1), y - int(w * .022), int(w * (.1 + [.34, .26, .38, .3][i % 4])), y + int(w * .022)), ink)
            rr(t, (int(w * .72), y - int(w * .022), int(w * .9), y + int(w * .022)), (200, 206, 214))
        y += int(w * .125); i += 1
    return t


def paste_paper(img, quad, long=1.0):
    """Warp the texture on the quad; long>1 extends the paper upwards along its own edges."""
    q = np.float32(quad); w = int(np.linalg.norm(q[1] - q[0]) * 1.5); h = int(np.linalg.norm(q[3] - q[0]) * 1.5 * long)
    q2 = q.copy(); q2[0] = q[3] + (q[0] - q[3]) * long; q2[1] = q[2] + (q[1] - q[2]) * long
    off = min(0, int(np.floor(q2[:, 1].min())) - 4); q2[:, 1] -= off
    size = (img.shape[1], img.shape[0] - off)
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), q2)
    return cv2.warpPerspective(paper_texture(w, h), M, size, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE), poly((size[1], size[0]), q2), off


def curled(img, bars, m):
    """Photographed paper without its print (rows of ink are filled from the paper around them), with the blank bars multiplied in."""
    x0, y0, w, h = cv2.boundingRect((m > .5).astype(np.uint8)); r = np.s_[y0:y0 + h, x0:x0 + w]
    g = cv2.cvtColor(img[r], cv2.COLOR_RGB2GRAY)
    ink = (cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, np.ones((31, 1), np.uint8)) > 4) & (np.arange(w) > 36) & (np.arange(w) < w - 14)
    clean = cv2.inpaint(img[r], cv2.dilate(ink.astype(np.uint8), np.ones((9, 9))), 7, cv2.INPAINT_TELEA).astype(np.float32)
    clean[:, 48:-24] = cv2.GaussianBlur(clean, (0, 0), 6)[:, 48:-24]
    b = bars[r].astype(np.float32); ratio = np.where(b.min(2, keepdims=True) < 232, b / 245, 1)
    out = img.copy(); out[r] = (clean * ratio * .975).clip(0, 255).astype(np.uint8)
    return out


def mark(img, quad, logo_a, grow=9):
    q = np.float32(quad); x0, y0 = q.min(0).astype(int) - 3 - grow; x1, y1 = q.max(0).astype(int) + 3 + grow
    r = img[y0:y1, x0:x1]
    m = (r.max(2) > 74).astype(np.uint8)
    img[y0:y1, x0:x1] = cv2.GaussianBlur(cv2.inpaint(r, cv2.dilate(m, np.ones((grow, grow))), 5, cv2.INPAINT_TELEA), (0, 0), 1.5)
    h, w = logo_a.shape; c = q.mean(0); s = 0.96 * (q[1, 0] - q[0, 0]) / w      # keep the real logo's proportions
    ax = (q[1] - q[0]) / (q[1, 0] - q[0, 0]) * s; ay = np.float32([0, s])
    A = np.float32([[ax[0], ay[0], 0], [ax[1], ay[1], 0]]); A[:, 2] = c - A[:, :2] @ np.float32([w / 2, h / 2])
    a = cv2.warpAffine(cv2.GaussianBlur(logo_a, (0, 0), .35 / s), A, (img.shape[1], img.shape[0]))[..., None] * .95
    return (img * (1 - a) + 246 * a).astype(np.uint8)


def cutout(name, img):
    L = cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_RGB2GRAY), (0, 0), 1).astype(np.float32)
    dark = np.clip((190 - L) / 50, 0, 1)
    keep = sum(poly(img.shape, p) for p in KEEP[name]).clip(0, 1)
    pm = poly(img.shape, CURL.get(name, PAPER[name]))
    body = np.maximum(dark * keep, pm)
    b = (body > .5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    big = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 60000]).astype(np.uint8)
    inv = np.pad(1 - big, 1, constant_values=1); ff = inv.copy()
    cv2.floodFill(ff, None, (0, 0), 0); holes = ff[1:-1, 1:-1]                    # enclosed light areas = screens, logos
    a = np.maximum(body * cv2.dilate(big, np.ones((5, 5))), holes.astype(np.float32))
    if name in GAPS: a = np.where(poly(img.shape, GAPS[name]) > .5, np.minimum(a, np.clip((150 - L) / 50, 0, 1)), a)
    a = np.maximum.reduce([a] + [poly(img.shape, p) for p in SOLID.get(name, [])])
    k = np.zeros(a.shape, np.uint8)
    for line, w in KEYS[name][1]: cv2.polylines(k, [np.int32(line)], False, 255, w, cv2.LINE_AA)
    return np.maximum.reduce([a, k / 255.0] + [poly(img.shape, p) for p in KEYS[name][0]]).clip(0, 1).astype(np.float32)


def save(path, rgb, a, scale=1.0):
    rgba = np.dstack([rgb[..., ::-1], (a * 255 + .5).astype(np.uint8)])
    ys, xs = np.where(a > .02); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    c = rgba[y0:y1, x0:x1]
    if scale != 1:
        pre = c.astype(np.float32); pre[..., :3] *= pre[..., 3:] / 255
        pre = cv2.resize(pre, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        pre[..., :3] /= np.maximum(pre[..., 3:] / 255, 1e-3); c = pre.clip(0, 255).astype(np.uint8)
    cv2.imwrite(str(path), c, [cv2.IMWRITE_WEBP_QUALITY, 93])
    return dict(src=f"reel-assets/{path.name}", x=int(x0), y=int(y0), w=int(x1 - x0), h=int(y1 - y0))


def svg_path(mask, eps):
    cs, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    cs = sorted([c for c in cs if cv2.contourArea(c) > 400], key=cv2.contourArea, reverse=True)
    return ["M" + "L".join(f"{p[0][0]} {p[0][1]}" for p in cv2.approxPolyDP(c, eps, True)) + "Z" for c in cs]


def main():
    pth = CACHE / "realesr-general-x4v3.pth"
    if not pth.exists(): urllib.request.urlretrieve(SR_URL, pth)
    sess, up = superres.session(str(pth)), {}
    for k, (x0, y0, x1, y1) in CROP.items():
        f = SRC / f"{LOGO_FROM if k == 'LOGO' else k}.WEBP"
        c = CACHE / f"{k}_{hashlib.md5(f.read_bytes() + str(CROP[k]).encode()).hexdigest()[:8]}.png"
        if not c.exists():
            im = cv2.imread(str(f))[y0:y1, x0:x1, ::-1]
            cv2.imwrite(str(c), superres.upscale(sess, im)[..., ::-1])
        up[k] = cv2.imread(str(c))[..., ::-1].copy()
    man = {"packs": {}, "hashes": {}}

    # ---- logo (alpha un-mixed from white) ----
    lg = up["LOGO"][44:472, 40:1766].astype(np.float32); sx = 300                 # symbol | wordmark split
    a = np.clip((255 - lg.min(2) - 14) / 175, 0, 1)
    rgb = np.clip((lg - 255 * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255)
    g = np.median(rgb[:, :sx][a[:, :sx] > .98], 0); bl = np.median(rgb[:, sx:][a[:, sx:] > .98], 0)
    def ramp(part, pa, ref):                                                   # keep the logo's own vertical gradient, drop noise
        rows = np.array([np.median(r[m > .98], 0) if (m > .98).sum() > 8 else [np.nan] * 3 for r, m in zip(part, pa)])
        ok = ~np.isnan(rows[:, 0]); fit = [np.polyval(np.polyfit(np.where(ok)[0], rows[ok, c], 1), np.arange(len(rows))) for c in range(3)]
        return np.stack(fit, 1)[:, None].clip(0, 255)
    rgb = np.where(np.arange(lg.shape[1])[None, :, None] < sx, ramp(rgb[:, :sx], a[:, :sx], g), ramp(rgb[:, sx:], a[:, sx:], bl)).astype(np.uint8)
    man["colors"] = {"green": "#%02x%02x%02x" % tuple(int(v) for v in g), "blue": "#%02x%02x%02x" % tuple(int(v) for v in bl)}
    s = a.copy(); s[:, sx:] = 0; w = a.copy(); w[:, :sx] = 0
    man["logo"] = dict(w=lg.shape[1], h=lg.shape[0], symbol=save(OUT / "logo_symbol.webp", rgb, s), wordmark=save(OUT / "logo_wordmark.webp", rgb, w),
                       route=svg_path((cv2.GaussianBlur(s, (0, 0), 2) > .5).astype(np.uint8), 1.6))

    # ---- packs ----
    for k in ("IMG_7878", "IMG_7876", "IMG_7879", "IMG_7875"):
        img = up[k]; alpha = cutout(k, img)
        if k == "IMG_7875": alpha = np.maximum(alpha, poly(img.shape, [(2740, 1346), (3170, 1346), (3204, 1362), (3420, 1600), (2760, 1600)]))
        for x0, y0, x1, y1, bars in AMOUNTS[k]:
            col = np.median(img[y1:y1 + 30, x0:x1].reshape(-1, 3), 0)
            m = cv2.GaussianBlur(poly(img.shape, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]), (0, 0), 3)[..., None]
            img[:] = (img * (1 - m) + col * m).astype(np.uint8)
            for b in bars: rr(img, b, (190, 201, 216))
        for i, q in enumerate(MARKS.get(k, [])): img = mark(img, q, a, (13, 31, 31)[i] if k == "IMG_7879" else 9)
        clean = img.copy()
        t, m, _ = paste_paper(img, PAPER[k])
        if k in CURL: t, m = curled(img, t, poly(img.shape, CURL[k])), poly(img.shape, CURL[k])
        m = m[..., None]
        img = (img * (1 - m) + t * m).astype(np.uint8)
        man["packs"][k] = dict(canvas=[img.shape[1], img.shape[0]], full=save(OUT / f"{k.lower()}_cut.webp", img, alpha, .5))
        if k != "IMG_7875": continue

        # ---- component layers of IMG_7875 (4x, for the assembly + macro shots) ----
        H, W = alpha.shape; yy, xx = np.mgrid[0:H, 0:W]
        mon = np.maximum(poly(img.shape, [(0, 0), (2620, 0), (2620, 1281), (0, 1281)]),
                         poly(img.shape, [(1070, 1270), (1655, 1270), (1689, 1452), (1700, 1462), (1806, 1583), (1822, 1642), (1800, 1664), (860, 1664), (828, 1645), (842, 1585), (1030, 1456), (1038, 1450)]))
        # drawer, with the surface hidden by the stand rebuilt from its own left/right gradients
        d = clean.astype(np.float32); y0, y1, xl, xr = 1434, 1746, 760, 1930
        for y in range(y0, y1):
            l, r = d[y, xl - 40:xl].mean(0), d[y, xr:xr + 40].mean(0); u = np.linspace(0, 1, xr - xl)[:, None]
            d[y, xl:xr] = l * (1 - u) + r * u
        d[y0:y1, xl - 60:xr + 60] = cv2.GaussianBlur(d[y0:y1, xl - 60:xr + 60], (0, 0), 3)
        top = poly(img.shape, [(382, 1433), (2288, 1433), (2505, 1757), (60, 1757)])
        edge = poly(img.shape, [(0, 1420), (2281, 1420), (2512, 1760), (2512, 2432), (0, 2432)])
        man["layers"] = {"screen": save(OUT / "p4_screen.webp", clean, np.minimum(alpha, mon)),
                         "drawer": save(OUT / "p4_drawer.webp", d.clip(0, 255).astype(np.uint8), np.maximum(alpha, top) * edge * (yy > 1432))}
        # printer, with lid under the paper and the sliver behind the drawer completed from adjacent pixels
        p = clean.astype(np.float32)
        for y in range(1342, 1530):
            q = PAPER[k]; f = (y - q[0][1]) / (q[3][1] - q[0][1])
            l, r = int(q[0][0] + f * (q[3][0] - q[0][0])) - 14, int(q[1][0] + f * (q[2][0] - q[1][0])) + 22
            lc, rc = p[y, l - 12:l].mean(0), p[y, r:r + 12].mean(0); u = np.linspace(0, 1, r - l)[:, None]
            p[y, l:r] = np.where(np.full((r - l, 1), y > 1503), 20, lc * (1 - u) + rc * u)
        for y in range(1560, 2345): p[y, 2440:2516] = p[y, 2520:2530].mean(0)
        pm = poly(img.shape, [(2458, 1500), (2475, 1362), (2502, 1343), (3170, 1343), (3204, 1358), (3438, 1606), (3449, 1628), (3442, 2000), (3417, 2328), (3402, 2350), (2620, 2352), (2590, 2340), (2472, 2140), (2457, 1700)])
        man["layers"]["printer"] = save(OUT / "p4_printer.webp", p.clip(0, 255).astype(np.uint8), pm)
        t, m, off = paste_paper(img, PAPER[k], 1.7)
        man["layers"]["paper"] = save(OUT / "p4_paper.webp", t, m); man["layers"]["paper"]["y"] += off
        man["slot_y"] = 1524
    for k, f in FILES.items(): man["hashes"][k] = dict(file=f, md5=hashlib.md5((SRC / f).read_bytes()).hexdigest())
    (ROOT / "src/generated/assets.json").write_text(json.dumps(man, indent=1))
    print("colors", man["colors"]); print("assets written to", OUT)


main()
