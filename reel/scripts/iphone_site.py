"""Category photos of caissepromaroc.com with every amount removed (till screens, customer display, receipts)."""
from pathlib import Path
import cv2, numpy as np
D = Path(__file__).resolve().parent.parent / "public/iphone"
R = lambda ox, oy, L: [(ox + a / 4, oy + b / 4, ox + c / 4, oy + d / 4) for a, b, c, d in L]
AMOUNTS = {
    1: R(400, 400, [(1322, 232, 1412, 278), (1318, 318, 1422, 360), (1330, 404, 1432, 446), (1340, 490, 1442, 532), (1350, 576, 1452, 618), (1350, 782, 1476, 834)]),
    2: [],
    3: R(330, 355, [(425, y, 594, y + 48) for y in (198, 316, 432, 550, 667)] + [(144, y, 252, y + 27) for y in (229, 346, 463, 580, 697)] + [(378, 906, 594, 962)]
         + [(x, y, x + 100, y + 30) for y in (372, 645, 921) for x in (762, 1014, 1266, 1518)]),
    4: R(340, 430, [(490, 230, 645, 272), (490, 368, 645, 410), (490, 506, 645, 548), (490, 646, 645, 688), (400, 866, 642, 920)]
         + [(x, y, x + 118, y + 32) for y in (491, 885) for x in (742, 982, 1220, 1455)])
       + R(90, 440, [(588, y, 702, y + 30) for y in (1101, 1139, 1176, 1214)] + [(526, 1280, 694, 1320)]),
    5: R(400, 370, [(1464, 201, 1542, 235), (1450, 261, 1540, 295), (1430, 487, 1530, 523)]),
}
DARK = {4: R(90, 440, [(235, 205, 700, 262)])}              # customer display: second line switched off
for i in range(1, 6):
    im = cv2.imread(str(D / f"source/site/cat{i}.webp")); K = 2; im = cv2.resize(im, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC)
    for x0, y0, x1, y1 in AMOUNTS[i] + DARK.get(i, []):
        a, b, c, d = (int(round(v * K)) for v in (x0, y0, x1, y1)); dark = (x0, y0, x1, y1) in DARK.get(i, [])
        p = im[b:d, a:c].reshape(-1, 3); lum = p.sum(1); bg = np.median(p[lum <= np.quantile(lum, .3)] if dark else p[lum >= np.quantile(lum, .6)], 0)
        im[b:d, a:c] = bg
        if not dark:                                        # neutral bar where the amount was
            h, m = d - b, (b + d) // 2; r = max(1, int(h * .17)); col = tuple(float(v) for v in bg * .80)
            cv2.line(im, (a + int((c - a) * .3), m), (c - r - 2, m), col, 2 * r, cv2.LINE_AA)
    im = cv2.resize(im, (820, 820), interpolation=cv2.INTER_AREA); cv2.imwrite(str(D / f"cat{i}.webp"), im, [cv2.IMWRITE_WEBP_QUALITY, 93])
