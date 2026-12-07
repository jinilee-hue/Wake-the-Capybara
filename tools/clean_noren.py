"""B noren: clean the edge (light fringe → the drawing's own dark outline), smooth the silhouette, soft 1 px edge, saved at 2x.
python tools/clean_noren.py   (reads _archive/noren-orig/noren.webp → assets/img/b/noren.webp)"""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

K = 4
src = Image.open('_archive/noren-orig/noren.webp').convert('RGBA')
up = src.resize((src.width * K, src.height * K), Image.LANCZOS)
a = np.asarray(up).astype(np.float64)
rgb, al = a[..., :3], a[..., 3]
solid = al > 40
lab, n = ndi.label(solid); sz = ndi.sum(solid, lab, range(1, n + 1))
solid = np.isin(lab, [i + 1 for i in range(n) if sz[i] > sz.max() * .01])
m = ndi.gaussian_filter((solid & (al > 110)).astype(float), 2.2) > .5          # smooth silhouette
luma = rgb @ np.array([.299, .587, .114])
ink = np.median(rgb[(al > 200) & (luma < 85)], 0)                               # the drawing's dark purple outline
inside = ndi.distance_transform_edt(m)
ring = m & (inside <= 5)                                                         # ~1.2 px at the 2x output
light = ring & (luma > 120)
rgb = np.where(light[..., None], ink, rgb)                                       # broken / light edge → outline colour
_, ni = ndi.distance_transform_edt(~(al > 200), return_indices=True)
fill = m & (al <= 200)
rgb = np.where(fill[..., None], rgb[ni[0], ni[1]], rgb)
al = ndi.gaussian_filter(m.astype(float), 1.6) * 255
out = Image.fromarray(np.dstack([rgb, al]).clip(0, 255).astype(np.uint8), 'RGBA')
out = out.resize((src.width * 2, src.height * 2), Image.LANCZOS)
out.save('assets/img/b/noren.webp', quality=94, alpha_quality=100, method=6)
print('ink', ink.round(), 'light edge repainted', int(light.sum()), 'out', out.size)
