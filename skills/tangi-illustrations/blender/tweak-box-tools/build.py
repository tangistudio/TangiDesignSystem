"""Tangi Tweak hero box: the approved open source box (round 4), mirrored so the
heart face sits on the right, stickers re-read the right way, heart turned a
little to the left, and the tangerine swapped for lilac and satin gold tools.
blender -b round-4/tangi-open-source-box-v4.blend --python build.py -- OUT.blend [heart_deg]
"""
import ast, math, sys, os, site, json
sys.path.append(os.path.expanduser("~/.local/lib/python3.13/site-packages"))
from pathlib import Path
import bpy, bmesh
from mathutils import Vector, Matrix, Quaternion
from shapely.geometry import Polygon, Point, LineString, box as sbox
from shapely import affinity
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
RECIPE = HERE.parent / "soft-a/sunny.py"
ARGS = sys.argv[sys.argv.index("--") + 1:]
OUT = ARGS[0]
HEART = float(ARGS[1]) if len(ARGS) > 1 else -2.0   # reads like the v1 heart through the matched camera
tree = ast.parse(RECIPE.read_text())
tree.body = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.ClassDef, ast.FunctionDef))]
R = {"__file__": str(RECIPE)}
exec(compile(tree, str(RECIPE), "exec"), R)
Material, rgb = R["Material"], R["rgb"]
Z = Vector((0, 0, 1))

# ---------- 1. clear the tangerine ----------
for o in list(bpy.data.objects):
    n = o.name
    if n.startswith(("Tangerine A", "Short olive stem", "Tiny calyx", "Thin curved petiole", "Rounded sage leaf")):
        bpy.data.objects.remove(o, do_unlink=True)

# ---------- 2. mirror the box (stickers keep reading correctly) ----------
M = Matrix.Scale(-1, 4, (1, 0, 0))
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    W = o.matrix_world
    o.data.transform(W.inverted() @ M @ W)   # mirror across world X, in the object's own space
    o.data.flip_normals()
    o.data.update()
    if o.name.startswith("Supplied vinyl") and "tangerine" not in o.name:   # the tangerine art is symmetric, so it stays mirrored with its die-cut (keeps the leaf inside its bump)
        for uv in o.data.uv_layers:
            for d in uv.data:
                d.uv.x = 1 - d.uv.x

# ---------- 3. turn the heart a little to the left, in its own face ----------
h = bpy.data.objects["Supplied vinyl | oss-heart"]
me = h.data
c = sum((v.co for v in me.vertices), Vector()) / len(me.vertices)
import numpy as np
P = np.array([v.co[:] for v in me.vertices]); P -= P.mean(0)
n = Vector(np.linalg.svd(P, full_matrices=False)[2][-1].tolist())
n.z = 0
n.normalize()
if n.dot(c - Vector((0, 0, c.z))) < 0:
    n = -n                       # outward, towards the camera side
rot = Matrix.Translation(c) @ Matrix.Rotation(math.radians(HEART), 4, n) @ Matrix.Translation(-c)
me.transform(rot)
me.transform(Matrix.Translation((0, 0, -.06)))   # clear of the front flap from the matched camera
me.update()
print("HEART centre", tuple(round(x, 3) for x in c), "normal", tuple(round(x, 3) for x in n))

# ---------- materials ----------
def gold(name, rough, metallic, palette, brush):
    """brush: coordinate scale; the small number is the axis the streaks run along."""
    m = Material(name, rough, .5)
    m.prop("Metallic", metallic)
    m.prop("Coat Weight", .12); m.prop("Coat Roughness", .38)
    s = m.nodes.new("ShaderNodeVectorMath"); s.operation = "MULTIPLY"
    m.val(s.inputs[0], m.xyz); s.inputs[1].default_value = brush
    hair = m.noise(2.2, 3.2, .62, s.outputs["Vector"])
    s2 = m.nodes.new("ShaderNodeVectorMath"); s2.operation = "MULTIPLY"
    m.val(s2.inputs[0], m.xyz); s2.inputs[1].default_value = tuple(v * 3.1 for v in brush)
    hair2 = m.noise(1, 2, .6, s2.outputs["Vector"])
    var = m.weighted([(hair, .4), (hair2, .25), (m.noise(9, 2.4), .35)])
    m.prop("Base Color", m.ramp(var, [(.25, palette[0]), (.52, palette[1]), (.8, palette[2])]))
    m.prop("Roughness", m.op("ADD", rough - .05, m.op("MULTIPLY", m.weighted([(hair, .6), (hair2, .4)]), .1)))
    m.relief([(hair, .22, .0009), (hair2, .2, .0005)])
    return m.mat

