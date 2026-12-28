"""Tangi Tweak hero easel: light wood easel with a tray, a cream paper board with a pencil wireframe,
an orange sticky note, a satin gold clip and a lilac pencil. Same rig as the open source box (its
camera, lights and world are reused, every object is removed).
blender -b round-4/tangi-open-source-box-v4.blend --python build.py -- OUT.blend
"""
import ast, math, sys, os
sys.path.append(os.path.expanduser("~/.local/lib/python3.13/site-packages"))
from pathlib import Path
import bpy
from mathutils import Vector, Matrix, Quaternion
from shapely.geometry import Polygon, Point, LineString, box as sbox
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
RECIPE = HERE.parent / "soft-a/sunny.py"
OUT = sys.argv[sys.argv.index("--") + 1]
import json
F = json.loads((HERE / "fit.json").read_text())   # landmark fit to the approved picture (fit_landmarks.py)
tree = ast.parse(RECIPE.read_text())
tree.body = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.ClassDef, ast.FunctionDef))]
R = {"__file__": str(RECIPE)}
exec(compile(tree, str(RECIPE), "exec"), R)
Material, rgb = R["Material"], R["rgb"]
Z = Vector((0, 0, 1))

for o in list(bpy.data.objects):
    if o.type not in ("LIGHT", "CAMERA"):
        bpy.data.objects.remove(o, do_unlink=True)

# ---------- materials ----------
def gold(name, rough, metallic, palette, brush):
    m = Material(name, rough, .26)
    m.prop("Metallic", metallic); m.prop("Anisotropic", .24)
    m.prop("Coat Weight", .07); m.prop("Coat Roughness", .56)
    s = m.nodes.new("ShaderNodeVectorMath"); s.operation = "MULTIPLY"
    m.val(s.inputs[0], m.xyz); s.inputs[1].default_value = brush
    hair = m.noise(1, 2.15, .55, s.outputs["Vector"]); fine = m.noise(285, 2, .61)
    var = m.weighted([(hair, .31), (m.noise(15, 2.6), .42), (fine, .27)])
    m.prop("Base Color", m.ramp(var, [(.12, palette[0]), (.50, palette[1]), (.88, palette[2])]))
    m.prop("Roughness", m.op("ADD", rough - .032, m.op("MULTIPLY", hair, .064)))
    m.relief([(hair, .29, .0012), (fine, .17, .00042)])
    return m.mat

GOLD = gold("Satin antique gold with fine brush | clip", .43, .6, ("c49145", "e0b263", "f1c983"), (15, 15, 350))
TRIM = gold("Antique gold machined hardware | ferrule", .47, .6, ("b07f3e", "cfa055", "e6b973"), (95, 95, 320))

def clay(name, palette, rough=.66):
    m = Material(name, rough, .28)
    m.prop("Coat Weight", .05); m.prop("Coat Roughness", .6)
    var = m.weighted([(m.noise(6, 2.4), .55), (m.noise(48, 2, .6), .3), (m.noise(260, 2, .6), .15)])
    m.prop("Base Color", m.ramp(var, [(.2, palette[0]), (.5, palette[1]), (.8, palette[2])]))
    m.relief([(m.noise(260, 2, .6), .05, .0006)])
    return m.mat

LILAC = clay("Matte lilac clay | pencil lacquer", ("9a80c2", "a78ecf", "b6a0d9"), .6)
ERASER = clay("Soft lilac eraser", ("b597c9", "c2a5d3", "ceb3dc"), .85)
GRAPHITE = Material("Graphite point", .5, .3); GRAPHITE.prop("Base Color", (*rgb("4b4541"), 1)); GRAPHITE = GRAPHITE.mat

