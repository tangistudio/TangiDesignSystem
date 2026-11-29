import bisect
import math
from pathlib import Path
import random
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_wall import HERE, WALL_Y, Material, mesh
from render_mic import rgb


SIZE = (6000, 5250)
WIDTH = 2.85
THICKNESS = .266
MOUNT = Vector((.10, WALL_Y-.012, 1.55))
# Original soft outline in a local drawing grid, clockwise from the left shoulder.
OUTLINE = (
    (0, 165), (6, 125), (31, 82), (70, 47), (119, 22), (179, 6),
    (241, 1), (296, 10), (346, 35), (384, 74), (406, 120), (412, 170),
    (403, 218), (379, 252), (344, 275), (294, 288), (232, 292),
    (201, 299), (177, 323), (147, 345), (113, 354), (94, 348),
    (94, 336), (106, 306), (108, 281), (86, 267), (56, 254), (29, 236),
    (9, 204),
)


def contour():
    points = [Vector(((x-216)*WIDTH/412, (153-y)*WIDTH/412)) for x,y in OUTLINE]
    samples = []
    for i, b in enumerate(points):
        a,c,d = points[i-1],points[(i+1)%len(points)],points[(i+2)%len(points)]
        for step in range(12):
            t = step/12
            p = .5 * ((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3)
            samples.append(p)
    return samples


def felt(pigment):
    m = Material("Lilac wool felt | needle-punched fibre", .93, .10)
    m.prop("Sheen Weight", .025)
    m.prop("Sheen Roughness", 1.0)
    cloud = m.noise(10.0, 3.2, .70)
    fuzz = m.noise(221, 2.4, .71)
    warp = m.noise(33, 2.1, .66, output="Color")
    twist = m.nodes.new("ShaderNodeVectorMath")
    twist.operation = "MULTIPLY_ADD"
    m.val(twist.inputs[0], warp)
    twist.inputs[1].default_value = (.085,.06,.085)
    m.val(twist.inputs[2], m.xyz)
    filaments = m.noise(339, 2.1, .61, twist.outputs[0])
    pigment_field = m.weighted([(cloud,.21),(fuzz,.31),(filaments,.48)])
    base = rgb(pigment)
    ramp = m.nodes.new("ShaderNodeValToRGB")
    for stop, position, gain in zip(
        ramp.color_ramp.elements, (.14, .86), (.68, 1.35), strict=True
    ):
        stop.position = position
        stop.color = (*(c*gain for c in base), 1.0)
    m.val(ramp.inputs[0], pigment_field)
    m.prop("Base Color", ramp.outputs[0])
    m.relief([(cloud,.29,.010), (fuzz,.30,.003), (filaments,.21,.0018)])
    return m.mat


def panel(material):
    perimeter = contour()
    front = [j*.78/16 for j in range(1,17)]
    front += [.78+.22*math.sin(math.pi*j/40) for j in range(1,21)]
    profile = [(r, 1) for r in front] + [(r,-1) for r in reversed(front[:-1])]
    n = len(perimeter)
    verts = []
    for r, side in profile:
        for i, p in enumerate(perimeter):
            angle = i*math.tau/n
            boundary = 1+.0017*math.sin(13*angle)+.0015*math.sin(21*angle+1)
            x,z = p*r*boundary
            rounded = math.sqrt(max(0, 1-(max(0,r-.78)/.22)**2))
            crown = .009*math.cos(3*x+2*z)*math.sin(5*z-2*x) + .005*math.sin(9*x+6*z)
            depth = THICKNESS*(.51+.49*side*rounded) + (crown*rounded if side > 0 else 0)
            verts.append(MOUNT + Vector((x,-depth,z)))
    front_center = len(verts)
    verts.extend([MOUNT+Vector((0,-THICKNESS,0)), MOUNT+Vector((0,-THICKNESS*.02,0))])
    faces = [(front_center, (i+1)%n, i) for i in range(n)]
    for j in range(len(profile)-1):
        a = j*n
        faces.extend((a+i,a+(i+1)%n,a+n+(i+1)%n,a+n+i) for i in range(n))
    end = n*(len(profile)-1)
    faces.extend((front_center+1,end+i,end+(i+1)%n) for i in range(n))
    ob = mesh("Needle-felted speech bubble | rolled edge and soft tail", verts, faces, material)
    for poly in ob.data.polygons:
        poly.use_smooth = True
    return ob


def fibre_pile(body, pigment):
    data = body.data
    data.calc_loop_triangles()
    points, weights = [], []
    total = 0.0
    for tri in data.loop_triangles:
        if tri.normal.y > .18:
            continue
        total += tri.area
        points.append((tri.vertices[:],tri.normal.copy()))
        weights.append(total)
    strands = bpy.data.curves.new("Wool pile | short curled fibres", "CURVE")
    strands.dimensions, strands.resolution_u = "3D", 1
    strands.bevel_depth, strands.bevel_resolution = .00043, 0
    for i, mult in enumerate((.52,.68,.84,1.00,1.14,1.29,1.46)):
        m = Material(f"Individual wool fibres {i+1}", .95, .055)
        m.prop("Base Color", (*(v*mult for v in rgb(pigment)), 1.0))
        strands.materials.append(m.mat)
    rng = random.Random(1317)
    for _ in range(51000):
        ids, n = points[bisect.bisect_left(weights, rng.random()*total)]
        a,b,c = (data.vertices[i].co for i in ids)
        u,v = rng.random(),rng.random()
        if u+v > 1:
            u,v = 1-u,1-v
        p = a+u*(b-a)+v*(c-a)
        t = n.cross(Vector((rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-1,1)))).normalized()
        curl = t.cross(n)
        length = rng.uniform(.0028,.0095)
        h = rng.uniform(.0010,.0029) * (1.45 if abs(n.y) < .64 else 1.0)
        s = strands.splines.new("POLY")
        s.points.add(3)
        s.material_index = rng.choices(range(7), (1,4,10,9,10,4,1))[0]
        radii = (.72,1.0,.76,.29)
        for j, point in enumerate(s.points):
            f = j/3
            loc = p+t*(length*f)+n*(h*math.sin(math.pi*f*.82)-.00075)+curl*(length*.24*f*f)
            point.co, point.radius = (*loc, 1.0), radii[j]
    ob = bpy.data.objects.new("Fine loose wool fibres", strands)
    bpy.context.collection.objects.link(ob)
    return ob


