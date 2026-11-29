import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "round-2"))
import render_round2 as r2


r1 = r2.r1
S = .596 / 358
GROUND = Vector((.24, 0, 0))
X0, Y0 = 452, 1879
BASIS = Matrix((r2.RIGHT, r2.AXIS, r2.UP)).transposed().to_4x4()


def point(x, y, depth=0):
    return GROUND + S*(x-X0)*r2.RIGHT + S*(Y0-y)*r2.UP + depth*r2.AXIS


def gold():
    m = r1.Material("Blueprint gold | directional satin", .30, .26)
    m.prop("Metallic", 1.0)
    m.prop("Anisotropic", .78)
    uv = m.nodes.new("ShaderNodeUVMap")
    uv.uv_map = "Brush direction"
    tangent = m.nodes.new("ShaderNodeTangent")
    tangent.direction_type, tangent.uv_map = "UV_MAP", uv.uv_map
    m.prop("Tangent", tangent.outputs[0])

    def brushed(scale, detail):
        axes = m.nodes.new("ShaderNodeVectorMath")
        axes.operation = "MULTIPLY"
        m.val(axes.inputs[0], uv.outputs[0])
        axes.inputs[1].default_value = scale
        return m.noise(1, detail, .57, axes.outputs[0])

    lines = brushed((34, 375, 1), 2.3)
    hairs = brushed((81, 710, 1), 1.3)
    scratch = m.ramp(brushed((58, 443, 1), 1.1), [(.62, 0), (.81, 1)])
    patina = m.noise(15, 2.3, .61)
    tint = m.weighted([(lines,.46), (hairs,.22), (patina,.32), (scratch,-.10)])
    m.prop("Base Color", m.ramp(tint, [
        (.23,"aa813c"), (.48,"e6bc6d"), (.71,"f4d794")]))
    m.prop("Roughness", m.weighted([(1,.235),(lines,.083),(hairs,.043),(scratch,.029)]))
    m.relief([(lines,.42,.0018),(hairs,.39,.00108),(scratch,.25,.00066)])
    return m.mat


def capsule_profile(radius, height, bottom, top):
    a = [(max(.00025, radius*math.sin(math.pi*i/64)),
          bottom*(1-math.cos(math.pi*i/64))) for i in range(33)]
    return a + [(r,height-(z/bottom)*top) for r,z in reversed(a)]


def slots():
    verts, faces = [], []
    for row in range(8):
        z = S*(1325-(300+71*row))
        for side in (-1, 1):
            low, high = ((-.307,-.043) if side < 0 else (.013,.307))
            r = .029
            ring = []
            for center, start in ((high-r,-math.pi/2), (low+r,math.pi/2)):
                ring.extend((center+r*math.cos(start+math.pi*k/20),
                             z+r*math.sin(start+math.pi*k/20)) for k in range(21))
            n, p = len(ring), len(verts)
            for y in (-.43,.43):
                verts.extend((x,y,zz-.025*(abs(x)/.298)**2) for x,zz in ring)
            faces.extend((p+i,p+(i+1)%n,p+(i+1)%n+n,p+i+n) for i in range(n))
            faces.extend((tuple(p+i for i in reversed(range(n))),tuple(p+n+i for i in range(n))))
    return r1.obmesh("Blueprint's eight double vent rows",verts,faces)


def head(mat):
    height = S*(1325-123)
    profile = capsule_profile(.298, height, S*155, S*180)
    shell = r1.lathe("Capsule | blueprint silhouette", profile, mat)
    cavity = r1.lathe("Shell cavity", [(max(.00025,r-.021),.027+z*(height-.054)/height)
                                      for r,z in profile], mat)
    r1.subtract(shell, cavity)
    r1.subtract(shell, slots())
    r1.bevel(shell, .004, 3)
    cloth = r1.Material("Subdued warm acoustic fabric", .81, .21)
    grain = cloth.noise(270, 2, .58)
    cloth.prop("Base Color", cloth.ramp(grain, [(.17,"332719"),(.87,"6b5231")]))
    cloth.relief([(grain,.31,.0012)])
    core = r1.lathe("Recessed acoustic fabric",
                    [(max(.00025,r-.038),.050+z*(height-.1)/height) for r,z in profile],cloth.mat)
    r2.lathe_brush(shell)
    transform = Matrix.Translation(point(460.5,1325,.115)) @ BASIS
    return [shell,core], transform


