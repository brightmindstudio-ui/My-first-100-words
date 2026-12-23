#!/usr/bin/env python3
"""The two approved pictures (iPhone off / on, blue velvet armchair) -> background plate and lock-screen wallpaper."""
from pathlib import Path
import cv2, numpy as np
R = Path(__file__).resolve().parent.parent; P = R / "public/iphone"
off, on = cv2.imread(str(P / "source/phone_off.png")), cv2.imread(str(P / "source/phone_on.png"))
K, X0, Y0, UP = 1.42, 90.2, 138, 1.2                      # crop: picture px -> 1080x1920 canvas (see PHONE/SCREEN in src/iphone/stage.ts)
M = np.float32([[K * UP, 0, -X0 * K * UP], [0, K * UP, -Y0 * K * UP]]); W, H = int(1080 * UP), int(1920 * UP)
a = cv2.warpAffine(off, M, (W, H), flags=cv2.INTER_LANCZOS4)
a = cv2.addWeighted(a, 1.45, cv2.GaussianBlur(a, (0, 0), 1.6), -.45, 0)
cv2.imwrite(str(P / "plate.jpg"), a, [cv2.IMWRITE_JPEG_QUALITY, 94])
# wallpaper: screen area of the lit phone; clock, status icons, island and home bar are removed (they are live in the film)
x0, y0, x1, y1 = 237, 419, 706, 1414
s = on[y0:y1, x0:x1].copy(); h, w = s.shape[:2]; m = np.zeros((h, w), np.uint8)
def box(l, t, r, b): m[t - y0:b - y0, l - x0:r - x0] = 255
box(396, 426, 552, 484); box(568, 440, 684, 474); box(394, 1388, 550, 1408)
lum = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY); sat = s.max(2).astype(int) - s.min(2)
t = ((lum > 95) & (sat < 110)).astype(np.uint8) * 255; t[: 528 - y0] = 0; t[700 - y0:] = 0; t[:, : 320 - x0] = 0; t[:, 615 - x0:] = 0
m |= cv2.dilate(t, np.ones((9, 9), np.uint8))
s = cv2.inpaint(s, m, 7, cv2.INPAINT_TELEA); b = cv2.GaussianBlur(s, (0, 0), 7); f = cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5), np.uint8)), (0, 0), 3)[..., None] / 255.; s = (s * (1 - f) + b * f).astype(np.uint8)
s = cv2.copyMakeBorder(s[2:-2, 2:-2], 2, 2, 2, 2, cv2.BORDER_REPLICATE)
c = 74                                                     # square off the rounded corners, the film masks them itself
for sy in (0, 1):
    for sx in (0, 1):
        q = np.zeros((h, w), np.uint8); yy, xx = np.mgrid[:h, :w]; dy = (c - yy if sy == 0 else yy - (h - 1 - c)); dx = (c - xx if sx == 0 else xx - (w - 1 - c))
        q[(dy > 0) & (dx > 0) & (dx ** 2 + dy ** 2 > (c - 5) ** 2)] = 255; s = cv2.inpaint(s, q, 5, cv2.INPAINT_TELEA)
cv2.imwrite(str(P / "wallpaper.jpg"), cv2.resize(s, None, fx=2, fy=2, interpolation=cv2.INTER_LANCZOS4), [cv2.IMWRITE_JPEG_QUALITY, 94])
