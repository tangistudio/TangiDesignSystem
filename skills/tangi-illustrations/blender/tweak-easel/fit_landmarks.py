import numpy as np, json, math
from scipy.optimize import least_squares
# target landmarks in easel-b.webp pixels (1008x1528)
T = {
 "B_TL": (235,130), "B_TR": (928,228), "B_BR": (800,1133),
 "FTL": (7,1037), "FBL": (13,1147), "FTR": (800,1122), "FBR": (800,1270), "RTB": (893,1113), "RBB": (890,1230),
 "LF_foot": (123,1427), "LF_top": (177,1170), "RF_foot": (760,1517), "RF_top": (720,1257), "RR_foot": (950,1330),
 "P_end": (47,997), "P_tip": (753,1112), "KNOB": (580,62), "BAR_BL": (437,205), "BAR_BR": (708,245),
 "N_TL": (183,160), "N_TR": (345,205), "N_BR": (290,390), "N_BL": (118,345),
}
LINES = [("B_TL", "B_BL", (143,700)), ("B_TL", "B_BL", (108,960)), ("B_TR","B_BR",(866,700))]
P0 = dict(a=12, e=12, d=12, roll=0, F=3000, cx=500, cy=760,
          BH=2.1, LEAN=17, py=.07, L=2.05, D=.46, H=.29, Z=.95, tx=0,
          lfx=-.86, lfy=-.14, rfx=.8, rfy=-.14, ltx=-.58, rtx=.58, rrx=.95, rry=1.1,
          pe=-.86, pt=.6, pz=.05, kz=.3, bar=.1, nu=.07, nv=.12, nrot=-11, ns=.5, bw=.37)
KEYS = list(P0)
BW = 1.7
def rotz(p, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); return np.array([c*p[0]-s*p[1], s*p[0]+c*p[1], p[2]])
def model(p):
    L = math.radians(p["LEAN"]); top = p["Z"] + p["H"]/2
    piv = np.array([0, p["py"], top])
    bp = lambda u, v: piv + np.array([(u-.5)*BW, (1-v)*p["BH"]*math.sin(L), (1-v)*p["BH"]*math.cos(L)])
    X = {}
    X["B_TL"], X["B_TR"], X["B_BR"], X["B_BL"] = bp(0,0), bp(1,0), bp(1,1), bp(0,1)
    x0, x1, yf, yb, zt, zb = p["tx"]-p["L"]/2, p["tx"]+p["L"]/2, -p["D"]/2, p["D"]/2, top, p["Z"]-p["H"]/2
    X["FTL"], X["FBL"], X["FTR"], X["FBR"] = [np.array(v) for v in ((x0,yf,zt),(x0,yf,zb),(x1,yf,zt),(x1,yf,zb))]
    X["RTB"], X["RBB"] = np.array((x1,yb,zt)), np.array((x1,yb,zb))
    X["LF_foot"], X["RF_foot"], X["RR_foot"] = np.array((p["lfx"],p["lfy"],0)), np.array((p["rfx"],p["rfy"],0)), np.array((p["rrx"],p["rry"],0))
    X["LF_top"], X["RF_top"] = np.array((p["ltx"],0,zb)), np.array((p["rtx"],0,zb))
    r = .085
    X["P_end"], X["P_tip"] = np.array((p["pe"],-.1,zt+r)), np.array((p["pt"],-.1+p["pz"],zt+r))
    X["KNOB"] = bp(.5, 0) + np.array([0, -.03, p["kz"]])
    X["BAR_BL"], X["BAR_BR"] = bp(.5-p["bw"]/BW, p["bar"]) + np.array([0,-.12,0]), bp(.5+p["bw"]/BW, p["bar"]) + np.array([0,-.12,0])
    rot = math.radians(p["nrot"]); s = p["ns"]
    def nc(du, dv):  # note corner, in board units
        u = p["nu"] + (du*math.cos(rot) - dv*math.sin(rot))*s/BW
        v = p["nv"] + (du*math.sin(rot) + dv*math.cos(rot))*s/p["BH"]
        return bp(u, v) + np.array([0, -.01, 0])
    X["N_TL"], X["N_TR"], X["N_BR"], X["N_BL"] = nc(-.5,-.5), nc(.5,-.5), nc(.5,.5), nc(-.5,.5)
    for k in X: X[k] = rotz(X[k], 0)
    return X