def main():
    args = sys.argv[sys.argv.index("--")+1:]
    proof = "proof" in args
    color = "6947c9"
    scene = bpy.context.scene
    scene.name = "Tangi Room | Wall-mounted felt bubble"
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = .113
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for d in prefs.devices:
        d.use = d.type == "METAL"
    if not any(d.use for d in prefs.devices):
        raise RuntimeError("The Metal device used in the approved room is unavailable")
    scene.cycles.device = "GPU"
    scene.cycles.samples = 36 if proof else 96
    scene.cycles.adaptive_threshold = .012 if proof else .009
    scene.render.resolution_x, scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 25 if proof else 100
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.compression = 42
    wall = bpy.data.objects["Room wall | uninterrupted lime plaster"]
    wall.visible_camera = False
    bpy.data.collections["Room rig | Shared window and foliage gobo"].hide_render = True
    camera = scene.camera
    anchor = MOUNT+Vector((-.10,-.13,-.13))
    uv = world_to_camera_view(scene,camera,anchor)
    camera.data.shift_y += (uv.y-.516)*SIZE[1]/SIZE[0]
    comp = scene.compositing_node_group
    separate = next(n for n in comp.nodes if n.type == "SEPARATE_COLOR")
    combine = next(n for n in comp.nodes if n.type == "COMBINE_COLOR")
    comp.links.new(separate.outputs["Alpha"], combine.inputs["Alpha"])

    body = panel(felt(color))
    pile = fibre_pile(body,color)
    dest = HERE/("proof" if proof else "masters")
    scene.render.filepath = "//bubble.png"
    if not proof:
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-room-bubble.blend"))
    if "shadow-only" not in args:
        scene.render.filepath = str(dest/"bubble.png")
        bpy.ops.render.render(write_still=True)
    if "beauty-only" in args:
        return
    scene.compositing_node_group = None
    wall.visible_camera = True
    wall.is_shadow_catcher = True
    body.visible_camera = False
    pile.visible_camera = False
    scene.render.filepath = str(dest/"bubble-catcher.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
