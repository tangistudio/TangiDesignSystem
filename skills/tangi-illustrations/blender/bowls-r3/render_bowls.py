import ast
from math import pi
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector


HERE = Path(__file__).parent
BASE = HERE.parent
ARGS = set(sys.argv[sys.argv.index("--") + 1:]) if "--" in sys.argv else set()
PROOF = "proof" in ARGS
PREFIX = "proof-" if PROOF else ""
WIDTH, HEIGHT = 6000, 5250


def load_recipe(path):
    tree = ast.parse(path.read_text(), filename=str(path))
    tree.body = [n for n in tree.body if isinstance(
        n, (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.ClassDef)
    )]
    namespace = {"__file__": str(path)}
    exec(compile(tree, str(path), "exec"), namespace)
    return namespace


v4 = load_recipe(BASE / "v4/still_life.py")
r3 = load_recipe(BASE / "soft-a/sunny.py")

# Fixed positions and sizes used to reconstruct the approved camera.
FRUITS = (
    ("Left side", (-1.06, .63, 1.38), .491, .393, 67, (12, -14, 5), None, .025),
    ("Right back", (.51, .51, 1.955), .659, .527, 36, (3, -11, 46), (-35, .70, .329, -.222, .33), .047),
    ("Left back", (-.70, -.045, 1.805), .659, .518, 25, (10, -6, 10), (207, .70, .318, -.235, -.42), .032),
    ("Front middle", (.21, -.73, 1.555), .571, .452, 208, (13, -10, -10), (216, .54, .261, -.268, -.56), .040),
    ("Right side", (1.083, -.22, 1.567), .484, .399, 77, (4, 12, -19), None, .020),
)
SIZES = ((.521, .461), (.648, .544), (.640, .540), (.583, .490), (.520, .455))
PALETTE = ("e76512", "f57613", "fd8017", "ff911d")


def setup():
    r3["reset"]()
    v4["LEAF"], v4["STEM"] = v4["foliage"]()
    v4["make_bowl"]()
    bowl = bpy.data.objects["Plain ceramic bowl"]
    plain = bowl.data.materials[0]
    for name, pos, rx, rz, seed, angles, leaf, neck in FRUITS:
        v4["make_fruit"](name, pos, rx, rz, seed, angles, PALETTE[:3], leaf, neck=neck)

    scene = bpy.context.scene
    v4["frame_camera"](scene, 4000, 3500)
    assert abs(scene.camera.data.ortho_scale - 4.096851825714111) < 0.00001
    print("Approved camera:", tuple(scene.camera.location), scene.camera.data.ortho_scale, flush=True)
    for ob in list(scene.objects):
        if ob not in (scene.camera, bowl):
            bpy.data.objects.remove(ob, do_unlink=True)

    for index, ((name, pos, _, _, seed, angles, leaf, neck), (rx, rz)) in enumerate(zip(FRUITS, SIZES, strict=True)):
        fruit = r3["make_fruit"](name, pos, rx, rz, seed, angles, PALETTE[:3], leaf, neck=neck)
        mat = fruit.data.materials[0]
        if index in (1, 2):
            pigment = mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].links[0].from_node
            for element, hex_color in zip(pigment.color_ramp.elements, PALETTE, strict=True):
                r, g, b = r3["rgb"](hex_color)
                variant = (r, min(1, g * 1.09), b) if index == 1 else (r, g * .94, b * .95)
                element.color = (*variant, 1)
        graph = mat.node_tree
        coords = next(n.outputs["Object"] for n in graph.nodes if n.type == "TEX_COORD")
        rng = random.Random(seed + 9043)
        shift = graph.nodes.new("ShaderNodeVectorMath")
        shift.label = f"Pore seed: {seed}"
        shift.operation = "ADD"
        shift.inputs[1].default_value = tuple(rng.uniform(2.1, 11.9) for _ in range(3))
        for link in list(coords.links):
            target = link.to_socket
            if link.to_node.type in {"TEX_NOISE", "VECT_MATH"}:
                # Leave the broad color cloud anchored in the original object space.
                if link.to_node.type == "TEX_NOISE" and abs(link.to_node.inputs["Scale"].default_value - 3.8) < .01:
                    continue
                graph.links.new(shift.outputs["Vector"], target)
        graph.links.new(coords, shift.inputs[0])
        aov = graph.nodes.new("ShaderNodeOutputAOV")
        aov.aov_name = "Peel"
        aov.inputs["Value"].default_value = 1.0
        mod = fruit.modifiers.new("Round 3 adaptive peel microdisplacement", "SUBSURF")
        mod.levels = 0
        mod.render_levels = 2
        mod.use_adaptive_subdivision = True
        mod.adaptive_pixel_size = 1.1

    for mat in (r3["LEAF"], r3["STEM"]):
        coverage = mat.node_tree.nodes.new("ShaderNodeOutputAOV")
        coverage.aov_name = "Foliage"
        coverage.inputs["Value"].default_value = 1

    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    if "cpu" not in ARGS and any(d.type == "METAL" for d in prefs.devices):
        for d in prefs.devices:
            d.use = d.type == "METAL"
        scene.cycles.device = "GPU"
    scene.cycles.samples = 26 if PROOF else 96
    scene.cycles.adaptive_threshold = .021 if PROOF else .009
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.cycles.diffuse_bounces = 3
    scene.cycles.max_bounces = 6
    scene.cycles.dicing_rate = 1
    scene.cycles.max_subdivisions = 7
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = .24
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*r3["rgb"]("fff2e4"), 1)
    bg.inputs["Strength"].default_value = .235
    lamp = v4["lamp"]
    lamp("Warm upper-right afternoon sunlight", "SUN", (4.8, -4.05, 5.4), (0, 0, 0), 3, "fff1d9", 18)
    lamp("Warm reflected fill", "AREA", (-3.1, -3.9, -.48), (0, 0, 0), 72, "ffdfc7", 5.1)
    lamp("Window ambient", "AREA", (1, 3.8, 4.8), (0, 0, 0), 57, "f6f1e7", 5)
    scene.render.resolution_x, scene.render.resolution_y = WIDTH, HEIGHT
    scene.render.resolution_percentage = 25 if PROOF else 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "16"
    scene.render.image_settings.compression = 34
    scene.render.film_transparent = True
    for name in ("Peel", "Foliage"):
        aov = bpy.context.view_layer.aovs.add()
        aov.name, aov.type = name, "VALUE"
    return scene, bowl, plain