GP = ("c38d4a", "dfae6c", "f0cc92")
GOLD = gold("Brushed satin gold | along Z", .36, .86, GP, (380, 380, 5))
GOLD_Y = gold("Brushed satin gold | along Y", .34, .6, ("d6a865", "efca8e", "fbe2b6"), (380, 5, 380))
GOLD_X = gold("Brushed satin gold | along X", .38, .86, GP, (5, 380, 380))
TRIM = gold("Brushed gold hardware | along Z", .4, .86, ("b8823f", "d6a362", "eac288"), (380, 380, 5))
TRIM_X = gold("Brushed gold hardware | along X", .4, .86, ("b8823f", "d6a362", "eac288"), (5, 380, 380))

def clay(name, palette, rough=.62):
    m = Material(name, rough, .3)
    m.prop("Sheen Weight", .45); m.prop("Sheen Roughness", .45); m.prop("Sheen Tint", (*rgb("eadcf6"), 1))
    var = m.weighted([(m.noise(6, 2.4), .55), (m.noise(48, 2, .6), .3), (m.noise(260, 2, .6), .15)])
    m.prop("Base Color", m.ramp(var, [(.2, palette[0]), (.5, palette[1]), (.8, palette[2])]))
    vor = m.nodes.new("ShaderNodeTexVoronoi"); vor.feature = "SMOOTH_F1"; vor.inputs["Scale"].default_value = 210
    m.val(vor.inputs["Vector"], m.xyz)
    m.relief([(vor.outputs["Distance"], .32, .0022), (m.noise(520, 2, .6), .12, .0006)])
    return m.mat

LILAC = clay("Matte lilac clay | soft satin", ("a88ac8", "b89ad6", "c8b0e2"))
YELLOW = Material("Matte butter-yellow tape | printed ticks", .58, .3)
y = YELLOW
wave = y.nodes.new("ShaderNodeTexWave"); wave.wave_type = "BANDS"; wave.bands_direction = "X"
wave.wave_profile = "SAW"; wave.inputs["Scale"].default_value = 1.0
uvn = y.nodes.new("ShaderNodeTexCoord")
mapping = y.nodes.new("ShaderNodeMapping"); mapping.inputs["Scale"].default_value = (90, 1, 1)
y.links.new(uvn.outputs["UV"], mapping.inputs["Vector"])
sep = y.nodes.new("ShaderNodeSeparateXYZ"); y.links.new(mapping.outputs[0], sep.inputs[0])
frac = y.op("FRACT", sep.outputs["X"], 0)
tick = y.op("LESS_THAN", frac, .16)
long_ = y.op("LESS_THAN", y.op("FRACT", y.op("MULTIPLY", sep.outputs["X"], .2), 0), .03)
uvsep = y.nodes.new("ShaderNodeSeparateXYZ"); y.links.new(uvn.outputs["UV"], uvsep.inputs[0])
inrow = y.op("LESS_THAN", uvsep.outputs["Y"], y.op("ADD", .4, y.op("MULTIPLY", long_, .25)))
ink = y.op("MULTIPLY", tick, inrow)
mix = y.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
y.val(mix.inputs[0], ink); mix.inputs[6].default_value = (*rgb("f7c62f"), 1); mix.inputs[7].default_value = (*rgb("2b211a"), 1)
y.prop("Base Color", mix.outputs[2])
YELLOW = y.mat

# ---------- geometry helpers ----------
def link(obj):
    bpy.context.collection.objects.link(obj); return obj

def mesh(name, verts, faces, mat):
    d = bpy.data.meshes.new(name); d.from_pydata(verts, [], faces); d.update()
    o = link(bpy.data.objects.new(name, d)); d.materials.append(mat)
    for p in d.polygons: p.use_smooth = True
    return o

def lathe(name, profile, mat, sides=96, wobble=None):
    """profile: (r, h) along +Z. wobble(theta) multiplies the radius (flutes)."""
    vs, fs = [], []
    for r, hh in profile:
        for t in range(sides):
            a = t * math.tau / sides
            k = wobble(a) if (wobble and r > .01) else 1
            vs.append((r * k * math.cos(a), r * k * math.sin(a), hh))
    for i in range(len(profile) - 1):
        k = i * sides
        fs += [(k + j, k + (j + 1) % sides, k + (j + 1) % sides + sides, k + j + sides) for j in range(sides)]
    fs += [tuple(reversed(range(sides))), tuple((len(profile) - 1) * sides + j for j in range(sides))]
    return mesh(name, vs, fs, mat)

def rounded(r0, r1, n=10, end="both"):
    """helper: dome ends for a lathe profile between h0..h1 with radius r."""
    pass

