import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
im = np.asarray(Image.open('public/img/robot_full.png').convert('RGBA')).astype(np.float32)
H, W = im.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
def poly(pts, feather=0.8):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    if feather: m = m.filter(ImageFilter.GaussianBlur(feather))
    return np.asarray(m).astype(np.float32) / 255
def ell(cx, cy, rx, ry, f=4):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).ellipse((cx-rx, cy-ry, cx+rx, cy+ry), fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(f))).astype(np.float32) / 255
def save(a, n): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save('public/img/' + n)
def layer(m):
    a = im.copy(); a[..., 3] *= m; return a
armR_m = poly([(905,770),(872,850),(866,940),(878,1000),(980,1000),(1080,880),(1229,760),(1229,630),(945,630),(945,770)])
headPoly = [(0,0),(W,0),(W,630),(945,630),(945,700),(905,728),(0,728)]
head_m = poly(headPoly, 1.0)
fist_m = poly([(292,935),(410,920),(452,925),(545,1000),(548,1080),(480,1150),(330,1150),(300,1110)], 1.0)
save(layer(armR_m), 'armR.png'); save(layer(head_m), 'head.png'); save(layer(fist_m), 'armL.png')
base = im.copy()
hard=lambda m:(cv2.erode((m>.99).astype(np.uint8),np.ones((5,5),np.uint8))).astype(np.float32)
base[..., 3] *= 1 - np.clip(hard(head_m)+hard(armR_m),0,1)
# fill behind fist: per-row colour sampled from body column x=575 & smooth
hole = poly([(292,935),(410,920),(452,925),(545,1000),(548,1080),(480,1150),(330,1150),(300,1110)], 0)
hole = cv2.erode((hole > .5).astype(np.uint8), np.ones((5,5),np.uint8)).astype(np.float32)
fill = np.zeros_like(base[..., :3])
for y in range(900, 1170):
    fill[y, :] = im[y, 572:580, :3].mean(0)
fill = cv2.GaussianBlur(fill, (0,0), 8)
hm = hole[..., None]
base[..., :3] = base[..., :3] * (1 - hm) + fill * hm
base[..., 3] = np.maximum(base[..., 3], hole * 255 * (im[..., 3] > 10))
# navy underlays: neck (under head) and shoulder joint (under arm)
navy = np.array([16, 26, 60], np.float32)
for m in [poly([(528,690),(708,690),(706,722),(532,722)], 2)*hard(head_m)]:
    base[..., :3] = base[..., :3] * (1 - m[..., None]) + navy * m[..., None]
    base[..., 3] = np.maximum(base[..., 3], m * 255)
save(base, 'base.png')
# eye glow (cyan) from head
r, g, b = [im[..., i] / 255 for i in range(3)]
cy = np.clip((g - r - 0.25) / 0.3, 0, 1) * np.clip((b - 0.6) / 0.3, 0, 1) * (yy > 330) * (yy < 600) * (xx > 400) * (xx < 900)
glow = np.zeros((H, W, 4), np.float32); glow[..., :3] = (130, 240, 255)
glow[..., 3] = np.clip(cv2.GaussianBlur(cy, (0,0), 10) * 1.8 + cy * .6, 0, 1) * 255
save(glow, 'eyeglow.png')
print('ok')