def checked_glaze(bowl):
    m = r3["Material"]("Cream glaze with hand-painted lilac checks", .74, .21)
    grain = m.noise(108, 2.4)
    dust = m.noise(235, 2.1)
    clay = m.weighted([(m.noise(4, 3.1), .65), (grain, .23), (dust, .12)])
    cream = m.ramp(clay, [(.21, "e9e2da"), (.50, "f5f0e8"), (.79, "fffcf7")])

    def op(name, a, b=0):
        return m.op(name, a, b)

    xyz = m.nodes.new("ShaderNodeSeparateXYZ")
    m.val(xyz.inputs[0], m.xyz)
    x, y, z = (xyz.outputs[n] for n in "XYZ")
    angle = op("ARCTAN2", y, x)
    radius = op("SQRT", op("ADD", op("MULTIPLY", x, x), op("MULTIPLY", y, y)))
    brush = m.noise(12, 1.9, .57)
    fuzz = m.noise(126, 2.5)
    wobble = op("SUBTRACT", brush, .5)
    theta = op("ADD", angle, m.weighted([(wobble, .026), (op("SINE", op("MULTIPLY", z, 17)), .010)]))
    # 24 meridians around the full wall leave about 12 on the visible half.
    v = op("ADD", op("MULTIPLY", theta, 24 / (2 * pi)), .50)
    dist = op("ABSOLUTE", op("SUBTRACT", op("FRACT", v), .5))
    vdist = op("MULTIPLY", dist, op("MULTIPLY", radius, 2 * pi / 24))
    w = m.ramp(brush, [(0, .025), (1, .034)])
    width = op("ADD", w, op("MULTIPLY", op("SUBTRACT", fuzz, .5), .009))
    vertical = m.ramp(op("DIVIDE", vdist, width), [(.30, 1), (.74, .88), (1.15, 0)])
    h = op("ADD", z, m.weighted([(wobble, .035), (op("SINE", op("MULTIPLY", angle, 9)), .009)]))
    horizontal = 0
    for height in (.30, .64, .98, 1.32):
        distance = op("ABSOLUTE", op("SUBTRACT", h, height))
        normalized = op("DIVIDE", distance, width)
        horizontal = op("MAXIMUM", horizontal, m.ramp(normalized, [(.30, 1), (.74, .86), (1.12, 0)]))
    bounds = m.ramp(op("DIVIDE", z, 1.6), [(.0469, 0), (.0719, 1), (.925, 1), (.9375, 0)])
    paint = op("MULTIPLY", op("MAXIMUM", horizontal, vertical), bounds)
    richness = op("ADD", .66, m.weighted([(fuzz, .14), (brush, .16), (op("MINIMUM", horizontal, vertical), .07)]))
    opacity = op("MULTIPLY", paint, richness)
    lilac = m.ramp(fuzz, [(.23, "a894ce"), (.52, "b9a3d9"), (.79, "c1addd")])
    mix = m.nodes.new("ShaderNodeMixRGB")
    m.val(mix.inputs[0], opacity)
    m.val(mix.inputs[1], cream)
    m.val(mix.inputs[2], lilac)
    m.prop("Base Color", mix.outputs[0])
    m.prop("Roughness", op("ADD", .74, op("MULTIPLY", paint, .07)))
    m.relief([(grain, .35, .0041), (dust, .24, .0026), (paint, .42, .0019)])

    # Same check-version glaze, including inside and the edge, but no paint there.
    inside = r3["Material"]("Cream glaze without paint", .74, .21)
    ig, idust = inside.noise(108, 2.4), inside.noise(235, 2.1)
    tint = inside.weighted([(inside.noise(4, 3.1), .65), (ig, .23), (idust, .12)])
    inside.prop("Base Color", inside.ramp(tint, [(.21, "e9e2da"), (.50, "f5f0e8"), (.79, "fffcf7")]))
    inside.relief([(ig, .35, .0041), (idust, .24, .0026)])
    bowl.data.materials.append(m.mat)
    bowl.data.materials.append(inside.mat)
    # The original shell has 264 quads per ring; section 3 starts the rolled rim.
    bowl.data.polygons.foreach_set("material_index", [1 if f.index < 96*264 else 2 for f in bowl.data.polygons])


