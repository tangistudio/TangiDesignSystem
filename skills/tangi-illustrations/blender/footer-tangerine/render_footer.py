"""Footer tangerine preview: Tangerine D (leaf left) with the body scaled up so the stem and leaf read small,
and denser, softer pores so the peel reads like the hero fruit on screen. Same rig, camera pitch and light.

Round 2 preview of Nov 29 (Figma Studio 2997:1170; round 1 was tilt=-20 upright=14, 2990:793), from the Blender agent's working folder (it needs bowls-r3/ and loose-bcd/ there):
  CYCLES_METAL_DISABLE_BINARY_ARCHIVES=1 Blender -b --python-exit-code 1 --python render_footer.py -- \
    k=2.5 w=3200 tilt=-14 rise=.36 twig=3.6 leaf=.95 upright=8 tag=v4 out=<folder>
  python3 grade.py <folder>/footer-v4-ungraded.png <folder>/v4.png    # the rind-only grade from finish_sunny.py
  python3 crops.py <folder>/v4.png rendered                           # layout A and B crops + placement numbers
The twig is the stem stretched 3.6x, so its texture streaks up close: model a real twig for the master."""
import sys
from math import radians, cos, sin
from pathlib import Path

import bpy
from mathutils import Vector

S = Path.home() / ".copilot/session-state/583b311b-df7d-46e2-a291-01d5b93d0952/files/tangi-pastel-tangerines"
sys.path.insert(0, str(S / "bowls-r3"))
sys.path.insert(0, str(S / "loose-bcd"))
from refine_check import tune_leaves, tune_peel  # noqa: E402
import render_poses as rp  # noqa: E402

ARGS = sys.argv[sys.argv.index("--") + 1:]
OUT = Path(next((a.split("=", 1)[1] for a in ARGS if a.startswith("out=")), Path.cwd()))
OUT.mkdir(parents=True, exist_ok=True)
def arg(name, default):
    return float(next((a.split("=")[1] for a in ARGS if a.startswith(name + "=")), default))
K = arg("k", 2.5)
WIDTH = int(arg("w", 3000))
LEAF_RISE = arg("rise", .16)
TILT = arg("tilt", 8)
LEAF_DEG = arg("deg", 178)
TWIG = arg("twig", 1)
LEAF_SIZE = arg("leaf", 1)
UPRIGHT = arg("upright", 0)

def load_footer():
    """The approved helpers, with the stem dimple, crown and neck shrunk by K so they keep their real size."""
    import ast
    source = S / "soft-a/sunny.py"
    text = source.read_text()
    for a, b in ((".128*exp(-(t/.240)**2)", ".128/K*exp(-(t/(.240/K))**2)"),
                 ("exp(-((t-.185)/.144)**2)", "exp(-((t-.185/K)/(.144/K))**2)"),
                 ("neck*exp(-((t-.19)/.35)**2)", "neck*exp(-((t-.19/K)/(.35/K))**2)")):
        assert a in text, a
        text = text.replace(a, b)
    tree = ast.parse(text)
    stop = next(i for i, node in enumerate(tree.body)
                if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call)
                and isinstance(node.value.func, ast.Name) and node.value.func.id == "print")
    tree.body = tree.body[:stop]
    ns = {"__file__": str(source), "__name__": "approved_tangerine", "K": K}
    exec(compile(tree, str(source), "exec"), ns)
    return ns


ns = load_footer()
ns["reset"]()
tune_leaves(ns["LEAF"], ns["rgb"])
rx, rz, seed, angles, leaf = rp.POSES["d"]
deg, length, width, drop, roll = leaf
angles = (angles[0], TILT, angles[2])
fruit = ns["make_fruit"]("Tangerine D footer", (0, 0, 1.24), rx, rz, seed, angles, ns["zest"],
                         (LEAF_DEG, length * LEAF_SIZE, width * LEAF_SIZE, LEAF_RISE, roll), neck=.034)
tune_peel(fruit, "Tangerine D", ns["rgb"])
rp.seed_pores(fruit, seed)

# Scale only the body about the stem base, so stem, calyx and leaf keep their size.
near_axis = [v.co for v in fruit.data.vertices if v.co.z > 0 and v.co.x**2 + v.co.y**2 < .0004]
z0 = max(v.z for v in near_axis)
fruit.scale = (K, K, K)
fruit.location.z = z0 * (1 - K)

# A taller twig: stretch the stem up from its base, carry the leaf with it, then stand it upright in the view.
from mathutils import Matrix  # noqa: E402
parts = [o for o in fruit.parent.children if o != fruit]
stem = next(o for o in parts if o.name.startswith("Short olive stem"))
carried = [o for o in parts if o.name.startswith(("Thin curved petiole", "Rounded sage leaf"))]
zs = [v.co.z for v in stem.data.vertices]
base, top = min(zs), max(zs)
attach = base + .018 + (top - base - .018) * .68 / 1.0
stem.scale = (.62, .62, TWIG)
stem.location.z = base * (1 - TWIG)
for o in carried:
    o.location.z += (TWIG - 1) * (attach - base)
