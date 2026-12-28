import json, math, numpy as np
from scipy.optimize import least_squares
C = json.load(open("box_corners.json"))
T = {"top_back": (443, 198), "top_left": (155, 305), "top_front": (520, 412), "top_right": (790, 282),
     "bot_front": (525, 862), "bot_left": (152, 768), "bot_right": (786, 733)}
f = np.array(C["bot_front"]); l = np.array(C["bot_left"]); r = np.array(C["bot_right"])
ua = (l - f); ua[2] = 0; ua /= np.linalg.norm(ua)      # along the left face
ub = (r - f); ub[2] = 0; ub /= np.linalg.norm(ub)      # along the right face
ctr = np.array([0, 0, 0.])
def xf(p, kb, kz, ka=1.0):
    d = np.array(p) - ctr
    a, b = d @ ua, d @ ub   # oblique coords (faces near-perpendicular)
    M = np.c_[ua[:2], ub[:2]]; ab = np.linalg.solve(M, d[:2])
    q = M @ (ab * [ka, kb]); return np.array([q[0], q[1], d[2] * kz])
def proj(v, P):
    az, e, roll, s, kb, kz, cx, cy = P
    p = xf(v, kb, kz)
    c, sn = math.cos(math.radians(az)), math.sin(math.radians(az)); p = np.array([c*p[0]-sn*p[1], sn*p[0]+c*p[1], p[2]])
    E = math.radians(e)
    x = p[0]; y = p[2] * math.cos(E) + p[1] * math.sin(E)     # camera at -Y looking +Y, pitched down by e
    R = math.radians(roll); x, y = x*math.cos(R) - y*math.sin(R), x*math.sin(R) + y*math.cos(R)
    return np.array([cx + s * x, cy - s * y])
def res(P):
    P = list(P[:4]) + [1.0, 1.0] + list(P[4:])
    return np.concatenate([proj(C[k], P) - np.array(t) for k, t in T.items()])
best = None
for az in range(-60, 61, 15):
    for e in (15, 30, 45):
        r_ = least_squares(res, [az, e, 0, 250, 480, 500], bounds=([-90, 0, -15, 50, 0, 0], [90, 80, 15, 800, 1000, 1000]))
        if best is None or r_.cost < best.cost: best = r_
P = np.array(list(best.x[:4]) + [1.0, 1.0] + list(best.x[4:]))
for k, t in T.items(): q = proj(C[k], P); print(k, t, np.round(q), round(float(np.hypot(*(q - t))), 1))
print("PARAMS", dict(zip("az e roll s kb kz cx cy".split(), np.round(P, 3))))
json.dump(dict(zip("az e roll s kb kz cx cy".split(), P.tolist()), ua=ua.tolist(), ub=ub.tolist()), open("bfit.json", "w"))
