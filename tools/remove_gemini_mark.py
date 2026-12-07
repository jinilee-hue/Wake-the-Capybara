# Remove the Gemini sparkle (4-point astroid |x|^(2/3)+|y|^(2/3) <= r^(2/3), white at a constant alpha) from a picture:
# fit its centre / size near a guess, reverse the white blend, then inpaint the soft rim.
# usage: python tools/remove_gemini_mark.py in.png out.png guess_x guess_y guess_r
import sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi

src, out, gx, gy, R0 = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:6])
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float64)
lum = im.mean(2)


def star(cx, cy, r, ss=4, pw=2 / 3):
    x0, y0 = int(cx - r - 6), int(cy - r - 6)
    x1, y1 = int(cx + r + 7), int(cy + r + 7)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    acc = np.zeros(yy.shape)
    for i in range(ss):
        for j in range(ss):
            dx = (xx + (i + .5) / ss - .5 - cx) / r
            dy = (yy + (j + .5) / ss - .5 - cy) / r
            acc += (np.abs(dx) ** pw + np.abs(dy) ** pw) <= 1
    return x0, y0, acc / ss / ss


best = None
for pw in (0.55, 2 / 3, 0.75):
    for r in np.arange(R0 - 10, R0 + 10.1, 1):
        for cx in np.arange(gx - 8, gx + 8.1, 1):
            for cy in np.arange(gy - 8, gy + 8.1, 1):
                x0, y0, m = star(cx, cy, r, ss=1, pw=pw)
                L = lum[y0:y0 + m.shape[0], x0:x0 + m.shape[1]]
                inside = m > .5
                band = ndi.binary_dilation(inside, iterations=4) & ~inside
                sc = L[inside].mean() - L[band].mean()
                if best is None or sc > best[0]:
                    best = (sc, cx, cy, r, pw)
sc, cx, cy, r, pw = best
x0, y0, m = star(cx, cy, r, ss=4, pw=pw)
h, w = m.shape
reg = im[y0:y0 + h, x0:x0 + w]
L = reg.mean(2)
core = ndi.binary_erosion(m > .99, iterations=3)
band = ndi.binary_dilation(m > 0, iterations=6) & ~ndi.binary_dilation(m > 0, iterations=2)
Bo = ndi.gaussian_filter(np.where(band, L, 0), 8) / np.maximum(ndi.gaussian_filter(band.astype(float), 8), 1e-6)
a0 = float(np.median((L[core] - Bo[core]) / (255 - Bo[core])))
A = (m * a0)[..., None]
rest = np.clip((reg - A * 255) / (1 - A), 0, 255)
im2 = im.copy()
im2[y0:y0 + h, x0:x0 + w] = rest
img = im2.astype(np.uint8)
edge = ndi.binary_dilation((m > 0.02) & (m < 0.98), iterations=2)
mask = np.zeros(img.shape[:2], np.uint8)
mask[y0:y0 + h, x0:x0 + w][edge] = 255
img = cv2.inpaint(img, mask, 3, cv2.INPAINT_TELEA)
Image.fromarray(img).save(out)
print('centre', cx, cy, 'r', r, 'pow', round(pw, 3), 'alpha', round(a0, 3))
