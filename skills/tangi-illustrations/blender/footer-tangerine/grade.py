"""The approved rind-only grade from soft-a/finish_sunny.py, applied in memory; leaf and stem stay untouched."""
import sys
import numpy as np
from PIL import Image
PALETTE = ((0,(0,0,0)),(64,(127,48,4)),(100,(199,80,9)),(129,(233,118,29)),(151,(251,164,63)),(178,(255,201,111)),(215,(255,235,190)),(255,(255,255,255)))
def smoothstep(x):
    x = np.clip(x, 0, 1); return x*x*(3-2*x)
def grade(path):
    a = np.asarray(Image.open(path)).astype(np.float32)
    if a.max() > 255: a /= 257
    rgb, alpha = a[..., :3], a[..., 3:]
    pts = np.array([x for x, _ in PALETTE]); cols = np.array([y for _, y in PALETTE], dtype=np.float32)
    nominal_cols = ((0,137,190,214,224,240,250,255), pts, (0,20,42,77,105,142,194,255))
    g = rgb[..., 1]
    table = np.stack([np.interp(g, pts, cols[:, i]) for i in range(3)], -1)
    nominal = np.stack([np.interp(g, pts, c) for c in nominal_cols], -1)
    r, gg, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    key = smoothstep((r-gg-16)/38)*smoothstep((gg-b-14)/27)
    desired = table + .38*np.clip(rgb-nominal, -18, 18)
    out = np.clip(rgb + key[..., None]*(desired-rgb), 0, 255)
    return Image.fromarray(np.concatenate([out, alpha], -1).round().astype(np.uint8), "RGBA")
if __name__ == "__main__":
    grade(sys.argv[1]).save(sys.argv[2])
