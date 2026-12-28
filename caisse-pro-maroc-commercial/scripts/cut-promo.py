"""Cut the four packs out of the supplied promo posters (product pixels unchanged, background removed)."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from rembg import remove, new_session
from scipy import ndimage as nd
U = sys.argv[1]
# file, crop box, rectangles (poster px) to blank first: neighbouring text and confetti
JOBS = [
    ("pack1", "ccdb9d30-image.jpg", (60, 295, 790, 800), [(620, 0, 1024, 588), (0, 0, 110, 590)]),
    ("pack2", "1ddf19c6-image.jpg", (60, 295, 780, 795), [(625, 0, 1024, 545), (735, 0, 1024, 572), (0, 0, 110, 585)]),
    ("pack3", "7fd0da70-image.jpg", (55, 295, 670, 765), [(620, 0, 1024, 578), (0, 0, 235, 495)]),
    ("pack4", "7c0e470d-image.jpg", (10, 310, 745, 800), [(712, 0, 1024, 568), (0, 0, 60, 345), (0, 0, 40, 372)]),
]
ONLY = sys.argv[2:]
s = new_session("isnet-general-use")
for name, f, box, blanks in JOBS:
    if ONLY and name not in ONLY:
        continue
    im = Image.open(f"{U}/{f}").convert("RGB")
    for b in blanks:
        im.paste((255, 255, 255), b)
    if name == "pack2":  # the yellow badge touches the printer: remove it by colour
        px = np.array(im); r = px[560:612, 730:1024].astype(int)
        hit = nd.binary_dilation((r[:, :, 0] - r[:, :, 2]) > 50, iterations=3)
        px[560:612, 730:1024][hit] = 255; im = Image.fromarray(px)
    im = im.crop(box); im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    rgb = np.asarray(im).astype(float)
    a = np.asarray(remove(im, session=s, only_mask=True)).astype(float)
    solid = (a > 128) | (rgb.max(axis=2) < 95)
    solid = nd.binary_opening(solid, iterations=2)
    lab, k = nd.label(solid); sz = nd.sum(solid, lab, range(1, k + 1))
    solid = nd.binary_fill_holes(np.isin(lab, [i + 1 for i, v in enumerate(sz) if v > 6000]))
    m = Image.fromarray((nd.binary_erosion(solid, iterations=1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.convert("RGBA"); out.putalpha(m)
    bb = m.point(lambda v: 255 if v > 20 else 0).getbbox()
    out.crop(bb).save(f"public/assets/promo/{name}.png"); print(name, bb, out.crop(bb).size)
