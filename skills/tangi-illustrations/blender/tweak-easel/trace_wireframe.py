import json, numpy as np
from PIL import Image
from scipy import ndimage
BW, BH = 1.7, json.load(open("/Users/sepidehsabour/Tangi Design System/skills/tangi-illustrations/blender/tweak-easel/fit.json"))["BH"]
pts = json.load(open("board_uv.json"))
TW = 2048; TH = round(TW * BH / BW)
src = np.array([[u * TW, (1 - v) * TH] for u, v, _, _ in pts]); dst = np.array([[x, y] for _, _, x, y in pts])
A = []
for (x, y), (X, Y) in zip(src, dst):
    A += [[x, y, 1, 0, 0, 0, -X * x, -X * y, -X], [0, 0, 0, x, y, 1, -Y * x, -Y * y, -Y]]
Hm = np.linalg.svd(np.array(A))[2][-1].reshape(3, 3)
ref = np.array(Image.open("/Users/sepidehsabour/Tangi Studio/public/tangi-tweak/hero/easel-b.webp").convert("RGBA")).astype(np.float32) / 255
yy, xx = np.mgrid[0:TH, 0:TW]
P = Hm @ np.stack([xx.ravel(), yy.ravel(), np.ones(xx.size)])
X, Y = (P[0] / P[2]).reshape(TH, TW), (P[1] / P[2]).reshape(TH, TW)
rect = np.stack([ndimage.map_coordinates(ref[..., c], [Y, X], order=1, cval=0) for c in range(4)], -1)
Image.fromarray((rect * 255).astype(np.uint8)).save("board-rect.png")
rgb = rect[..., :3]; lum = rgb @ [.299, .587, .114]
sat = (rgb.max(-1) - rgb.min(-1)) / (rgb.max(-1) + 1e-4)
small = ndimage.percentile_filter(lum[::4, ::4], 90, size=17)
paper = ndimage.zoom(ndimage.gaussian_filter(small, 3), (TH / small.shape[0], TW / small.shape[1]), order=1)[:TH, :TW]
dark = np.clip((paper - lum) / .45, 0, 1)
colour = ndimage.binary_opening(sat >= .32, iterations=4)        # the note, clip and pencil, not chroma specks
ok = ~ndimage.binary_dilation(colour, iterations=6) & ndimage.binary_erosion(rect[..., 3] > .9, iterations=6)
m = int(TW * .02); ok[:m] = ok[-m:] = False; ok[:, :m] = ok[:, -m:] = False
alpha = np.where(ok, dark, 0)
alpha = np.clip((alpha - .06) / .6, 0, 1)
alpha[int(TH * .9):] = 0
lab, n = ndimage.label(alpha > .25)
sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
alpha[np.isin(lab, np.where(sizes < 400)[0] + 1)] = 0          # specks of paper grain and shading, not lines
alpha = ndimage.grey_closing(alpha, size=(5, 5))
alpha = ndimage.gaussian_filter(alpha, 1.2)
alpha = np.clip((alpha - .16) / .45, 0, 1)
alpha = alpha * alpha * (3 - 2 * alpha)
rng = np.random.default_rng(3)
grain = ndimage.gaussian_filter(rng.random((TH, TW)), .8); grain = (grain - grain.mean()) / grain.std()
alpha = np.clip(alpha * (.9 + .08 * grain), 0, 1)   # graphite tooth, like a pencil on card
out = np.zeros((TH, TW, 4), np.uint8); out[..., :3] = (96, 88, 82); out[..., 3] = (alpha * 255).astype(np.uint8)
Image.fromarray(out).save("wireframe-traced.png")
prev = Image.new("RGBA", (TW, TH), (248, 232, 200, 255)); prev.alpha_composite(Image.fromarray(out)); prev.resize((TW // 3, TH // 3)).save("wire-prev.png")
print(TW, TH)