def wood(name, scale=1.0, axis="X"):
    m = Material(name, .58, .3)
    m.prop("Coat Weight", .06); m.prop("Coat Roughness", .55)
    # long grain along the piece's length (local X for the tray, local Z for the legs): stretched noise + soft rings
    st = m.nodes.new("ShaderNodeVectorMath"); st.operation = "MULTIPLY"
    m.val(st.inputs[0], m.xyz); st.inputs[1].default_value = tuple((.6 if a == axis else 9) * scale for a in "XYZ")
    warp = m.noise(1.4, 3, .55, st.outputs["Vector"], "Color")
    mix = m.nodes.new("ShaderNodeVectorMath"); mix.operation = "ADD"
    m.val(mix.inputs[0], st.outputs["Vector"]); m.val(mix.inputs[1], warp)
    rings = m.nodes.new("ShaderNodeTexWave"); rings.wave_type = "BANDS"; rings.bands_direction = "Y" if axis == "X" else "X"
    rings.wave_profile = "SIN"; rings.inputs["Scale"].default_value = .55
    rings.inputs["Distortion"].default_value = 2.2; rings.inputs["Detail"].default_value = 2
    m.val(rings.inputs["Vector"], mix.outputs[0])
    fine = m.noise(40, 2, .6, st.outputs["Vector"])
    # fine straight grain streaks, as in the picture: thin darker lines that wander a little
    streak = m.nodes.new("ShaderNodeTexWave"); streak.wave_type = "BANDS"
    streak.bands_direction = "Y" if axis == "X" else "X"; streak.wave_profile = "SIN"
    streak.inputs["Scale"].default_value = 5.0; streak.inputs["Distortion"].default_value = 1.4
    streak.inputs["Detail"].default_value = 3; streak.inputs["Detail Scale"].default_value = 1.5
    m.val(streak.inputs["Vector"], mix.outputs[0])
    thin = m.op("POWER", streak.outputs["Fac"], 9)
    thin = m.op("MULTIPLY", thin, m.noise(2.2, 2, .5, st.outputs["Vector"]))
    var = m.weighted([(rings.outputs["Fac"], .4), (fine, .25), (m.noise(3, 2), .12)])
    base = m.ramp(var, [(.1, "ecbf82"), (.5, "f3cf97"), (.9, "f8dcab")])
    mixc = m.nodes.new("ShaderNodeMix"); mixc.data_type = "RGBA"
    m.val(mixc.inputs[0], m.op("MULTIPLY", thin, .75)); m.val(mixc.inputs[6], base)
    mixc.inputs[7].default_value = (*rgb("dcac6c"), 1)
    m.prop("Base Color", mixc.outputs[2])
    m.relief([(rings.outputs["Fac"], .03, .001), (fine, .05, .0004), (thin, .05, .0004)])
    return m.mat

WOOD = wood("Light beech | satin oil, soft grain")
WOOD_LEG = wood("Light beech legs | grain along the leg", 1.0, "Z")
WOOD_TIP = wood("Cedar pencil wood", 3)

def paper(name, base, img=None, fibre=1.0, bounce=0.0):
    m = Material(name, .86, .22)
    fib = m.noise(900, 2, .7); clump = m.noise(60, 3, .6); cloud = m.noise(5, 2, .5)
    var = m.weighted([(fib, .35), (clump, .35), (cloud, .3)])
    c = m.ramp(var, [(.2, base[0]), (.5, base[1]), (.8, base[2])])
    if img:
        tex = m.nodes.new("ShaderNodeTexImage"); tex.image = bpy.data.images.load(str(img))
        tex.interpolation = "Cubic"; tex.extension = "CLIP"
        uv = m.nodes.new("ShaderNodeTexCoord"); m.links.new(uv.outputs["UV"], tex.inputs["Vector"])
        mx = m.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
        m.val(mx.inputs[0], tex.outputs["Alpha"]); m.val(mx.inputs[6], c); m.val(mx.inputs[7], tex.outputs["Color"])
        c = mx.outputs[2]
    m.prop("Base Color", c)
    if bounce:   # soft light bouncing back off the desk onto the upright card
        m.prop("Emission Color", c); m.prop("Emission Strength", bounce)
    m.relief([(fib, .012 * fibre, .00015), (clump, .02 * fibre, .0003)])
    return m.mat

PAPER = paper("Cream drawing board | subtle paper fibre", ("f6dca6", "f8e2b2", "fae8be"), HERE / "wireframe.png", 1.0, .55)
EDGE = paper("Cream board edge | pressed card", ("f2d9a8", "f5dfb3", "f8e5be"), None, 1.0, .45)
NOTE = paper("Tangerine sticky note | matte paper", ("ff9400", "ff9e00", "ffa60a"), None, 1.4)

# ---------- helpers ----------
def link(o): bpy.context.collection.objects.link(o); return o
def mesh(name, verts, faces, mat, smooth=True):
    d = bpy.data.meshes.new(name); d.from_pydata(verts, [], faces); d.update()
    o = link(bpy.data.objects.new(name, d)); d.materials.append(mat)
    for p in d.polygons: p.use_smooth = smooth
    return o

