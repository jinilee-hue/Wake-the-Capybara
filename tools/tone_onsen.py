"""B: blend the cut onsen into the night / morning paintings.
- removes the light crayon specks left on the outer outline
- tones the rocks / soil / lantern body toward the painting's ambient (night: cooler + darker; morning: a touch warmer)
  water, floating yuzus and the lit lantern window keep their own colours
python tools/tone_onsen.py   (reads _archive/onsen-raw/, writes assets/img/b/onsen_*.webp)"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

TONE = {   # gain, per-channel tint (applied to rock pixels only, soft mask)
    'night': (0.80, np.array([0.90, 0.95, 1.15])),
    'day': (1.04, np.array([1.02, 1.01, 0.97])),
}
for v, (gain, tint) in TONE.items():
    a = np.asarray(Image.open(f'_archive/onsen-raw/onsen_{v}.webp')).astype(np.float64)
    rgb, al = a[..., :3], a[..., 3]
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mn = rgb.min(2); sat = rgb.max(2) - mn
    # 1) light specks on the outer outline → transparent
    outer = ndi.binary_dilation(al < 12, iterations=3) & (al > 0)
    speck = outer & (mn > 185) & (sat < 55)
    al = np.where(ndi.binary_dilation(speck, iterations=1) & outer, 0, al)
    # 2) rock mask (not water, not yuzu / leaves, not the glowing window)
    water = (B > R + 10) & (G > R + 4)
    # the whole pool interior counts as water (white ripples / steam glow inside it are not rock)
    wl, wn = ndi.label(ndi.binary_opening(water, iterations=2)); ws = ndi.sum(water, wl, range(1, wn + 1))
    pool = wl == (np.argmax(ws) + 1)
    pool = ndi.binary_fill_holes(ndi.binary_closing(pool, iterations=25))
    water = water | ndi.binary_dilation(pool, iterations=3)
    fruit = ((R > 170) & (G > 90) & (B < 110)) | ((G > R + 20) & (G > B + 20))
    glow = (R > 225) & (G > 180) & (mn > 120) & (np.arange(rgb.shape[0])[:, None] < rgb.shape[0] * .3)
    rock = ~(water | fruit | glow)
    m = ndi.gaussian_filter(rock.astype(float), 2.5)[..., None]
    toned = np.clip(rgb * gain * tint, 0, 255)
    rgb = rgb * (1 - m) + toned * m
    out = np.dstack([rgb, al]).clip(0, 255).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(f'assets/img/b/onsen_{v}.webp', quality=92, alpha_quality=100, method=6)
    print(v, 'specks removed', int(speck.sum()), 'rock share', round(float(rock[al > 0].mean()), 3))
