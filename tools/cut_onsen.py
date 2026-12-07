"""B: cut the user's onsen pictures (white background) → transparent webp, morning aligned onto night.
python tools/cut_onsen.py night_wp.png morning_wp.png out_dir
White = the white region connected to the picture border; the rim is un-mixed against white (no white halo)."""
import sys
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi


def cut(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float64)
    mn = im.min(2); sat = im.max(2) - mn
    white = (mn >= 226) & (sat < 34)
    lab, n = ndi.label(white)
    border = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    bg = np.isin(lab, border[border > 0])
    fg = ~bg
    lab2, n2 = ndi.label(fg); sz = ndi.sum(fg, lab2, range(1, n2 + 1))
    fg = np.isin(lab2, [i + 1 for i in range(n2) if sz[i] > 400])            # drop stray specks
    fg = ndi.binary_fill_holes(fg)
    # matting: pure = clearly coloured pixels 2px inside; rim alpha from distance to white toward the nearest pure colour
    dist_w = np.linalg.norm(im - 255, axis=2)
    pure = ndi.binary_erosion(fg, iterations=2) & (dist_w > 60) | ndi.binary_erosion(fg, iterations=5)
    _, pi = ndi.distance_transform_edt(~pure, return_indices=True)
    F = im[pi[0], pi[1]]; Wc = np.full_like(im, 255.)
    fw = F - Wc; den = (fw * fw).sum(2) + 1e-6
    a = np.clip(((im - Wc) * fw).sum(2) / den, 0, 1)
    band = ndi.binary_dilation(fg, iterations=2) & ~pure
    alpha = np.where(pure, 1., np.where(band, a, 0.))
    rgb = np.where(band[..., None], F, im)
    # paper-white specks left near the outside (crayon texture on the soil edge and outlines, the lantern's white glow blob)
    d = ndi.distance_transform_edt(fg)
    speck = ((d <= 16) & (mn >= 222) & (sat < 30)) | ((d <= 40) & (mn >= 238) & (sat < 18))
    speck = ndi.binary_dilation(speck, iterations=1) & (d <= 42)
    alpha = np.where(speck, 0., alpha)
    alpha = np.minimum(alpha, 1 - np.clip(ndi.gaussian_filter(speck.astype(float), .8) * 1.3, 0, 1) * (d <= 42))
    # warm glow painted around the lit lantern window, outside its outline: light blobs that touch the outside → transparent
    glow = (mn >= 185) & (im[..., 0] >= 228)
    gl, gn = ndi.label(glow)
    touch = np.unique(gl[ndi.binary_dilation(alpha < .05, iterations=2) & glow])
    kill = np.isin(gl, touch[touch > 0]) & (d <= 60)
    alpha = np.where(ndi.binary_dilation(kill, iterations=1), 0., alpha)
    return np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8)


night = cut(sys.argv[1]); morning = cut(sys.argv[2]); out = sys.argv[3]
# align morning → night on the alpha shape (affine ECC), so the cross-fade doesn't jump
A = night[..., 3].astype(np.float32) / 255; B = morning[..., 3].astype(np.float32) / 255
sA = cv2.GaussianBlur(A, (0, 0), 6); sB = cv2.GaussianBlur(B, (0, 0), 6)
Wm = np.eye(2, 3, dtype=np.float32)
cc, Wm = cv2.findTransformECC(sA, sB, Wm, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 400, 1e-7), None, 5)
pm = morning.astype(np.float32); pm[..., :3] *= pm[..., 3:4] / 255
al = cv2.warpAffine(pm, Wm, (night.shape[1], night.shape[0]), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=0)
al[..., :3] = np.where(al[..., 3:4] > 0, al[..., :3] * 255 / np.maximum(al[..., 3:4], 1e-3), 0)
morning = al.clip(0, 255).astype(np.uint8)
print('align cc', round(float(cc), 4), 'scale', round(float(np.hypot(Wm[0, 0], Wm[1, 0])), 4), 'shift', Wm[:, 2].round(1))
# common crop
ys, xs = np.nonzero((night[..., 3] > 8) | (morning[..., 3] > 8))
x0, y0, x1, y1 = xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5
for name, img in (('onsen_night', night), ('onsen_day', morning)):
    Image.fromarray(img[y0:y1, x0:x1], 'RGBA').save(f'{out}/{name}.webp', quality=92, alpha_quality=100, method=6)
print('crop', (x0, y0, x1, y1), 'size', (x1 - x0, y1 - y0))
