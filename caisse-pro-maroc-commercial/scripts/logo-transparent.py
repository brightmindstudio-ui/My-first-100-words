"""Make the logo's white background transparent (GIMP-style color-to-alpha).
Over white it looks exactly like the original; the design and colors are not changed."""
from PIL import Image
im = Image.open("public/assets/logo/caisse-pro-maroc-logo.png").convert("RGB")
out = Image.new("RGBA", im.size)
src, dst = im.load(), out.load()
for y in range(im.height):
    for x in range(im.width):
        r, g, b = src[x, y]
        a = max(255 - r, 255 - g, 255 - b) / 255
        if a < 0.02:
            dst[x, y] = (255, 255, 255, 0)
            continue
        c = [round(255 - (255 - v) / a) for v in (r, g, b)]
        dst[x, y] = (*[max(0, min(255, v)) for v in c], round(a * 255))
out.save("public/assets/logo/caisse-pro-maroc-logo-transparent.png")
print("ok")