def trace(points):
    vertices = r2.rounded_path(points[0], points[1:])
    return [v.to_2d() for v in vertices[:-1]]


def extrude_trace(name, outline, depths, mat):
    n = len(outline)
    verts = [point(x,y,depth) for depth in depths for x,y in outline]
    faces = [(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
    faces += [tuple(reversed(range(n))),tuple(n+j for j in range(n))]
    obj = r1.obmesh(name, verts, faces)
    obj.data.materials.append(mat)
    uv = obj.data.uv_layers.new(name="Brush direction")
    for face in obj.data.polygons:
        for i in face.loop_indices:
            co = obj.data.vertices[obj.data.loops[i].vertex_index].co - GROUND
            uv.data[i].uv = (co.dot(r2.UP), co.dot(r2.RIGHT))
    return r1.bevel(obj,.013,5)


def stand(mat):
    near = trace([
        (281,748,0),
        ((281,940,0),(281,1190,0),(281,1321,0)),
        ((281,1397,0),(325,1454,0),(385,1455,0)),
        ((433,1456,0),(481,1460,0),(518,1441,0)),
        ((549,1421,0),(565,1384,0),(565,1339,0)),
        ((554,1375,0),(520,1392,0),(441,1397,0)),
        ((411,1399,0),(396,1370,0),(396,1321,0)),
        ((396,1114,0),(396,887,0),(396,748,0)),
        ((361,736,0),(311,738,0),(281,748,0)),
    ])
    far = trace([
        (461,904,0),
        ((461,1060,0),(461,1240,0),(461,1342,0)),
        ((498,1345,0),(534,1342,0),(565,1332,0)),
        ((565,1138,0),(565,987,0),(565,904,0)),
        ((531,899,0),(498,899,0),(461,904,0)),
    ])
    inside = trace([
        (388,1327,0),
        ((438,1349,0),(511,1347,0),(565,1327,0)),
        ((565,1373,0),(535,1413,0),(496,1414,0)),
        ((457,1415,0),(408,1405,0),(392,1384,0)),
        ((389,1365,0),(388,1342,0),(388,1327,0)),
    ])
    arm = extrude_trace("Straight front arm and curved U", near, (-.355,-.241), mat)
    back = extrude_trace("Far side of U | hidden behind upright capsule", far, (.424,.493), mat)
    cup = extrude_trace("Bridge under capsule", inside, (-.230,.450), mat)
    base = r1.lathe("Round disc | traced 2.08W", [
        (.545,.002),(.592,.008),(.609,.024),(.619,.044),(.619,.207),
        (.606,.218),(.580,.224),(.520,.226),(.210,.226)
    ], mat, sides=192)
    post = r1.lathe("Short post | traced 0.40W", [
        (.114,.275),(.120,.292),(.120,.728),(.114,.750)
    ], mat)
    post.location.x = point(434,1879).x
    collar = r1.lathe("Thin raised collar", [
        (.252,.224),(.266,.232),(.266,.262),(.252,.272),(.216,.276),(.120,.277)
    ], mat)
    collar.location.x = post.location.x
    base.location = GROUND
    pivot = point(344.3,732.3)
    bezel = r1.cylinder("Knob bezel",.140,.057,pivot-.360*r2.AXIS,-r2.AXIS,mat,.009)
    # Rings keep the radial UV on the flat face, rather than interpolating
    # opposing polar coordinates across a single large cap polygon.
    disc = r1.lathe("Concentric brushed flat face", [
        (.126,-.0085),(.130,-.003),(.130,.003),(.127,.007),(.123,.0085),
        (.104,.0085),(.082,.0085),(.060,.0085),(.038,.0085),(.017,.0085),(.001,.0085),
    ], mat)
    disc.rotation_mode = "QUATERNION"
    disc.rotation_quaternion = r1.Z.rotation_difference(-r2.AXIS)
    disc.location = pivot-.392*r2.AXIS
    for item in (base,collar,post,bezel,disc):
        r2.lathe_brush(item, around=item != post)
    return [back], [base,post,collar,arm,cup,bezel,disc]


def references(scene):
    scene.camera.data.show_background_images = True
    for name in ("upright","tilted"):
        path = HERE / f"camera-{name}.png"
        if not path.is_file():
            raise FileNotFoundError(path)
        image = scene.camera.data.background_images.new()
        image.image = bpy.data.images.load(str(path))
        image.image.pack()
        image.display_depth, image.frame_method, image.alpha = "BACK","FIT",.50
        image.show_background_image = name == "upright"


def main():
    scene = r1.configure()
    references(scene)
    r2.reflected_environment(scene)
    mat = gold()
    middle, world = head(mat)
    back, front = stand(mat)
    pivot = point(344.3,732.3)
    carrier = bpy.data.objects.new("Marked blueprint pivot",None)
    bpy.context.collection.objects.link(carrier)
    carrier.rotation_mode = "QUATERNION"
    carrier.location = pivot
    for obj in middle:
        obj.parent = carrier
        obj.matrix_basis = Matrix.Translation(-pivot) @ world @ obj.matrix_basis
    out = HERE / ("proof" if r1.PROOF else "native")
    out.mkdir(exist_ok=True)
    bpy.context.view_layer.update()
    coords = dict(canvas=list(r1.SIZE), near_knob_px=r1.pixel(scene,pivot),
                  axle_midpoint_px=r1.pixel(scene,pivot), preview_screen_degrees=28,
                  blueprint_origin_px=r1.pixel(scene,GROUND), units_per_blueprint_px=S)
    (out/"mic-pivot.json").write_text(json.dumps(coords,indent=2)+"\n")
    all_meshes = back+middle+front
    rotation = Quaternion(r2.AXIS,math.radians(28))

    def render(part, visible):
        dst = out/f"mic-{part}.png"
        if dst.exists():
            return
        for ob in all_meshes:
            ob.hide_render = ob not in visible
        scene.render.filepath = str(dst)
        bpy.ops.render.render(write_still=True)

    if r1.PROOF:
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"mic-round-3-blueprint.blend"))
        render("upright",all_meshes)
        carrier.rotation_quaternion = rotation
        scene.camera.data.background_images[0].show_background_image = False
        scene.camera.data.background_images[1].show_background_image = True
        render("tilted",all_meshes)
        carrier.rotation_quaternion = Quaternion(r2.AXIS,0)
        scene.render.resolution_percentage = 100
        scene.cycles.samples = 48
        scene.render.use_border = scene.render.use_crop_to_border = True
        for part,(x0,y0,x1,y1) in {
            "brush-arm":(2360,1490,3980,2150),
            "brush-base":(2400,4230,4250,4780),
        }.items():
            scene.render.border_min_x,scene.render.border_max_x = x0/6000,x1/6000
            scene.render.border_min_y,scene.render.border_max_y = 1-y1/5250,1-y0/5250
            render(part,all_meshes)
        return
    if "approved" not in r1.ARGS:
        raise RuntimeError("The native renders require blueprint proof approval.")
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"mic-round-3.blend"))
    render("back",back)
    render("capsule",middle)
    render("front",front)
    carrier.rotation_quaternion = rotation
    render("preview",all_meshes)
    carrier.rotation_quaternion = Quaternion(r2.AXIS,0)
    for ob in all_meshes:
        ob.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=200)
    catcher = bpy.context.object
    catcher.is_shadow_catcher = True
    neutral = r1.Material("Neutral Cycles shadow catcher", .9, .22)
    neutral.prop("Base Color",(.45,.45,.45,1))
    catcher.data.materials.append(neutral.mat)
    scene.render.use_border = True
    scene.render.use_crop_to_border = False
    scene.render.border_min_y, scene.render.border_max_y = 0,.66
    render("shadow",all_meshes)


if __name__ == "__main__":
    main()
