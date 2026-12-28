# the clip's outline from the picture, mapped onto the board plane (board units: x across from the left edge, y up from the bottom)
import json, numpy as np
from PIL import Image
from scipy import ndimage
from skimage import measure
from shapely.geometry import Polygon
F = json.load(open("/Users/sepidehsabour/Tangi Design System/skills/tangi-illustrations/blender/tweak-easel/fit.json"))
BW, BH = 1.7, F["BH"]
pts = json.load(open("board_uv.json"))
src = np.array([[X, Y] for _, _, X, Y in pts]); dst = np.array([[u * BW, v * BH] for u, v, _, _ in pts])
A = []
for (x, y), (X, Y) in zip(src, dst):
    A += [[x, y, 1, 0, 0, 0, -X * x, -X * y, -X], [0, 0, 0, x, y, 1, -Y * x, -Y * y, -Y]]
Hm = np.linalg.svd(np.array(A))[2][-1].reshape(3, 3)
from shapely.geometry import Point, box as sbox
from shapely import affinity
from shapely.ops import unary_union
# measured on the picture (px): knob, neck, front face of the bar
knob = Point(585, 66).buffer(60, 96)
neck = sbox(518, 30, 662, 150).buffer(-34, join_style=1).buffer(34, 48)
bar = Polygon([(444, 127), (729, 149), (726, 254), (449, 221)]).buffer(-20, join_style=2).buffer(20, 32)
def tob(g):
    c = np.array(g.exterior.coords); P = np.c_[c, np.ones(len(c))] @ Hm.T; return Polygon(P[:, :2] / P[:, 2:]).buffer(0)
poly = tob(unary_union([knob, neck, bar]).buffer(16, 48).buffer(-16, 48))
neckb = tob(unary_union([knob, neck, Polygon([(492, 165), (690, 175), (662, 105), (518, 105)])]).buffer(22, 48).buffer(-22, 48))
barb = tob(bar)
print("bounds", [round(v, 3) for v in poly.bounds], "area", round(poly.area, 4))
def m(x, y):
    q = Hm @ [x, y, 1]; return q[:2] / q[2]
kc, ke = m(580, 62), m(638, 62)
json.dump({"outline": list(poly.exterior.coords), "neck": list(neckb.exterior.coords), "bar": list(barb.exterior.coords), "knob": list(kc), "knob_r": float(np.linalg.norm(ke - kc))}, open("clip_outline.json", "w"))
print("knob", kc, np.linalg.norm(ke - kc))
