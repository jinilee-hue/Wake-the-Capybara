"""B logo: brighten the little capybara (it read darker / duller than the in-game one) and give it a soft light from the top-left.
Only the capybara's fur region changes; dark outlines, eyes, towel and the yuzu on its head keep their colours.
python tools/brighten_logo_capy.py   (reads _archive/logo-b-orig/logo.webp → assets/img/b/logo.webp)"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

a = np.asarray(Image.open('_archive/logo-b-orig/logo.webp').convert('RGBA')).astype(np.float64)
rgb, al = a[..., :3] / 255, a[..., 3]
H, W = al.shape
mx, mn = rgb.max(2), rgb.min(2)
l = (mx + mn) / 2
d = mx - mn
s = np.where(d == 0, 0, d / np.maximum(1 - np.abs(2 * l - 1), 1e-6))
R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
box = np.zeros((H, W), bool); box[135:280, 515:680] = True
fur = box & (al > 240) & (R > G) & (G > B) & (mx > .35) & (mx < .92) & (s > .18) & (s < .62)
lab, n = ndi.label(fur); sz = ndi.sum(fur, lab, range(1, n + 1))
body = lab == (np.argmax(sz) + 1)                                    # the capybara (not the letters behind it)
body = ndi.binary_fill_holes(ndi.binary_closing(body, iterations=4))  # + eyes, nose, blush, mouth inside
towel = (mn > .82) & (s < .25)
yuzu = (R > .85) & (G > .55) & (B < .35)
region = body & ~ndi.binary_dilation(towel | yuzu, iterations=2) & (al > 200)
w = ndi.gaussian_filter(region.astype(float), 1.2)
# multiply toward the in-game capybara's fur (keeps contrast: dark lines stay dark), warm it a little, plus a soft top-left light
ys, xs = np.nonzero(region); cx, cy = xs.mean(), ys.mean()
yy, xx = np.mgrid[0:H, 0:W]
light = np.clip(1 - np.hypot((xx - (cx - 40)) / 120, (yy - (cy - 50)) / 110), 0, 1) ** 1.5
fm = rgb[region & fur].mean(0); target = np.array([217, 158, 122]) / 255
gain = (target / fm) * np.array([1.02, 1.0, .97])                    # a touch warmer than a straight match
new = rgb * gain * (1 + .10 * light[..., None])
# saturation boost around each pixel's own grey (keeps hue), then back into range
grey = new.mean(2, keepdims=True); new = grey + (new - grey) * 1.18
new = np.clip(new, 0, 1)
soft_hi = 1 - .55 * np.clip((l - .62) / .2, 0, 1)                    # already-light muzzle/chin: lift less (no glare)
ww = (w * soft_hi)[..., None]
out = rgb * (1 - ww) + new * ww
res = np.dstack([out * 255, al]).clip(0, 255).astype(np.uint8)
Image.fromarray(res, 'RGBA').save('assets/img/b/logo.webp', quality=92, alpha_quality=100, method=6)
f2 = region & (al > 240)
print('changed px', int(region.sum()), 'fur mean before', (rgb[f2].mean(0) * 255).round(), 'after', (out[f2].mean(0) * 255).round())