def beauty(scene, stem):
    output = HERE / f"{PREFIX}{stem}-coverage.exr"
    if output.exists() and all((HERE / f"{PREFIX}{stem}-{key}.png").exists() for key in ("fruit", "ceramic")):
        return
    group = bpy.data.node_groups.new("Export beauty and peel coverage", "CompositorNodeTree")
    scene.compositing_node_group = group
    layers = group.nodes.new("CompositorNodeRLayers")
    layers.layer = bpy.context.view_layer.name
    file = group.nodes.new("CompositorNodeOutputFile")
    file.directory = str(HERE)
    file.file_name = output.stem
    file.format.file_format = "OPEN_EXR_MULTILAYER"
    file.format.color_depth = "16"
    file.file_output_items.clear()
    pack = group.nodes.new("CompositorNodeCombineColor")
    for source, dest in (("Peel", "Red"), ("Foliage", "Green"),
                         ("Brush transfer", "Blue"), ("Painted tile", "Blue"),
                         ("Paint density", "Blue")):
        if source in layers.outputs:
            group.links.new(layers.outputs[source], pack.inputs[dest])
    file.file_output_items.new("RGBA", "Coverage")
    group.links.new(pack.outputs[0], file.inputs["Coverage"])
    bpy.ops.render.render()
    result = bpy.data.images["Render Result"]
    ceramic_exposure = {"bowl-check": .54, "bowl-check-v4": 1.55,
                        "bowl-check-v5": 2.19, "bowl-check-v6": 2.19}.get(stem, .24)
    for key, look, ev in (("ceramic", "AgX - Medium High Contrast", ceramic_exposure), ("fruit", "None", .49)):
        scene.view_settings.look, scene.view_settings.exposure = look, ev
        result.save_render(str(HERE / f"{PREFIX}{stem}-{key}.png"), scene=scene)
    scene.view_settings.look, scene.view_settings.exposure = "AgX - Medium High Contrast", .24
    if not output.exists():
        raise FileNotFoundError(output)
    scene.compositing_node_group = None
    bpy.data.node_groups.remove(group)


def shadow(scene, bowl):
    path = HERE / f"{PREFIX}bowl-catcher.png"
    if path.exists():
        return
    floor_z = min(v.co.z for v in bowl.data.vertices) - .0004
    for ob in scene.objects:
        if ob.type == "MESH":
            ob.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, floor_z))
    catcher = bpy.context.object
    catcher.is_shadow_catcher = True
    floor = r3["Material"]("Neutral shadow catcher", .9, .22)
    floor.prop("Base Color", (.45, .45, .45, 1))
    catcher.data.materials.append(floor.mat)
    scene.render.use_border = True
    scene.render.use_crop_to_border = False
    scene.render.border_min_x, scene.render.border_max_x = 0, .98
    scene.render.border_min_y, scene.render.border_max_y = 0, .55
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


scene, bowl, plain = setup()
if "plain" in ARGS or "both" in ARGS:
    beauty(scene, "bowl-plain-v2")
if "check" in ARGS or "both" in ARGS:
    checked_glaze(bowl)
    beauty(scene, "bowl-check")
if "shadow" in ARGS:
    # Both variants have identical geometry; the neutral shadow pass is shared.
    shadow(scene, bowl)
