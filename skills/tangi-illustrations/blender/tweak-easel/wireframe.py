"""Pencil wireframe of a website, drawn as an alpha texture for the easel paper (board coords 0..1 from top-left)."""
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H = 2048, 2530           # board aspect 1.7 : 2.1
S = 4                       # supersample
random.seed(7)
im = Image.new("L", (W * S, H * S), 0)
d = ImageDraw.Draw(im)
LW = 9 * S

def P(x, y): return (x * W * S, y * H * S)

def line(a, b, w=LW, wob=.0015):
    n = 24
    pts = []
    ph = random.random() * 6
    for i in range(n + 1):
        t = i / n
        x = a[0] + (b[0] - a[0]) * t; y = a[1] + (b[1] - a[1]) * t
        # a calm hand: a very gentle bow, no jitter
        bow = math.sin(math.pi * t) * wob * math.sin(ph)
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1
        pts.append(P(x - dy / L * bow, y + dx / L * bow))
    d.line(pts, fill=255, width=w, joint="curve")
    for p in (pts[0], pts[-1]):
        d.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=255)

def rect(x0, y0, x1, y1, cross=False):
    line((x0, y0), (x1, y0)); line((x1, y0), (x1, y1)); line((x1, y1), (x0, y1)); line((x0, y1), (x0, y0))
    if cross:
        line((x0, y0), (x1, y1), wob=.004); line((x1, y0), (x0, y1), wob=.004)

def rrect(x0, y0, x1, y1, r):
    d.rounded_rectangle([*P(x0, y0), *P(x1, y1)], radius=r * W * S, outline=255, width=LW)

# browser frame and bar
rrect(.075, .15, .925, .885, .012)
line((.075, .235), (.925, .235))
rrect(.14, .172, .64, .212, .02)
for cx in (.735, .79, .845):
    r = .017
    d.ellipse([*P(cx - r, .192 - r * W / H), *P(cx + r, .192 + r * W / H)], outline=255, width=LW)
# text lines left
for y, x1 in ((.31, .43), (.355, .42), (.40, .43), (.445, .40)):
    line((.14, y), (x1, y))
# hero image
rect(.5, .29, .86, .495, True)
# three cards
for x0 in (.13, .395, .66):
    rect(x0, .55, x0 + .21, .69, True)
    line((x0, .735), (x0 + .2, .735)); line((x0, .77), (x0 + .17, .77))
im = im.resize((W, H), Image.LANCZOS)
a = np.array(im).astype(np.float32) / 255
# graphite: a little tooth in the stroke, like pencil on paper
rng = np.random.default_rng(3)
tooth = np.array(Image.fromarray((rng.random((H // 2, W // 2)) * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)).astype(np.float32) / 255
a = a * (.78 + .22 * tooth)
rgba = np.zeros((H, W, 4), np.uint8)
rgba[..., 0], rgba[..., 1], rgba[..., 2] = 0x5a, 0x50, 0x4a
rgba[..., 3] = (a * 255).astype(np.uint8)
Image.fromarray(rgba).save(sys.argv[1])
print("ok", W, H)
