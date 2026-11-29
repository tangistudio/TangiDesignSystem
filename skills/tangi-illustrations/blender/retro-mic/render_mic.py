import ast
import json
import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Quaternion, Vector


HERE = Path(__file__).resolve().parent
RECIPE = HERE.parent / "soft-a/sunny.py"
ARGS = sys.argv[sys.argv.index("--") + 1:]
PROOF = "proof" in ARGS
SIZE = (6000, 5250)
RADIUS = .298
BOTTOM, TOP, PIVOT = .958, 2.963, 2.238
AXIS = Vector((math.sin(math.radians(13)), math.cos(math.radians(13)), 0))
CROSS = Vector((AXIS.y, -AXIS.x, 0))
Z = Vector((0, 0, 1))
ORIGIN = Vector((.24, 0, 0))

tree = ast.parse(RECIPE.read_text(), filename=str(RECIPE))
tree.body = [node for node in tree.body if isinstance(
    node, (ast.Import, ast.ImportFrom, ast.ClassDef, ast.FunctionDef))]
recipe = {"__file__": str(RECIPE)}
exec(compile(tree, str(RECIPE), "exec"), recipe)
Material, rgb, lamp = (recipe[k] for k in ("Material", "rgb", "lamp"))


def mesh(name, verts, faces, mat=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    if mat:
        data.materials.append(mat)
    return obj


def obmesh(name, verts, faces):
    obj = mesh(name, verts, faces)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    obj.select_set(False)
    return obj


def bevel(obj, width, segments=4):
    m = obj.modifiers.new("Soft machined edges", "BEVEL")
    m.width, m.segments = width, segments
    m.limit_method = "ANGLE"
    m.angle_limit = .35
    m.harden_normals = True
    return obj


def lathe(name, profile, mat, sides=160):
    verts, faces = [], []
    for r, h in profile:
        verts.extend((r*math.cos(t*math.tau/sides), r*math.sin(t*math.tau/sides), h)
                     for t in range(sides))
    for i in range(len(profile)-1):
        k = i*sides
        faces.extend((k+j, k+(j+1)%sides, k+(j+1)%sides+sides, k+j+sides)
                     for j in range(sides))
    faces.extend((tuple(reversed(range(sides))), tuple((len(profile)-1)*sides+j for j in range(sides))))
    obj = mesh(name, verts, faces, mat)
    for f in obj.data.polygons[:-2]:
        f.use_smooth = True
    return obj


def capsule_profile(r, bottom, top, dome):
    lower = [(max(.00025, r*math.sin(math.pi*i/64)),
              bottom+dome*(1-math.cos(math.pi*i/64))) for i in range(33)]
    return lower + [(rr, top-(zz-bottom)) for rr, zz in reversed(lower)]


def subtract(obj, cutter):
    mod = obj.modifiers.new(cutter.name, "BOOLEAN")
    mod.operation, mod.solver, mod.object = "DIFFERENCE", "EXACT", cutter
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def gold(name, rough, metallic, palette, brush):
    m = Material(name, rough, .26)
    m.prop("Metallic", metallic)
    m.prop("Anisotropic", .24)
    m.prop("Coat Weight", .07)
    m.prop("Coat Roughness", .56)
    scale = m.nodes.new("ShaderNodeVectorMath")
    scale.operation = "MULTIPLY"
    m.val(scale.inputs[0], m.xyz)
    scale.inputs[1].default_value = brush
    hair = m.noise(1, 2.15, .55, scale.outputs["Vector"])
    fine = m.noise(285, 2, .61)
    variable = m.weighted([(hair,.31), (m.noise(15, 2.6),.42), (fine,.27)])
    m.prop("Base Color", m.ramp(variable, [(.12,palette[0]), (.50,palette[1]), (.88,palette[2])]))
    m.prop("Roughness", m.op("ADD", rough-.032, m.op("MULTIPLY", hair, .064)))
    m.relief([(hair, .29, .0012), (fine, .17, .00042)])
    return m.mat


def cylinder(name, radius, depth, center, axis, mat, edge):
    obj = lathe(name, [(radius,-depth/2), (radius,depth/2)], mat, 128)
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = Z.rotation_difference(Vector(axis))
    obj.location = center
    return bevel(obj, edge)


def vents():
    verts, faces = [], []
    for row in range(8):
        z = 2.668 - .116*row
        for side in (-1, 1):
            low, high = ((-.283,-.032) if side < 0 else (.032,.283))
            if side < 0 and row == 7:
                low = -.128
            r = .0285
            ring = []
            for center, start in ((high-r,-math.pi/2), (low+r,math.pi/2)):
                ring.extend((center+r*math.cos(start+math.pi*k/20),
                             z+r*math.sin(start+math.pi*k/20)) for k in range(21))
            n, k = len(ring), len(verts)
            for y in (-.43,.43):
                verts.extend((x,y,zz) for x,zz in ring)
            faces.extend((k+i,k+(i+1)%n,k+(i+1)%n+n,k+i+n) for i in range(n))
            faces.extend((tuple(k+i for i in reversed(range(n))),tuple(k+n+i for i in range(n))))
    return obmesh("Sixteen rounded horizontal vent cutters", verts, faces)


def head(glaze, trim):
    shell = lathe("Antique gold capsule", capsule_profile(RADIUS, BOTTOM, TOP, .276), glaze)
    liner = lathe("Capsule interior cut", capsule_profile(RADIUS-.025, BOTTOM+.025, TOP-.025, .252), glaze)
    subtract(shell, liner)
    subtract(shell, vents())
    bevel(shell, .0045, 3)
    cloth = Material("Warm dark acoustic cloth", .81, .21)
    weave = cloth.noise(335, 2, .58)
    cloth.prop("Base Color", cloth.ramp(weave, [(.18,"2d2117"), (.82,"5c422c")]))
    cloth.relief([(weave, .35, .0015)])
    core = lathe("Recessed acoustic cloth", capsule_profile(RADIUS-.048, BOTTOM+.05, TOP-.045, .231), cloth.mat)
    x = -.201
    y = -math.sqrt(RADIUS**2-x*x)
    axis = Vector((x,y,0)).normalized()
    center = Vector((x,y,1.850))
    screw = cylinder("Recessed slotted side screw", .032, .011, center+axis*.002, axis, trim, .003)
    bpy.ops.mesh.primitive_cube_add(size=1, location=center+axis*.009)
    nick = bpy.context.object
    nick.name = "Flathead slot"
    nick.scale = (.005, .051, .009)
    nick.rotation_euler = (axis.to_track_quat("Z", "Y") @ Quaternion(Z, .56)).to_euler()
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    subtract(screw, nick)
    return [shell,core,screw]


def yoke_segment(name, path, mat):
    verts, faces = [], []
    # Rounded rectangular stock, swept without a circular wire silhouette.
    corners = ((.046,.026,0),(-.046,.026,90),(-.046,-.026,180),(.046,-.026,270))
    ring = [(x+.011*math.cos(math.radians(a+i*15)),
             y+.011*math.sin(math.radians(a+i*15)))
            for x,y,a in corners for i in range(7)]
    n = len(ring)
    for i,(y,z) in enumerate(path):
        a = path[max(0,i-1)]
        b = path[min(len(path)-1,i+1)]
        dy, dz = b[0]-a[0], b[1]-a[1]
        length = math.hypot(dy,dz)
        normal = (-dz/length)*AXIS + (dy/length)*Z
        pos = y*AXIS + z*Z
        verts.extend(pos + u*CROSS + v*normal for u,v in ring)
    for i in range(len(path)-1):
        k = i*n
        faces.extend((k+j,k+(j+1)%n,k+(j+1)%n+n,k+j+n) for j in range(n))
    faces.extend((tuple(reversed(range(n))),tuple((len(path)-1)*n+j for j in range(n))))
    obj = obmesh(name, verts, faces)
    obj.data.materials.append(mat)
    for f in obj.data.polygons[:-2]:
        f.use_smooth = True
    return obj


def stand(body, trim):
    base = lathe("Heavy round base", [
        (.548,.002),(.570,.010),(.586,.031),(.593,.051),(.593,.160),
        (.587,.187),(.574,.205),(.542,.217),(.45,.223),(.208,.223)
    ], body)
    footing = lathe("Post foot and collar", [(.203,.215),(.218,.230),(.217,.249),(.206,.266),(.136,.274),
                                             (.128,.285),(.128,.331)], trim)
    post = lathe("Short thick post", [(.126,.264),(.132,.285),(.132,.680),(.146,.7),(.147,.725)], body)
    path = lambda s: [(s*(.278+.146*math.sin(math.pi*i/80)),
                       .740+.146*(1-math.cos(math.pi*i/80))) for i in range(41)]
    near_path = list(reversed(path(-1)+[(-.424, .964),(-.424, PIVOT)]))
    near_path += [(0,.740),(.278,.740)]
    near = yoke_segment("U-yoke bottom and front arm", near_path, body)
    far = yoke_segment("Far arm of U-yoke", [(.274,.740)]+path(1)+[(.424,.964),(.424,PIVOT)], body)
    groups = [[far], [base,footing,post,near]]
    for s, group in zip((1,-1),groups,strict=True):
        orientation = s*AXIS
        anchor = PIVOT*Z
        group.extend([
            cylinder("Axle bushing", .073, .157, anchor+orientation*.354, orientation, trim, .006),
            cylinder("Round pivot knob rim", .131, .064, anchor+orientation*.464, orientation, trim, .009),
            cylinder("Round brushed knob face", .109, .020, anchor+orientation*.500, orientation, body, .007),
        ])
    return groups


def configure():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    if any(d.type == "METAL" for d in prefs.devices):
        for device in prefs.devices:
            device.use = device.type == "METAL"
        scene.cycles.device = "GPU"
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.samples = 26 if PROOF else 96
    scene.cycles.adaptive_threshold = .021 if PROOF else .009
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces, scene.cycles.diffuse_bounces = 6, 3
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = .49
    scene.world = bpy.data.worlds.new("Approved warm world")
    scene.world.use_nodes = True
    ambient = scene.world.node_tree.nodes["Background"]
    ambient.inputs["Color"].default_value = (*rgb("fff2e4"),1)
    ambient.inputs["Strength"].default_value = .235
    lamp("Warm upper-right afternoon sunlight", "SUN", (4.8, -4.05, 5.4), (0, 0, 0), 3, "fff1d9", 18)
    lamp("Warm reflected fill", "AREA", (-3.1, -3.9, -.48), (0, 0, 0), 72, "ffdfc7", 5.1)
    lamp("Window ambient", "AREA", (1, 3.8, 4.8), (0, 0, 0), 57, "f6f1e7", 5)
    data = bpy.data.cameras.new("Approved 12.5 degree orthographic camera")
    data.type, data.ortho_scale = "ORTHO", 4.096851825714111
    camera = bpy.data.objects.new(data.name, data)
    bpy.context.collection.objects.link(camera)
    camera.location = (-.0003519654,-9.4729557,3.4725227)
    slope = math.radians(12.5)
    camera.rotation_euler = Vector((0,math.cos(slope),-math.sin(slope))).to_track_quat("-Z","Y").to_euler()
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 25 if PROOF else 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "16"
    scene.render.image_settings.compression = 45
    scene.render.film_transparent = True
    return scene


def pixel(scene, point):
    uv = world_to_camera_view(scene, scene.camera, point)
    return [round(uv.x*SIZE[0],5), round((1-uv.y)*SIZE[1],5)]


def tilt_on_screen(scene):
    up = scene.camera.rotation_euler.to_matrix() @ Vector((0,1,0))
    right = scene.camera.rotation_euler.to_matrix() @ Vector((1,0,0))
    low, high = 0, math.pi/3
    for _ in range(30):
        middle = (low+high)/2
        direction = Quaternion(AXIS,middle) @ Z
        if math.atan2(direction.dot(right),direction.dot(up)) < math.radians(28):
            low = middle
        else:
            high = middle
    return (low+high)/2


def main():
    scene = configure()
    body = gold("Satin antique gold with fine horizontal brush", .49, .43,
                ("cb9847","e9ba62","f7ce80"), (15,15,350))
    trim = gold("Antique gold machined hardware", .53, .43,
                ("b5823f","d4a557","ecbc76"), (95,95,320))
    middle = head(body, trim)
    back, front = stand(body, trim)
    pivot = PIVOT*Z + ORIGIN
    carrier = bpy.data.objects.new("Capsule pivot", None)
    bpy.context.collection.objects.link(carrier)
    carrier.location = pivot
    for ob in middle:
        ob.parent = carrier
        ob.location -= PIVOT*Z
    for ob in back + front:
        ob.location += ORIGIN
    out = HERE / ("proof" if PROOF else "native")
    out.mkdir(exist_ok=True)
    bpy.context.view_layer.update()
    rad = tilt_on_screen(scene)
    coordinates = dict(
        canvas=list(SIZE),
        near_knob_px=pixel(scene, pivot-.510*AXIS),
        far_knob_px=pixel(scene, pivot+.510*AXIS),
        axle_midpoint_px=pixel(scene,pivot),
        preview_screen_degrees=28,
        preview_axle_degrees=round(math.degrees(rad),6),
    )
    (out/"mic-pivot.json").write_text(json.dumps(coordinates,indent=2)+"\n")
    print(coordinates, flush=True)
    if not PROOF:
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"retro-desk-mic.blend"))
    all_meshes = back + middle + front

    def render(name, visible):
        if name not in ARGS and set(ARGS).intersection(("back","capsule","front","preview","shadow")):
            return
        dst = out/f"mic-{name}.png"
        if dst.exists():
            return
        for ob in all_meshes:
            ob.hide_render = ob not in visible
        scene.render.filepath = str(dst)
        bpy.ops.render.render(write_still=True)

    render("back", back)
    render("capsule", middle)
    render("front", front)
    carrier.rotation_mode = "QUATERNION"
    carrier.rotation_quaternion = Quaternion(AXIS,rad)
    render("preview", all_meshes)
    carrier.rotation_quaternion = Quaternion(AXIS,0)
    for ob in all_meshes:
        ob.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,0))
    catcher = bpy.context.object
    catcher.name = "Transparent Cycles shadow catcher"
    catcher.is_shadow_catcher = True
    floor = Material("Neutral shadow-catcher surface", .90, .22)
    floor.prop("Base Color", (.45,.45,.45,1))
    catcher.data.materials.append(floor.mat)
    scene.render.use_border = True
    scene.render.use_crop_to_border = False
    scene.render.border_min_y, scene.render.border_max_y = 0, .66
    render("shadow", all_meshes)


if __name__ == "__main__":
    main()