def capsule(r, h0, h1, dome, n=12):
    lo = [(max(.0004, r * math.sin(math.pi / 2 * i / n)), h0 + dome * (1 - math.cos(math.pi / 2 * i / n))) for i in range(n + 1)]
    hi = [(rr, h1 - (zz - h0)) for rr, zz in reversed(lo)]
    return lo + hi

def place(obj, loc, direction, spin=0.0):
    obj.rotation_mode = "QUATERNION"
    q = Z.rotation_difference(Vector(direction).normalized())
    obj.rotation_quaternion = q @ Quaternion(Z, spin)
    obj.location = loc
    return obj

def parent(objs, name):
    e = link(bpy.data.objects.new(name, None))
    for o in objs: o.parent = e
    return e

def extrude2d(name, poly, depth, bevel, mat, res=5):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = depth / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = res
    rings = [poly.exterior] + list(poly.interiors)
    for ring in rings:
        pts = list(ring.coords)[:-1]
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
        for p, (x, yy) in zip(sp.points, pts): p.co = (x, yy, 0, 1)
        sp.use_cyclic_u = True
    o = link(bpy.data.objects.new(name, cu)); cu.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    for s in bpy.context.selected_objects: s.select_set(False)
    o.select_set(True); bpy.ops.object.convert(target="MESH"); o.select_set(False)
    for p in o.data.polygons: p.use_smooth = True
    w = o.modifiers.new("Weighted soft normals", "WEIGHTED_NORMAL"); w.keep_sharp = False
    return o

# ---------- the tools ----------
def screwdriver():
    """bottle-shaped soft-touch handle (rounded top bulb, a slight waist, a fuller body) with six
    recessed slot grooves that end in rounded tips, and a slim brushed shaft going straight in."""
    prof = [(.0004, -.52), (.15, -.5), (.178, -.42), (.178, .2), (.172, .3), (.15, .4), (.127, .47), (.133, .52),
            (.152, .575), (.15, .615), (.13, .642), (.08, .656), (.0004, .66)]
    hs = [p_[1] for p_ in prof]; rs = [p_[0] for p_ in prof]
    def f(h):   # smooth cosine interpolation between profile points
        for i in range(len(hs) - 1):
            if hs[i] <= h <= hs[i + 1]:
                t = (h - hs[i]) / (hs[i + 1] - hs[i]); t = (1 - math.cos(math.pi * t)) / 2
                return rs[i] + (rs[i + 1] - rs[i]) * t
        return rs[-1]
    H = [(-.52 + 1.165 * i / 140) for i in range(141)]
    N, sides = 8, 256
    def groove(a, h):
        lo, hi = -.6, .3
        if h > hi + .05: return 0
        ang = ((a * N / math.tau) % 1) - .5          # -.5..5 across one flute period
        w = .13                                        # slot half-width in period units
        across = max(0, 1 - (abs(ang) / w) ** 2)
        tip = 1 if h < hi - .07 else max(0, 1 - ((h - (hi - .07)) / .1) ** 2) ** .5
        return .03 * across ** .6 * tip
    vs, fs = [], []
    for h in H:
        r = float(f(h))
        for t in range(sides):
            a = t * math.tau / sides
            rr = max(.0004, r - (groove(a, h) if r > .05 else 0))
            vs.append((rr * math.cos(a), rr * math.sin(a), h))
    for i in range(len(H) - 1):
        k = i * sides
        fs += [(k + j, k + (j + 1) % sides, k + (j + 1) % sides + sides, k + j + sides) for j in range(sides)]
    fs += [tuple(reversed(range(sides))), tuple((len(H) - 1) * sides + j for j in range(sides))]
    handle = mesh("Screwdriver | lilac soft-touch handle", vs, fs, LILAC)
    sub = handle.modifiers.new("Smooth", "SUBSURF"); sub.levels = 1; sub.render_levels = 1
    shaft = lathe("Screwdriver | brushed gold shaft", [(.034, .5), (.034, 1.1), (.0004, 1.1)], GOLD, 64)
    tip = mesh("Screwdriver | flat tip", [(-.034, -.014, 1.08), (.034, -.014, 1.08), (.034, .014, 1.08), (-.034, .014, 1.08),
                                          (-.056, -.008, 1.25), (.056, -.008, 1.25), (.056, .008, 1.25), (-.056, .008, 1.25)],
               [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], GOLD)
    for p_ in tip.data.polygons: p_.use_smooth = False
    b = tip.modifiers.new("Soft", "BEVEL"); b.width = .004; b.segments = 3
    return parent([handle, shaft, tip], "Screwdriver")

