import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "retro-mic"))
from render_mic import Material, SIZE, configure, mesh, pixel

SCREEN = (1368, 1908, 4632, 3948)
FLOOR = 0.0
RIGHT = Vector((1, 0, 0))
Z = Vector((0, 0, 1))


def clay(name, palette, roughness, grain, charcoal=False):
    material = Material(name, roughness, .23)
    fine = material.noise(176, 2.2, .61)
    cloud = material.noise(34, 2.4, .58)
    pigment = material.weighted([(fine, .82), (cloud, .18)])
    material.prop("Base Color", material.ramp(pigment, [
        (.14, palette[0]), (.50, palette[1]), (.86, palette[2]),
    ]))
    material.prop("Roughness", material.op("ADD", roughness - .045,
                                           material.op("MULTIPLY", fine, .09)))
    material.relief([(cloud, .12, grain * 1.4), (fine, .26, grain)])
    if charcoal:
        coverage = material.nodes.new("ShaderNodeOutputAOV")
        coverage.aov_name = "Charcoal"
        coverage.inputs["Value"].default_value = 1
    return material.mat


def ring(width, height, radius):
    for sx, sy, angle in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(13):
            theta = math.radians(angle + 90 * i / 12)
            yield (sx * (width / 2 - radius) + radius * math.cos(theta),
                   sy * (height / 2 - radius) + radius * math.sin(theta))


def slab(name, width, height, radius, depth, roll, origin, up, normal, material,
         taper=0):
    # Parallel cap faces with a small circular roll around a rounded rectangle.
    # A gentle plan-view taper preserves the reference silhouette under orthographic projection.
    verts = []
    for direction, angles in ((-1, reversed(range(7))), (1, range(7))):
        for i in angles:
            theta = math.pi * i / 12
            inset = roll * (1 - math.cos(theta))
            z = direction * (depth / 2 - roll + roll * math.sin(theta))
            for x, y in ring(width - 2*inset, height - 2*inset, max(.001, radius-inset)):
                p = origin + RIGHT * (x * (1 - taper * 2 * y / height)) + up*y + normal*z
                verts.append(p)
    count = 52
    faces = [tuple(reversed(range(count)))]
    for a in range(0, len(verts)-count, count):
        faces.extend((a+i, a+(i+1) % count, a+count+(i+1) % count, a+count+i)
                     for i in range(count))
    faces.append(tuple(range(len(verts)-count, len(verts))))
    ob = mesh(name, verts, faces, material)
    for face in ob.data.polygons[1:-1]:
        face.use_smooth = True
    return ob


def screen_point(scene, x, y, anchor):
    basis = scene.camera.rotation_euler.to_matrix()
    up = basis @ Vector((0, 1, 0))
    px, py = pixel(scene, anchor)
    unit = scene.camera.data.ortho_scale / SIZE[0]
    return anchor + (x-px)*unit*RIGHT + (py-y)*unit*up