def cam(p):
    a, e = math.radians(p["a"]), math.radians(p["e"])
    Tg = np.array([0, 0, 1.3])
    C = Tg + p["d"]*np.array([math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)])
    f = (Tg-C)/np.linalg.norm(Tg-C); r = np.cross(f, [0,0,1]); r /= np.linalg.norm(r); u = np.cross(r, f)
    ph = math.radians(p["roll"]); r2 = r*math.cos(ph)+u*math.sin(ph); u2 = -r*math.sin(ph)+u*math.cos(ph)
    return C, f, r2, u2
def proj(p, X):
    C, f, r, u = cam(p); d = X - C; z = d@f
    return np.array([p["F"]*(d@r)/z + p["cx"], -p["F"]*(d@u)/z + p["cy"]])
W = {"B_TL":3,"B_TR":3,"B_BR":3,"KNOB":2,"P_end":1.5,"P_tip":1.5}
def resid(v, fixed=None):
    p = dict(zip(KEYS, v)); X = model(p); out = []
    for k, t in T.items(): out += list((proj(p, X[k]) - np.array(t)) * W.get(k, 1))
    for a, b, q in LINES:
        A, B = proj(p, X[a]), proj(p, X[b]); dvec = (B-A)/np.linalg.norm(B-A); n = np.array([-dvec[1], dvec[0]])
        out.append(2*((np.array(q)-A)@n))
    # weak priors to keep the shape sane
    pri = dict(L=2.05, D=.46, H=.29, BH=2.1, LEAN=17, F=3000, d=12)
    for k, v0 in pri.items(): out.append(.5*(p[k]-v0)/abs(v0)*50)
    return np.array(out)
B = dict(a=(-45,45), e=(0,45), d=(4,60), roll=(-20,20), F=(500,30000), cx=(-3000,4000), cy=(-3000,4000),
 BH=(1.5,2.6), LEAN=(3,30), py=(-.3,.3), L=(1.5,2.6), D=(.25,.8), H=(.18,.45), Z=(.6,1.4), tx=(-.4,.4),
 lfx=(-1.6,0), lfy=(-.8,.5), rfx=(0,1.6), rfy=(-.8,.5), ltx=(-1,0), rtx=(0,1), rrx=(-.5,1.6), rry=(.3,1.8),
 pe=(-1.3,0), pt=(0,1.3), pz=(-.3,.3), kz=(.1,.5), bar=(-.1,.2), nu=(-.2,.3), nv=(0,.3), nrot=(-30,30), ns=(.3,.7), bw=(.2,.5))
LO = np.array([B[k][0] for k in KEYS]); HI = np.array([B[k][1] for k in KEYS])
if __name__ == "__main__":
    v0 = np.array([P0[k] for k in KEYS], float)
    best = None
    for a in (-20, -10, 0, 10, 20):
        for e in (5, 15, 25):
            v = np.clip(v0.copy(), LO+1e-6, HI-1e-6); v[KEYS.index("a")] = a; v[KEYS.index("e")] = e
            r = least_squares(resid, v, bounds=(LO, HI), max_nfev=4000)
            if best is None or r.cost < best.cost: best = r
    p = dict(zip(KEYS, best.x)); X = model(p)
    for k, t in T.items():
        q = proj(p, X[k]); print(f"{k:8s} target {t} got ({q[0]:.0f},{q[1]:.0f}) err {np.hypot(*(q-t)):.1f}")
    print({k: round(v, 3) for k, v in p.items()})
    json.dump(p, open("efit.json", "w"), indent=1)