def wrench():
    """A real adjustable wrench, like the approved picture: hooked fixed jaw, sliding jaw on a seam,
    knurled worm in a window, raised handle rim round a recessed panel, oval hang hole."""
    def stad(a, b, r): return LineString([a, b]).buffer(r, 48)
    def soft(g, r): return g.buffer(r, 32).buffer(-2 * r, 32).buffer(r, 32)
    def big(g): return g if g.geom_type == "Polygon" else max(g.geoms, key=lambda q: q.area)
    L, TILT = 1.0, -6
    # head like the picture: a straight bar across the handle, a tall fixed jaw in line with the
    # handle's edge, a shorter sliding jaw with a curved back, the worm flush in a window
    fixed_ = sbox(-.22, -.1, -.105, .44).buffer(-.05).buffer(.05, 24)
    bar_ = sbox(-.22, -.42, .37, .02).buffer(-.07).buffer(.07, 24)
    slide_ = sbox(.105, -.1, .4, .37).intersection(Point(-.08, -.08).buffer(.47, 128)).buffer(-.05).buffer(.05, 24)
    solid = unary_union([fixed_, bar_, slide_])
    slot = sbox(-.105, -.005, .105, 2).buffer(.022, 16)
    head = soft(solid, .03).difference(slot)
    win = sbox(-.12, -.38, .1, -.16).buffer(.02, 24)
    jawcut = Polygon([(.105, -.11), (2, -.11), (2, 2), (.105, 2)])
    jaw = head.intersection(jawcut)
    fixed = head.difference(jawcut.buffer(.007, join_style=2))
    HEAD = 1.1
    hx = lambda g: affinity.translate(affinity.rotate(affinity.scale(g, HEAD, HEAD, origin=(0, 0)), TILT, origin=(0, 0)), 0, L + .3 * HEAD)
    handle = Polygon([(-.085, 0), (.085, 0), (.105, L - .1), (.27, L + .2), (-.15, L + .2), (-.11, L - .1)]).buffer(.04, 48)
    body = unary_union([handle, hx(solid.difference(jawcut))]).buffer(.13, 48).buffer(-.13, 48)   # filleted shoulders
    body = soft(body, .04).difference(hx(slot))
    body = body.difference(hx(jawcut).buffer(.007, join_style=2)).difference(hx(win))
    hole = stad((0, .1), (0, .18), .042)
    body = big(soft(body.difference(hole), .01))
    jaw = big(soft(hx(jaw).buffer(-.03, 32).buffer(.03, 32), .012))
    rimout = Polygon([(-.085, 0), (.085, 0), (.105, L - .1), (-.105, L - .1)]).buffer(.04, 48)
    panel = Polygon([(-.05, .31), (.05, .31), (.064, L - .2), (-.064, L - .2)]).buffer(.02, 24)
    rim = big(soft(rimout.difference(panel).difference(hole.buffer(.026, 32)).intersection(body).buffer(-.004), .006))
    body_o = extrude2d("Adjustable wrench | satin gold body", body, .1, .03, GOLD_Y)
    rim_o = extrude2d("Adjustable wrench | raised handle rim", rim, .128, .02, GOLD_Y)
    jaw_o = extrude2d("Adjustable wrench | sliding jaw", jaw, .094, .028, GOLD_Y)
    c = hx(win).centroid
    worm = lathe("Adjustable wrench | knurled worm core", capsule(.035, -.1, .1, .012), TRIM, 64)
    for i in range(3):   # rolls sit flush inside the body's thickness, like the picture
        r = lathe(f"Adjustable wrench | worm ridge {i+1}", capsule(.074, -.03, .03, .026), TRIM, 64)
        r.parent = worm; r.location = (0, 0, -.062 + i * .062)
    a = math.radians(TILT)
    worm.rotation_mode = "QUATERNION"
    worm.rotation_quaternion = Z.rotation_difference(Vector((math.cos(a), math.sin(a), 0)))
    worm.location = (c.x, c.y, 0)
    return parent([body_o, rim_o, jaw_o, worm], "Adjustable wrench")