bpy.context.view_layer.update()
if UPRIGHT:
    pivot = fruit.parent.matrix_world @ Vector((0, 0, base))
    axis = Vector((0, cos(radians(12.5)), -sin(radians(12.5))))
    turn = Matrix.Translation(pivot) @ Matrix.Rotation(radians(UPRIGHT), 4, axis) @ Matrix.Translation(-pivot)
    for o in [stem] + carried:
        o.matrix_world = turn @ o.matrix_world

# Peel detail lives in object space, so raise its frequency by K and bring its depth down.
graph = fruit.data.materials[0].node_tree
for node in graph.nodes:
    if node.type == "TEX_VORONOI":
        node.inputs["Scale"].default_value *= K * .82
    elif node.type == "TEX_NOISE" and node.inputs["Scale"].default_value > 10:
        node.inputs["Scale"].default_value *= K
    elif node.type == "DISPLACEMENT":
        node.inputs["Scale"].default_value /= K * 1.15

scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.dicing_rate = 1.0
scene.cycles.max_subdivisions = 7
micro = fruit.modifiers.new("Adaptive peel microdisplacement", "SUBSURF")
micro.subdivision_type = "CATMULL_CLARK"
micro.levels = 0
micro.render_levels = 2
micro.use_adaptive_subdivision = True
micro.adaptive_pixel_size = 1.1
cp = bpy.context.preferences.addons["cycles"].preferences
cp.compute_device_type = "METAL"
cp.refresh_devices()
for d in cp.devices:
    d.use = d.type == "METAL"
scene.cycles.device = "GPU"
scene.cycles.samples = 48
scene.cycles.adaptive_threshold = .015
scene.cycles.use_adaptive_sampling = True
scene.cycles.use_denoising = True
scene.cycles.diffuse_bounces = 3
scene.cycles.max_bounces = 6
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "None"
scene.view_settings.exposure = .49
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (*ns["rgb"]("fff2e4"), 1)
bg.inputs["Strength"].default_value = .235
z = 1.24
target = (0, 0, z)
ns["lamp"]("Warm upper-right afternoon sunlight", "SUN", (4.8, -4.05, z + 5.4), target, 3.00, "fff1d9", 18)
ns["lamp"]("Warm reflected fill", "AREA", (-3.1, -3.9, z - .48), target, 72, "ffdfc7", 5.1)
ns["lamp"]("Window ambient", "AREA", (1.0, 3.8, z + 4.8), target, 57, "f6f1e7", 5)

# Camera: the approved 12.5° pitch. Frame the fruit's full width, from the leaf top down to its middle.
cam_data = bpy.data.cameras.new("Footer camera")
camera = bpy.data.objects.new("Footer camera", cam_data)
bpy.context.collection.objects.link(camera)
scene.camera = camera
el = radians(12.5)
camera.location = (0, -10 * cos(el), 10 * sin(el))
camera.rotation_euler = (-camera.location).to_track_quat("-Z", "Y").to_euler()
rot = camera.rotation_euler.to_matrix()
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
xs, ys, fy = [], [], []
for ob in scene.objects:
    if ob.type != "MESH":
        continue
    item = ob.evaluated_get(dg)
    m = rot.transposed().to_4x4() @ item.matrix_world
    for v in item.data.vertices:
        q = m @ v.co
        xs.append(q.x)
        ys.append(q.y)
        if ob == fruit:
            fy.append(q.y)
centre_y = (min(fy) + max(fy)) / 2
x0, x1 = min(xs), max(xs)
y0, y1 = centre_y - .12 * (max(fy) - min(fy)), max(ys)
pad = .03 * (x1 - x0)
x0, x1, y1 = x0 - pad, x1 + pad, y1 + pad
camera.location += rot @ Vector(((x0 + x1) / 2, (y0 + y1) / 2, 0))
cam_data.type = "ORTHO"
cam_data.ortho_scale = x1 - x0
scene.render.resolution_x = WIDTH
scene.render.resolution_y = round(WIDTH * (y1 - y0) / (x1 - x0))
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.image_settings.color_depth = "16"
scene.render.film_transparent = True
TAG = next((a.split("=")[1] for a in ARGS if a.startswith("tag=")), f"k{K:g}")
scene.render.filepath = str(OUT / f"footer-{TAG}-ungraded.png")
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / f"footer-{TAG}.blend"))
print("FOOTER", scene.render.resolution_x, scene.render.resolution_y, flush=True)
