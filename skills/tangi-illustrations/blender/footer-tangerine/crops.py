import json, sys
import numpy as np
from PIL import Image
src, tag = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA"); a = np.asarray(im).astype(int); al = a[..., 3]; r, g, b = a[..., 0], a[..., 1], a[..., 2]
orange = (al > 128) & (r - g > 40) & (r > 180)
art = al > 40
rows = np.where(orange.sum(1) > 40)[0]; top_orange = rows[0]
top_art = np.where(art.any(1))[0][0]
twig = (al > 200) & (np.abs(r - g) < 30) & (g - b > 25) & ~orange
ty, tx = np.where(twig[: top_orange + 250])
base = ty.max(); sx = np.median(tx[ty > base - 40])
print("orange top", top_orange, "art top", top_art, "stem", sx, base)
def row_for(frac):
    for y in range(top_orange + 5, al.shape[0]):
        xs = np.where(orange[y])[0]
        if len(xs) < 40: continue
        L, R = xs.min(), xs.max()
        if (sx - L) / (R - L) >= frac: return y, L, R
    raise SystemExit("no row")
def crop(name, frac, css_w, extra_bottom=0):
    y1, L, R = row_for(frac)
    s = css_w / (R - L)
    leaf_l = np.where(art[:, :L].any(0))[0]
    x0 = min(L, leaf_l.min() - 8 if len(leaf_l) else L)
    y0 = max(0, top_art - 12)
    yb = min(al.shape[0], y1 + extra_bottom)
    x1 = R if not extra_bottom else R
    c = im.crop((x0, y0, x1, yb)).resize((round((x1 - x0) * s * 2), round((yb - y0) * s * 2)), Image.LANCZOS)
    c.save(f"{tag}-{name}.webp", lossless=True)
    return dict(src=f"{tag}-{name}.webp", w=(x1 - x0) * s, h=(yb - y0) * s, left=(x0 - L) * s,
                dome=(top_orange - y0) * s, fold=(y1 - y0) * s, scale=s)
geo = {"A": crop("A", .28, 1200), "B": crop("B", .317, 1440, extra_bottom=900)}
json.dump(geo, open(f"geo-{tag}.json", "w"), indent=1); print(json.dumps(geo, indent=1))