def tape_measure():
    """Like the approved picture: an upright rounded case (flat front and bottom, round back), a big dial
    with a raised ring on the side, a lock slider on the front, the yellow blade leaving the bottom front
    and a chunky hook with a rivet at its end. Profile in local XY (x forward = -), thickness along Z."""
    T = .27
    def corner_poly(x0, y0, x1, y1, r):     # r: (front-bottom, back-bottom, back-top, front-top)
        pts = []
        for (cx, cy, rr, a0) in ((x0 + r[0], y0 + r[0], r[0], 180), (x1 - r[1], y0 + r[1], r[1], 270),
                                 (x1 - r[2], y1 - r[2], r[2], 0), (x0 + r[3], y1 - r[3], r[3], 90)):
            for i in range(17):
                a = math.radians(a0 + 90 * i / 16); pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        return Polygon(pts)
    prof = corner_poly(-.3, 0, .32, .5, (.035, .07, .32, .2))
    body = extrude2d("Tape measure | satin gold case", prof, T, .05, GOLD_X)
    dc = (.1, .2)
    ring = lathe("Tape measure | dial ring", [(.0004, 0), (.185, 0), (.185, .004), (.18, .009), (.0004, .009)], GOLD_X, 160)
    ring.location = (*dc, T / 2 - .004)
    disk = lathe("Tape measure | dial face", capsule(.168, 0, .014, .005), GOLD_X, 160)
    disk.location = (*dc, T / 2 - .002)
    back_side = lathe("Tape measure | far dial", capsule(.18, 0, .012, .005), GOLD_X, 128)
    back_side.location = (*dc, -T / 2 + .004); back_side.rotation_euler = (math.pi, 0, 0)
    # the lock: a recessed frame on the upper front with a chunky ridged slider standing out of it
    lock = []
    seat = extrude2d("Tape measure | lock frame", sbox(-.11, -.1, .11, .1).buffer(.03, 24), .07, .022, GOLD_X)
    seat.rotation_euler = (0, math.pi / 2, 0); seat.location = (-.29, .32, 0); lock.append(seat)
    slider = extrude2d("Tape measure | lock slider", sbox(-.085, -.08, .085, .08).buffer(.022, 24), .13, .024, TRIM_X)
    slider.rotation_euler = (0, math.pi / 2, 0); slider.location = (-.35, .32, 0); lock.append(slider)
    for i in range(6):
        g = extrude2d(f"Tape measure | slider ridge {i+1}", sbox(-.095, -.006, .095, .006).buffer(.006, 8), .018, .006, TRIM_X)
        g.rotation_euler = (0, math.pi / 2, 0); g.location = (-.418, .25 + i * .028, 0); lock.append(g)
    lk = parent(lock, "Tape measure | lock")
    nose = extrude2d("Tape measure | blade mouth", sbox(-.05, .0, .04, .13).buffer(.025, 24), T - .06, .028, GOLD_X)
    nose.location = (-.3, .0, 0)
    Wd, segs, length = .3, 48, .38
    x0, y0_ = -.34, .055
    vs, fs = [], []
    for i in range(segs + 1):
        t = i / segs; x = x0 - t * length; yy = y0_ - .11 * max(0, t - .15) ** 1.3
        for j in range(7):
            u = j / 6 - .5
            vs.append((x, yy + .01 * (1 - (2 * u) ** 2), u * Wd))
    for i in range(segs):
        for j in range(6):
            a_ = i * 7 + j; fs.append((a_, a_ + 7, a_ + 8, a_ + 1))
    blade = mesh("Tape measure | butter-yellow blade", vs, fs, YELLOW)
    uv = blade.data.uv_layers.new(name="UVMap")
    for p_ in blade.data.polygons:
        for li in p_.loop_indices:
            vi = blade.data.loops[li].vertex_index
            uv.data[li].uv = ((1 - (vi // 7) / segs) * length * .75, 1 - (vi % 7) / 6)
    sol = blade.modifiers.new("Steel thickness", "SOLIDIFY"); sol.thickness = .008; sol.offset = -1
    INK = Material("Printed ink | tape numbers", .6, .2); INK.prop("Base Color", (*rgb("2b211a"), 1)); INK = INK.mat
    nums = []
    for k_, t in (("1", .62), ("2", .22)):
        cu = bpy.data.curves.new(f"Tape measure | number {k_}", "FONT"); cu.body = k_; cu.size = .085
        cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = .0006
        o = link(bpy.data.objects.new(f"Tape measure | number {k_}", cu)); cu.materials.append(INK)
        o.rotation_mode = "XYZ"; o.rotation_euler = (math.radians(-90), 0, 0)
        o.location = (x0 - t * length, y0_ - .11 * max(0, t - .15) ** 1.3 + .0125, .03); nums.append(o)
    ex, ey = x0 - length, y0_ - .11 * .85 ** 1.3
    hook = extrude2d("Tape measure | brass hook", sbox(-.022, -.085, .022, .03).buffer(.012, 16), Wd + .03, .014, TRIM)
    hook.location = (ex - .005, ey, 0)
    lip = extrude2d("Tape measure | hook lip", sbox(-.02, -.012, .06, .012).buffer(.01, 12), Wd + .02, .01, TRIM)
    lip.location = (ex + .03, ey + .028, 0)
    rivet = lathe("Tape measure | hook rivet", capsule(.024, 0, .026, .012), GOLD, 48)
    rivet.rotation_euler = (0, -math.pi / 2, 0); rivet.location = (ex - .028, ey - .03, 0)
    return parent([body, ring, disk, back_side, lk, nose, blade, hook, lip, rivet] + nums, "Tape measure")

def roller():
    cover = lathe("Paint roller | lilac clay roller", capsule(.17, -.36, .36, .07), LILAC, 128)
    cover.rotation_euler = (0, math.pi / 2, 0)
    end = lathe("Paint roller | gold end cap", capsule(.06, -.4, -.34, .02), TRIM)
    end.rotation_euler = (0, math.pi / 2, 0)
    cu = bpy.data.curves.new("Paint roller | gold wire frame", "CURVE"); cu.dimensions = "3D"
    cu.bevel_depth = .028; cu.bevel_resolution = 6
    pts = [(-.37, 0, 0), (-.5, 0, 0), (-.5, 0, -.17), (-.44, 0, -.23), (-.15, 0, -.3), (-.1, 0, -.36), (-.1, 0, -.44)]
    sp = cu.splines.new("NURBS"); sp.points.add(len(pts) - 1)
    for p_, co in zip(sp.points, pts):
        p_.co = (*co, 1)
    sp.order_u = 3; sp.use_endpoint_u = True; sp.resolution_u = 24
    wire = link(bpy.data.objects.new("Paint roller | gold wire frame", cu)); cu.materials.append(GOLD)
    ferrule = lathe("Paint roller | gold ferrule", capsule(.055, 0, .08, .012), TRIM)
    place(ferrule, (-.1, 0, -.42), (0, 0, -1))
    grip = lathe("Paint roller | lilac clay grip", capsule(.1, 0, .55, .07), LILAC, 96,
                 lambda a: 1 - .05 * max(0, math.cos(5 * a)) ** 6)
    place(grip, (-.1, 0, -.48), (0, 0, -1))
    return parent([cover, end, wire, ferrule, grip], "Paint roller")

# ---------- camera matched to the approved picture (fit_camera.py), canvas with room for the shadow ----------
CF = json.loads((HERE / "camera_fit.json").read_text())
REF_W, REF_H = 955, 867
MX0, MX1, MY0, MY1 = 460, 120, 40, 170
CW, CH = REF_W + MX0 + MX1, REF_H + MY0 + MY1
sc = bpy.context.scene; cam = sc.camera
cam.data.type = "ORTHO"
cam.rotation_mode = "XYZ"
cam.rotation_euler = (math.radians(90 - CF["e"]), 0, math.radians(-CF["az"]))
view = cam.rotation_euler.to_matrix() @ Vector((0, 0, -1))
cam.location = -view * 20
cam.data.clip_end = 100
big = max(CW, CH)
cam.data.ortho_scale = big / CF["s"]
sc.render.resolution_x, sc.render.resolution_y = CW, CH
cam.data.shift_x = (CW / 2 - (CF["cx"] + MX0)) / big
cam.data.shift_y = ((CF["cy"] + MY0) - CH / 2) / big
sc["tangi_fixed_frame"] = [MX0, MY0, REF_W, REF_H]

# ---------- tools posed from points measured on the approved picture (pose.json, picture pixels) ----------
SAM = Path(os.path.expanduser("~/Desktop/Tangi illustrations/Blender sources/tweak-box-tools/sam3d"))
def sam_tool(name, glb, parts, mirror=False, drop=None):
    """a tool reconstructed from the approved picture (SAM 3D Objects), split into named parts by
    position (parts: [(suffix, material, test(x, y, z))], first match wins) and given our materials."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(SAM / glb))
    new = [o for o in bpy.data.objects if o not in before]
    src = [o for o in new if o.type == "MESH"][0]
    src.data.transform(src.matrix_world); src.parent = None; src.matrix_world = Matrix()
    for o in new:
        if o is not src: bpy.data.objects.remove(o, do_unlink=True)
    me = src.data
    if mirror:
        me.transform(Matrix.Scale(-1, 4, (1, 0, 0))); me.flip_normals()
    if drop:
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if drop(*f.calc_center_median())], context="FACES")
        bm.to_mesh(me); bm.free()
    for a in list(me.color_attributes): me.color_attributes.remove(a)
    me.materials.clear()
    for _, mat, _ in parts: me.materials.append(mat)
    for poly in me.polygons:
        c = poly.center
        poly.material_index = next(i for i, (_, _, t) in enumerate(parts) if t(c.x, c.y, c.z))
        poly.use_smooth = True
    objs = []
    for i, (suffix, mat, _) in enumerate(parts):
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != i], context="FACES")
        if not bm.faces: bm.free(); continue
        d = bpy.data.meshes.new(f"{name} | {suffix}"); bm.to_mesh(d); bm.free()
        d.materials.clear(); d.materials.append(mat)
        for poly in d.polygons: poly.material_index = 0
        o = link(bpy.data.objects.new(f"{name} | {suffix}", d))
        sm = o.modifiers.new("Soften reconstruction", "CORRECTIVE_SMOOTH"); sm.factor = .5; sm.iterations = 6; sm.use_only_smooth = True
        o.modifiers.new("Weighted soft normals", "WEIGHTED_NORMAL").keep_sharp = False
        objs.append(o)
    bpy.data.objects.remove(src, do_unlink=True)
    return parent(objs, name)
always = lambda x, y, z: True
S = sam_tool("Screwdriver", "screwdriver.glb", [("lilac soft-touch handle", LILAC, lambda x, y, z: z < .09 and not (z > .04 and x * x + y * y < .05 ** 2)), ("brushed gold shaft", GOLD, always)])
W = sam_tool("Adjustable wrench", "wrench.glb", [("brushed satin gold body", GOLD_Y, always)])
T = tape_measure()
P = sam_tool("Paint roller", "roller.glb", [("lilac clay roller", LILAC, lambda x, y, z: z > .27 and x < .262),
                                            ("lilac clay grip", LILAC, lambda x, y, z: z < .095), ("gold wire frame", GOLD, always)])
import json
bpy.context.view_layer.update()
cam.data.ortho_scale = big / CF["s"]
RM = cam.rotation_euler.to_matrix(); RX, UP, VIEW = RM.col[0], RM.col[1], -RM.col[2]
def world(px, py, y0, zplane=None):
    u = ((px + MX0) - CW / 2) / big * cam.data.ortho_scale + cam.data.shift_x * cam.data.ortho_scale
    v = (CH / 2 - (py + MY0)) / big * cam.data.ortho_scale + cam.data.shift_y * cam.data.ortho_scale
    o = cam.location + RX * u + UP * v
    if zplane is not None:
        return o + VIEW * ((zplane - o.z) / VIEW.z)
    return o + VIEW * ((y0 - o.y) / VIEW.y)
def topix(w):
    d = w - cam.location
    u = d.dot(RX) - cam.data.shift_x * cam.data.ortho_scale; v = d.dot(UP) - cam.data.shift_y * cam.data.ortho_scale
    return Vector((u * big / cam.data.ortho_scale + CW / 2 - MX0, CH / 2 - v * big / cam.data.ortho_scale - MY0))
def anchors(e):
    ch = {c.name.split(" | ")[1] if " | " in c.name else c.name: c for c in e.children}
    return ch
def pose_tool(e, A, B, C, pa, pb, pc, y0, yb=None, zb=None, face=None, kfix=None, up=None):
    A, B, C = Vector(A), Vector(B), Vector(C)
    wa, wb = world(*pa, y0), world(*pb, y0 if yb is None else yb, zb)
    k = (wb - wa).length / (B - A).length
    if kfix and zb is not None:   # B rests on a surface (z plane); find A's depth on its ray from the known size
        R = (B - A).length * kfix; wb = world(*pb, 0, zb); oa = world(*pa, wb.y) - VIEW * 5
        bq = 2 * VIEW.dot(oa - wb); cq = (oa - wb).length_squared - R * R; disc = max(bq * bq - 4 * cq, 0)
        wa = max((oa + VIEW * ((-bq + sg * math.sqrt(disc)) / 2) for sg in (1, -1)), key=lambda w: w.y); k = kfix
    elif kfix:      # known size: put B on its pixel's view ray at the right distance from A
        R = (B - A).length * kfix; ob = world(*pb, wa.y) - VIEW * 5
        bq = 2 * VIEW.dot(ob - wa); cq = (ob - wa).length_squared - R * R; disc = bq * bq - 4 * cq
        t = (-bq + math.sqrt(max(disc, 0))) / 2 if disc >= 0 else -bq / 2
        ts = [(-bq + sg * math.sqrt(max(disc, 0))) / 2 for sg in (1, -1)]
        wb = min((ob + VIEW * t_ for t_ in ts), key=lambda w: w.y); k = kfix
    q = (B - A).normalized().rotation_difference((wb - wa).normalized())
    cands = []
    for i in range(360):
        qs = Quaternion((wb - wa).normalized(), math.radians(i)) @ q
        wc = wa + qs @ ((C - A) * k)
        cands.append(((topix(wc) - Vector(pc)).length, -wc.y, qs))
    if up is not None:        # upright tools: keep local `up` as close to world up as the two points allow
        def inside(c):
            if e.name not in INSIDE: return True
            w_ = wa + c[2] @ ((Vector(INSIDE[e.name]) - A) * k); return abs(w_.x) + abs(w_.y) < 1.1 and w_.z > .95
        ok = [c for c in cands if (c[2] @ Vector(up)).z >= UPMIN.get(e.name, 2) and inside(c)]
        best = min(ok, key=lambda c: c[0]) if ok else max(cands, key=lambda c: (c[2] @ Vector(up)).z)
        e.rotation_mode = "QUATERNION"; e.rotation_quaternion = best[2]; e.scale = (k, k, k)
        e.location = wa - best[2] @ (A * k); print("POSE", e.name, "scale", round(k, 3), "up", round((best[2] @ Vector(up)).z, 2)); return
    if face is not None:      # flat tools: turn the broad face towards us
        cands = [(c[0], (c[2] @ Vector(face)).dot(VIEW), c[2]) for c in cands]
        best = min(cands, key=lambda c: abs(c[1] - FACECOS.get(e.name, -1)))
        e.rotation_mode = "QUATERNION"; e.rotation_quaternion = best[2]; e.scale = (k, k, k)
        e.location = wa - best[2] @ (A * k); print("POSE", e.name, "scale", round(k, 3), "face", round(best[1], 2)); return
    dmin = min(c[0] for c in cands)
    best = min((c for c in cands if c[0] < dmin + 6), key=lambda c: c[1])   # of the good fits, the one leaning away from us
    e.rotation_mode = "QUATERNION"; e.rotation_quaternion = best[2]; e.scale = (k, k, k)
    e.location = wa - best[2] @ (A * k)
    print("POSE", e.name, "scale", round(k, 3), "third-point miss px", round(best[0], 1))
PZ = json.loads((HERE / "pose.json").read_text())
UPMIN = {"Paint roller": .45}
INSIDE = {"Paint roller": (-.01, 0, -.49)}   # the grip end must stay in the carton
FACECOS = {"Tape measure": -.8, "Adjustable wrench": -.97}
LOCAL = {
    "screwdriver": ((0, 0, .087), (0, 0, .499), (.06, 0, .49)),
    "wrench": ((-.0126, .232, 0), (0, -.225, 0), (.113, -.487, 0)),
    "tape": ((.015, .01, .1), None, (.015, .2, .1)),
    "roller": ((.254, 0, .385), (-.333, 0, .385), (-.01, 0, -.49)),
}
LOCAL["tape"] = ((.1, .2, .15), (-.34 - .38 - .03, -.06, 0), (-.3, 0, 0), (.32, 0, 0))
def pose_yaw(e, A, pa, y0, k, yaw, tilt=0.0, za=None, lean=0.0):
    """upright tool turned `yaw` degrees about world up (0 = local +Z faces the camera), leaning `tilt` degrees
    forward over its front; local point A lands on picture pixel pa at depth y0."""
    q = Quaternion(Z, math.radians(yaw)) @ Quaternion(Vector((1, 0, 0)), math.radians(-lean)) @ Quaternion(Vector((0, 1, 0)), math.radians(-tilt)) @ Quaternion(Vector((1, 0, 0)), math.radians(90))
    e.rotation_mode = "QUATERNION"; e.rotation_quaternion = q; e.scale = (k, k, k)
    e.location = (world(*pa, 0, za) if za is not None else world(*pa, y0)) - q @ (Vector(A) * k)
for e, nm in ((S, "screwdriver"), (W, "wrench"), (T, "tape"), (P, "roller")):
    a_, b_, c_ = LOCAL[nm][:3]; z = PZ[nm]
    if "yaw" in z:
        pose_yaw(e, a_, z["a"], z["y0"], z["k"], z["yaw"], z.get("tilt", 0), z.get("za"), z.get("lean", 0)); bpy.context.view_layer.update()
        hk = e.matrix_world @ Vector(b_); print("POSE", e.name, "hook px", tuple(round(c) for c in topix(hk)), "hook z", round(hk.z, 2),
              "front px", tuple(round(c) for c in topix(e.matrix_world @ Vector(LOCAL[nm][2]))), "back px", tuple(round(c) for c in topix(e.matrix_world @ Vector(LOCAL[nm][3])))); continue
    pose_tool(e, a_, b_, c_, z["a"], z["b"], z["c"], z["y0"], z.get("yb"), z.get("zb"), z.get("face"), z.get("k"), z.get("up"))

bpy.context.view_layer.update()
for e in (S, W, T, P):   # where each tool ends: inside the carton is |x|+|y| < 1.2 and z > .91
    vs_ = [o.matrix_world @ v.co for o in e.children_recursive if o.type == "MESH" for v in o.data.vertices]
    lo = min(vs_, key=lambda v: v.z)
    out = max(abs(v.x) + abs(v.y) for v in vs_ if v.z < 1.79) if any(v.z < 1.79 for v in vs_) else 0
    print("DEPTH", e.name, "lowest", tuple(round(c, 2) for c in lo), "max|x|+|y| below rim", round(out, 2))
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("SAVED", OUT)
