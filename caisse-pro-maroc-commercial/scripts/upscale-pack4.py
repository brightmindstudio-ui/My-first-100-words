"""4x super-resolution of the tablet pack (same photo, no redraw), with its cut-out mask."""
import sys, cv2, numpy as np
from PIL import Image
poster, model = sys.argv[1:3]
im = Image.open(poster).convert("RGB")
for b in [(712, 0, 1024, 568), (0, 0, 60, 345), (0, 0, 40, 372)]: im.paste((255, 255, 255), b)
# same crop + bbox as cut-promo.py (that one is at 2x): poster px = (10,310) + bbox/2
x0, y0 = 10 + 16 // 2, 310 + 19 // 2
src = np.asarray(im.crop((x0, y0, x0 + 717, y0 + 472)))[:, :, ::-1].copy()
sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel(model); sr.setModel("edsr", 4)
out = np.zeros((472 * 4, 717 * 4, 3), np.uint8); T, P = 180, 10
for y in range(0, 472, T):
    for x in range(0, 717, T):
        a, b = max(0, y - P), max(0, x - P); t = sr.upsample(src[a:min(472, y + T + P), b:min(717, x + T + P)])
        h, w = min(T, 472 - y) * 4, min(T, 717 - x) * 4
        out[y*4:y*4+h, x*4:x*4+w] = t[(y-a)*4:(y-a)*4+h, (x-b)*4:(x-b)*4+w]
m = Image.open("public/assets/promo/pack4.png").getchannel("A").resize((717 * 4, 472 * 4), Image.BICUBIC)
r = Image.fromarray(out[:, :, ::-1]).convert("RGBA"); r.putalpha(m); r.save("public/assets/promo/pack4-hd.png"); print(r.size)