def laptop(scene):
    cream = clay("Warm cream / soft clay grain", ("efe0cb", "fff0dc", "fff5e7"), .55, .0028)
    underside = clay("Warm cream / underside", ("e5d4bd", "f7e7d2", "fbefdd"), .58, .0019)
    dark = clay("Warm charcoal / matte bezel", ("3d332b", "51443a", "615247"), .68, .00135, True)
    key_mat = clay("Warm charcoal / rounded keycaps", ("372d25", "493c33", "574a41"), .67, .0014, True)
    well = clay("Warm biscuit / keyboard recess", ("aa9883", "c4ae96", "dfcbb1"), .68, .0011)
    rim = clay("Trackpad / fine recessed seam", ("c1ab90", "d7c3a9", "ead9c3"), .68, .001)
    touch = clay("Trackpad / lighter cream", ("f8ead8", "fff5e6", "fff9ef"), .63, .002)

    def deck(name, w, h, radius, depth, roll, x, y, z, mat, taper=0):
        return slab(name, w, h, radius, depth, roll, Vector((x,y,z)),
                    Vector((0,1,0)), Z, mat, taper)

    deck("Softly rounded cream unibody", 2.665, 2.240, .091, .102, .028,
         0, .057, .065, cream, .091)
    deck("Inset lower cover", 2.611, 2.186, .088, .023, .009,
         0, .057, .019, underside, .090)
    for x in (-1.10, 1.10):
        for y in (-.77, .87):
            deck("Flush silicone foot", .19, .15, .043, .013, .004,
                 x, y, .0065, well)

    deck("Inset keyboard bed", 2.237, .998, .040, .012, .005,
         0, .511, .115, well, .039)
    rows = (
        (1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1),
        (1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.56),
        (1.35, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.21),
        (1.58, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.98),
        (2.12, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.44),
        (1.12, 1.08, 1.08, 1.20, 5.52, 1.2, 1.04, 1, 1, 1.12),
    )
    for row, units in enumerate(rows):
        width, gap = 2.090 + .029 * row, .013
        step = (width - (len(units)-1)*gap) / sum(units)
        x = -width/2
        for col, weight in enumerate(units):
            key_width = step*weight
            deck(f"Key {row+1}.{col+1}", key_width, .133 if row else .112, .029,
                 .022, .009, x+key_width/2, .924 - .164*row, .127, key_mat)
            x += key_width+gap

    deck("Trackpad hairline", .990, .720, .046, .008, .003,
         0, -.392, .115, rim, .041)
    deck("Inset lighter cream trackpad", .975, .705, .042, .006, .0025,
         0, -.392, .118, touch, .041)
    deck("Hidden hinge barrel", 2.190, .094, .046, .044, .017,
         0, 1.110, .118, dark)

    basis = scene.camera.rotation_euler.to_matrix()
    up, normal = basis @ Vector((0,1,0)), basis @ Z
    x0, y0, x1, y1 = SCREEN
    unit = scene.camera.data.ortho_scale / SIZE[0]
    width, height = (x1-x0)*unit, (y1-y0)*unit
    center = screen_point(scene, (x0+x1)/2, (y0+y1)/2, Vector((0,1.097,.125)))
    slab("Thin cream lid shell", width+.205, height+.181, .082, .058, .018,
         center - normal*.042, up, normal, cream)
    slab("Warm charcoal display bezel", width+.165, height+.151, .068, .016, .0065,
         center - normal*.010, up, normal, dark)

    screen = bpy.data.materials.new("Unlit screen - exact green applied after AgX on export")
    screen.use_nodes = True
    screen.diffuse_color = (0,1,0,1)
    screen.node_tree.nodes.clear()
    output = screen.node_tree.nodes.new("ShaderNodeOutputMaterial")
    flat = screen.node_tree.nodes.new("ShaderNodeEmission")
    flat.inputs["Color"].default_value = (.020,.016,.013,1)
    path = screen.node_tree.nodes.new("ShaderNodeLightPath")
    screen.node_tree.links.new(path.outputs["Is Camera Ray"], flat.inputs["Strength"])
    screen.node_tree.links.new(flat.outputs[0], output.inputs["Surface"])
    points = [center + RIGHT*x + up*y for x,y in (
        (-width/2,height/2), (width/2,height/2),
        (width/2,-height/2), (-width/2,-height/2),
    )]
    mesh("16:10 pixel-registered unlit display", points, [(3,2,1,0)], screen)
    assert all(abs(a-b) < .02 for point, expected in zip(
        points, ((x0,y0),(x1,y0),(x1,y1),(x0,y1)), strict=True
    ) for a,b in zip(pixel(scene,point),expected,strict=True))


def render_beauty(scene, dest):
    layer = bpy.context.view_layer
    aov = layer.aovs.add()
    aov.name, aov.type = "Charcoal", "VALUE"
    comp = bpy.data.node_groups.new("Charcoal coverage for display grade", "CompositorNodeTree")
    scene.compositing_node_group = comp
    source = comp.nodes.new("CompositorNodeRLayers")
    source.layer = layer.name
    pack = comp.nodes.new("CompositorNodeCombineColor")
    comp.links.new(source.outputs["Charcoal"], pack.inputs["Red"])
    out = comp.nodes.new("CompositorNodeOutputFile")
    out.directory, out.file_name = str(dest), "coverage"
    out.format.file_format = "OPEN_EXR_MULTILAYER"
    out.format.color_depth = "16"
    out.file_output_items.clear()
    out.file_output_items.new("RGBA", "Coverage")
    comp.links.new(pack.outputs[0], out.inputs["Coverage"])
    bpy.ops.render.render()
    bpy.data.images["Render Result"].save_render(str(dest / "beauty.png"), scene=scene)
    scene.compositing_node_group = None


def main():
    proof = "proof" in sys.argv[sys.argv.index("--") + 1:]
    dest = HERE / ("proof" if proof else "native")
    dest.mkdir(exist_ok=True)
    scene = configure()
    bpy.context.view_layer.update()
    laptop(scene)
    scene.render.resolution_percentage = 20 if proof else 100
    scene.cycles.samples = 32 if proof else 96
    scene.cycles.adaptive_threshold = .016 if proof else .009
    scene.render.filepath = str(dest / "beauty.png")
    if not proof:
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE / "laptop.blend"))
    if "shadow-only" not in sys.argv[sys.argv.index("--") + 1:]:
        render_beauty(scene, dest)
    if "beauty-only" in sys.argv[sys.argv.index("--") + 1:]:
        return
    for obj in scene.objects:
        if obj.type == "MESH":
            obj.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,FLOOR-.0005))
    catcher = bpy.context.object
    catcher.name = "Neutral Cycles shadow catcher"
    catcher.is_shadow_catcher = True
    neutral = Material("Neutral ground for shadow pass", .9, .22)
    neutral.prop("Base Color", (.45,.45,.45,1))
    catcher.data.materials.append(neutral.mat)
    scene.render.use_border = True
    scene.render.use_crop_to_border = False
    scene.render.border_min_y, scene.render.border_max_y = 0, .43
    scene.render.filepath = str(dest / "catcher.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