def block(name, size, mat, bevel=.03, seg=5, loc=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = mesh(name, v, f, mat, False)
    b = o.modifiers.new("Soft rounded edges", "BEVEL"); b.width = bevel; b.segments = seg; b.limit_method = "NONE"
    w = o.modifiers.new("Weighted normals", "WEIGHTED_NORMAL"); w.keep_sharp = False
    o.location = loc
    return o

def lathe(name, profile, mat, sides=96):
    vs, fs = [], []
    for r, h in profile:
        vs += [(r * math.cos(t * math.tau / sides), r * math.sin(t * math.tau / sides), h) for t in range(sides)]
    for i in range(len(profile) - 1):
        k = i * sides
        fs += [(k + j, k + (j + 1) % sides, k + (j + 1) % sides + sides, k + j + sides) for j in range(sides)]
    fs += [tuple(reversed(range(sides))), tuple((len(profile) - 1) * sides + j for j in range(sides))]
    return mesh(name, vs, fs, mat)

def capsule(r, h0, h1, dome, n=12):
    lo = [(max(.0004, r * math.sin(math.pi / 2 * i / n)), h0 + dome * (1 - math.cos(math.pi / 2 * i / n))) for i in range(n + 1)]
    return lo + [(rr, h1 - (zz - h0)) for rr, zz in reversed(lo)]

def extrude2d(name, poly, depth, bevel, mat):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"
    cu.extrude = depth / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 6
    for ring in [poly.exterior] + list(poly.interiors):
        pts = list(ring.coords)[:-1]
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
        for p_, (x, y_) in zip(sp.points, pts): p_.co = (x, y_, 0, 1)
        sp.use_cyclic_u = True
    o = link(bpy.data.objects.new(name, cu)); cu.materials.append(mat)
    bpy.context.view_layer.objects.active = o
    for s_ in bpy.context.selected_objects: s_.select_set(False)
    o.select_set(True); bpy.ops.object.convert(target="MESH"); o.select_set(False)
    for p_ in o.data.polygons: p_.use_smooth = True
    w = o.modifiers.new("Weighted soft normals", "WEIGHTED_NORMAL"); w.keep_sharp = False
    return o

def parent(objs, name):
    e = link(bpy.data.objects.new(name, None))
    for o in objs: o.parent = e
    return e

def beam(name, a, b, w, d, mat, bevel=.025):
    a, b = Vector(a), Vector(b); L = (b - a).length
    o = block(name, (w, d, L), mat, bevel)
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Z.rotation_difference((b - a).normalized())
    o.location = (a + b) / 2
    return o

# ---------- the easel (local: front faces -Y, x right, z up) ----------
BW, BH, BT = 1.7, F["BH"], .12        # board: a thick card, as in the picture
TRAY_Z, TRAY_L, TRAY_D, TRAY_H = F["Z"], F["L"], F["D"], F["H"]
LEAN = math.radians(F["LEAN"])         # board leans back

tray = block("Easel | beech tray", (TRAY_L, TRAY_D, TRAY_H), WOOD, .09, 8, loc=(0, 0, TRAY_Z))
ZB = TRAY_Z - TRAY_H / 2
legs = [beam("Easel | front leg left", (F["ltx"], 0, ZB + .12), (F["lfx"], F["lfy"], 0), .25, .25, WOOD_LEG, .11),
        beam("Easel | front leg right", (F["rtx"], 0, ZB + .12), (F["rfx"], F["rfy"], 0), .25, .25, WOOD_LEG, .11)]

# board: front face with the wireframe on its own UV'd face, cream card edges
pivot = Vector((0, F["py"], TRAY_Z + TRAY_H / 2))
def board_pt(u, v, depth):  # u, v in 0..1 from top-left; depth 0 front, 1 back
    x = (u - .5) * BW; z = (1 - v) * BH; y = depth * BT
    p = Vector((x, y, z))
    p = Matrix.Rotation(LEAN, 3, "X") @ p if False else Vector((p.x, p.y + p.z * math.sin(LEAN), p.z * math.cos(LEAN)))
    return pivot + p
RAD, EDGEW = .07, .022                 # rounded corners and softened card edges
def rrect(inset):
    ring = sbox(inset, inset, BW - inset, BH - inset).buffer(-(RAD - inset), join_style=1).buffer(RAD - inset, 24) if RAD > inset else sbox(inset, inset, BW - inset, BH - inset)
    return [(x / BW, 1 - y / BH) for x, y in list(ring.exterior.coords)[:-1]]   # (u, v) with v from the top
fr = rrect(EDGEW)
front = mesh("Easel | drawing board front", [tuple(board_pt(u, v, 0)) for u, v in fr], [tuple(range(len(fr)))], PAPER, False)
uv = front.data.uv_layers.new(name="UVMap")
for li in range(len(fr)):
    u, v = fr[front.data.loops[li].vertex_index]; uv.data[li].uv = (u, 1 - v)
if front.data.polygons[0].normal.y > 0:
    front.data.flip_normals()
br = rrect(0); n_ = len(br)
bodyv = [tuple(board_pt(u, v, dd)) for dd in (.02, 1) for u, v in br]
faces = [tuple(range(n_)), tuple(range(2 * n_ - 1, n_ - 1, -1))] + [(i, (i + 1) % n_, n_ + (i + 1) % n_, n_ + i) for i in range(n_)]
body = mesh("Easel | drawing board card", bodyv, faces, EDGE, False)
bpy.context.view_layer.objects.active = body
body.data.validate(); body.data.update()
import bmesh
bm = bmesh.new(); bm.from_mesh(body.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(body.data); bm.free()
bb = body.modifiers.new("Soft card edges", "BEVEL"); bb.width = EDGEW; bb.segments = 4; bb.limit_method = "ANGLE"
body.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
# shift the front face a hair in front of the card body
front.location = (0, -.001, 0)

# rear leg from behind the board top to the floor at the back
top_back = board_pt(.5, .12, 1.0)
rear = beam("Easel | rear leg", tuple(top_back + Vector((0, .05, 0))), (F["rrx"] + .05, F["rry"], 0), .25, .23, WOOD_LEG, .1)
# small hinge block where the rear leg meets the board
hinge = block("Easel | rear hinge block", (.22, .08, .16), WOOD, .02)
hinge.location = top_back + Vector((0, .04, 0)); hinge.rotation_euler = (-LEAN, 0, 0)

# ---------- gold clip at the top ----------
def clip():
    """One fused satin gold clip: its outline is traced from the approved picture onto the board plane
    (clipshape.py), extruded with a deep soft bevel, plus the round knob standing proud of it."""
    C = json.loads((HERE / "clip_outline.json").read_text())
    def to_board(co, depth):
        return board_pt(co.x / BW, 1 - co.y / BH, depth / BT)
    def slab(name, key, depth, bevel, centre):
        o = extrude2d(name, Polygon(C[key]).buffer(-bevel * .9, 48), depth, bevel, GOLD)
        for v in o.data.vertices: v.co = to_board(v.co, centre + v.co.z)
        o.data.update(); return o
    neck = slab("Clip | gold neck and spring", "neck", .1, .04, -.055)
    bar = slab("Clip | satin gold jaw bar", "bar", .13, .032, -.085)
    kx, ky = C["knob"]; kr = C["knob_r"]
    knob = lathe("Clip | round gold knob", capsule(kr * .97, -.05, .05, .035), GOLD, 128)
    knob.rotation_euler = (math.pi / 2 - LEAN, 0, 0)
    knob.location = to_board(Vector((kx + .045, ky + .01, 0)), -.135)
    return parent([neck, bar, knob], "Gold board clip")
CLIP = clip()

# ---------- sticky note: square with a soft lift at one corner ----------
def sticky():
    n = 24; s = F["ns"]; rot = math.radians(F["nrot"])
    vs, fs = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            du, dv = i / n - .5, j / n - .5
            lift = max(0, (i / n + j / n - 1.2)) ** 2 * .09    # bottom-right corner curls up off the board
            u = F["nu"] + (du * math.cos(rot) - dv * math.sin(rot)) * s / BW
            v = F["nv"] + (du * math.sin(rot) + dv * math.cos(rot)) * s / BH
            vs.append(tuple(board_pt(u, v, -(.012 + lift) / BT)))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i; fs.append((a, a + 1, a + n + 2, a + n + 1))
    o = mesh("Sticky note | tangerine paper", vs, fs, NOTE)
    sol = o.modifiers.new("Paper thickness", "SOLIDIFY"); sol.thickness = .006; sol.offset = 1
    return o
NOTE_O = sticky()

# ---------- pencil on the tray ----------
def pencil():
    r = .095
    a_ = Vector((F["pe"], F["py"] - .1, TRAY_Z + TRAY_H / 2 + r * .92))
    b_ = Vector((F["pt"], F["py"] - .1 + max(F["pz"], -.2), a_.z))
    L = (b_ - a_).length
    hexa = lambda a: 1 / math.cos(((a + math.pi / 6) % (math.pi / 3)) - math.pi / 6) * .92
    sides = 96
    def hexlathe(name, profile, mat):
        vs, fs = [], []
        for rr, h in profile:
            vs += [(rr * hexa(t * math.tau / sides) * math.cos(t * math.tau / sides),
                    rr * hexa(t * math.tau / sides) * math.sin(t * math.tau / sides), h) for t in range(sides)]
        for i in range(len(profile) - 1):
            k = i * sides
            fs += [(k + j, k + (j + 1) % sides, k + (j + 1) % sides + sides, k + j + sides) for j in range(sides)]
        fs += [tuple(reversed(range(sides))), tuple((len(profile) - 1) * sides + j for j in range(sides))]
        o = mesh(name, vs, fs, mat); o.modifiers.new("Soft", "BEVEL").width = .004
        return o
    bodyp = hexlathe("Pencil | lilac lacquered body", [(r, .2), (r, L - .26)], LILAC)
    tipw = lathe("Pencil | sharpened cedar", [(r * .93, L - .26), (r * .55, L - .14), (.022, L - .06)], WOOD_TIP)
    lead = lathe("Pencil | graphite point", [(.022, L - .061), (.012, L - .02), (.002, L)], GRAPHITE)
    ring = lambda z0: [(r * .93, z0), (r * 1.03, z0 + .008), (r * 1.06, z0 + .02), (r * 1.03, z0 + .032), (r * .93, z0 + .04)]
    fer = lathe("Pencil | gold ferrule", [(r * .96, .06)] + ring(.064) + ring(.106) + ring(.148) + [(r * .96, .192), (r * .96, .205)], GOLD)
    era = lathe("Pencil | lilac eraser", capsule(r * .95, -.04, .08, .03), ERASER)
    for o in (tipw, lead, fer, era):
        for p_ in o.data.polygons: p_.use_smooth = True
    e = parent([bodyp, tipw, lead, fer, era], "Lilac pencil")
    e.rotation_mode = "QUATERNION"; e.rotation_quaternion = Z.rotation_difference(b_ - a_)
    e.location = a_
    return e
PEN = pencil()

# whole easel turned a little so its right edge and rear leg show
root = link(bpy.data.objects.new("Easel | turned", None))
for o in list(bpy.data.objects):
    if o.type not in ("LIGHT", "CAMERA") and o.parent is None and o is not root:
        o.parent = root
root.rotation_euler = (0, 0, math.radians(-F["a"]))   # turned so the camera sees it as in the picture

# ---------- camera matched to the picture (perspective, rolled), on a canvas with room for the shadow ----------
REF_W, REF_H = 1008, 1528
MX0, MX1, MY0, MY1 = 760, 120, 60, 320      # margins around the picture, in its pixels
CW, CH = REF_W + MX0 + MX1, REF_H + MY0 + MY1
sc = bpy.context.scene; cam = sc.camera
e_, d_ = math.radians(F["e"]), F["d"]
tg = Vector((0, 0, 1.3)); C = tg + d_ * Vector((0, -math.cos(e_), math.sin(e_)))
f_ = (tg - C).normalized(); r_ = f_.cross(Vector((0, 0, 1))).normalized(); u_ = r_.cross(f_)
ph = math.radians(F["roll"]); r2 = r_ * math.cos(ph) + u_ * math.sin(ph); u2 = -r_ * math.sin(ph) + u_ * math.cos(ph)
cam.data.type = "PERSP"; cam.data.sensor_fit = "HORIZONTAL"; cam.data.sensor_width = 36
cam.data.lens = F["F"] / CW * 36
M_ = Matrix((list(r2) + [0], list(u2) + [0], list(-f_) + [0], [0, 0, 0, 1])).transposed()
M_.translation = C; cam.matrix_world = M_
cam.data.clip_end = 200
sc.render.resolution_x, sc.render.resolution_y = CW, CH
# principal point sits at (cx, cy) of the picture; Blender shift is in units of the larger canvas side
big = max(CW, CH)
cam.data.shift_x = ((CW / 2) - (F["cx"] + MX0)) / big
cam.data.shift_y = ((F["cy"] + MY0) - (CH / 2)) / big
sc["tangi_fixed_frame"] = [MX0, MY0, REF_W, REF_H]
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("SAVED", OUT)
