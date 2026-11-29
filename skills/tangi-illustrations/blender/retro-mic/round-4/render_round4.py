import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "round-3"))
import render_round3 as r3

r1, r2 = r3.r1, r3.r2
S = r3.S
TOP, BOTTOM = 123, 1325
SEAM = TOP + .55 * (BOTTOM - TOP)
PIVOT_Y = TOP + .65 * (BOTTOM - TOP)
PIVOT = r3.point(344.3, PIVOT_Y)
TILT = Quaternion(r2.AXIS, math.radians(28))


def gold():
    m = r1.Material("Shared satin gold | brushed, lightly aged", .30, .26)
    m.prop("Metallic", 1.)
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
        axes.inputs[1].default_value = (*scale, 1)
        return m.noise(1, detail, .55, axes.outputs[0])

    satin = brushed((5, 107), 1.55)
    grain = brushed((26, 390), 1.6)
    scratches = m.ramp(brushed((15, 196), 1.1), [(.68, 0), (.79, 1)])
    patina = m.noise(15, 2.2, .60)
    tint = m.weighted([(satin,.40), (grain,.31), (patina,.29), (scratches,-.065)])
    m.prop("Base Color", m.ramp(tint, [
        (.23,"b08243"), (.48,"dfb875"), (.73,"f5d99e")]))
    m.prop("Roughness", m.weighted([(1,.259), (satin,.062), (grain,.038), (scratches,.032)]))
    m.relief([(satin,.20,.00096), (grain,.34,.00061), (scratches,.20,.00046)])
    return m.mat


def reflection_hdri(scene):
    width, height = 1536, 768
    azimuth = (0.5 - (np.arange(width) + .5) / width) * math.tau
    latitude = ((np.arange(height) + .5) / height - .5) * math.pi
    dx = np.cos(latitude[:, None]) * np.cos(azimuth)
    dy = np.cos(latitude[:, None]) * np.sin(azimuth)
    dz = np.broadcast_to(np.sin(latitude[:, None]), (height, width))
    directions = np.stack((dx, dy, dz), axis=-1).astype(np.float32)
    radiance = np.empty((height, width, 4), dtype=np.float32)
    radiance[:, :, :3] = np.asarray(r1.rgb("f1e2c6")) * .405
    radiance[:, :, 3] = 1.
    for direction, tint, sx, sz, energy in (
        ((.67,-.66,.47), "fff5de", .21, .66, 3.8),
        ((-.70,-.47,.21), "fff1dc", .33, .63, 1.69),
        ((.45,.64,.76), "fff4e0", .48, .48, 1.25),
        ((.08,-.32,-.94), "f3debc", .53, .42, .50),
    ):
        forward = Vector(direction).normalized()
        right = forward.cross(r1.Z).normalized()
        up = right.cross(forward).normalized()
        facing = directions @ np.asarray(forward, dtype=np.float32)
        x = (directions @ np.asarray(right, dtype=np.float32)) / sx
        z = (directions @ np.asarray(up, dtype=np.float32)) / sz
        lobe = np.exp(-.5*(x*x + z*z)) * np.clip(facing, 0, 1)**2 * energy
        radiance[:, :, :3] += lobe[:, :, None] * np.asarray(r1.rgb(tint))
    path = HERE / "warm-studio-reflection.exr"
    float_image = bpy.data.images.new("Warm studio radiance", width, height, float_buffer=True)
    float_image.colorspace_settings.name = "Linear Rec.709"
    float_image.pixels.foreach_set(radiance.ravel())
    float_image.file_format = "OPEN_EXR"
    float_image.filepath_raw = str(path)
    float_image.save()
    bpy.data.images.remove(float_image)
    image = bpy.data.images.load(str(path))
    image.pack()

    nodes, links = scene.world.node_tree.nodes, scene.world.node_tree.links
    original = nodes["Background"]
    environment = nodes.new("ShaderNodeTexEnvironment")
    environment.image = image
    environment.projection = "EQUIRECTANGULAR"
    studio = nodes.new("ShaderNodeBackground")
    links.new(environment.outputs["Color"], studio.inputs["Color"])
    ray = nodes.new("ShaderNodeLightPath")
    mix = nodes.new("ShaderNodeMixShader")
    links.new(ray.outputs["Is Glossy Ray"], mix.inputs[0])
    links.new(original.outputs[0], mix.inputs[1])
    links.new(studio.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], nodes["World Output"].inputs["Surface"])


def vent_cutters():
    verts, faces = [], []
    for row in range(7):
        z = S * (BOTTOM - (300 + 70 * row))
        for low, high in ((-.279,-.037), (.026,.279)):
            r = .028
            ring = []
            for center, start in ((high-r,-math.pi/2), (low+r,math.pi/2)):
                ring.extend((center+r*math.cos(start+math.pi*k/20),
                             z+r*math.sin(start+math.pi*k/20)) for k in range(21))
            n, p = len(ring), len(verts)
            for y in (-.43,.08):
                verts.extend((x,y,zz-.025*(abs(x)/.298)**2) for x,zz in ring)
            faces.extend((p+i,p+(i+1)%n,p+(i+1)%n+n,p+i+n) for i in range(n))
            faces.extend((tuple(p+i for i in reversed(range(n))),tuple(p+n+i for i in range(n))))
    return r1.obmesh("Seven double slot rows | grille only",verts,faces)


def capsule_uv(obj, height, bottom_dome, top_dome):
    uv = obj.data.uv_layers.new(name="Brush direction")
    for face in obj.data.polygons:
        indices = list(face.loop_indices)
        points = [obj.data.vertices[obj.data.loops[i].vertex_index].co for i in indices]
        angles = [math.atan2(v.y,v.x)/math.tau for v in points]
        if max(angles)-min(angles) > .5:
            angles = [a+1 if a<0 else a for a in angles]
        for i,v,a in zip(indices, points, angles, strict=True):
            radius = math.hypot(v.x,v.y)
            radial = .298 - radius
            along = v.z - .53 * radial if v.z < bottom_dome else v.z
            if v.z > height - top_dome:
                along += .53 * radial
            uv.data[i].uv = (1.87*a, along)


def capsule(mat):
    height, bottom_dome, top_dome = S*(BOTTOM-TOP), S*155, S*180
    seam = S * (BOTTOM-SEAM)
    profile = r3.capsule_profile(.298, height, bottom_dome, top_dome)
    body = r1.lathe("Solid lower 45% | plain gold", profile[:33] + [
        (.298,seam-.018), (.296,seam-.009), (.290,seam-.005),
    ], mat)
    grille = r1.lathe("Upper 55% | slotted gold grille", [
        (.290,seam+.005), (.297,seam+.010), (.298,seam+.017),
    ] + profile[33:], mat)
    cavity = r1.lathe("Hollow inside grille", [(.274,seam+.029)] + [
        (max(.00025,r-.021),z-.027) for r,z in profile[33:]
    ], mat)
    r1.subtract(grille, cavity)
    r1.subtract(grille, vent_cutters())
    r1.bevel(grille, .004, 3)
    ring = r1.lathe("Thin raised grille-to-body ring", [
        (.290,seam-.015),(.298,seam-.013),(.303,seam-.009),(.3045,seam-.005),
        (.3045,seam+.005),(.303,seam+.009),(.298,seam+.013),(.290,seam+.015)
    ], mat)
    cloth = r1.Material("Dark warm acoustic fabric", .81, .21)
    grain = cloth.noise(270, 2, .58)
    cloth.prop("Base Color", cloth.ramp(grain, [(.17,"282017"),(.87,"594124")]))
    cloth.relief([(grain,.31,.0012)])
    core = r1.lathe("Dark fabric recessed inside the grille", [(.258,seam+.033)] + [
        (max(.00025,r-.038),z-.052) for r,z in profile[33:]
    ], cloth.mat)
    for part in (body, grille, ring):
        capsule_uv(part, height, bottom_dome, top_dome)
    return [grille, ring, body, core], Matrix.Translation(r3.point(460.5,BOTTOM,.115)) @ r3.BASIS


def stand(mat):
    back, front = r3.stand(mat)
    arm, bezel, disc = front[3], front[-2], front[-1]
    shift = PIVOT_Y - 732.3
    for v in arm.data.vertices:
        y = 1879 - (v.co - r3.GROUND).dot(r2.UP) / S
        t = min(1., max(0., (1321 - y) / (1321 - 770)))
        v.co -= r2.UP * (S * shift * t)
    arm.data.update()
    for part in (bezel, disc):
        part.location -= S * shift * r2.UP
    hub = r1.cylinder("Pivot shoulder into solid capsule", .074, .338,
                      PIVOT-.196*r2.AXIS, -r2.AXIS, mat, .009)
    r2.lathe_brush(hub, around=True)
    # Keep the collar, base and U footprint from the traced stand.
    return back, front + [hub]


def main():
    if not r1.PROOF:
        raise RuntimeError("Round 4 is proof-only until the user approves.")
    scene = r1.configure()
    r3.references(scene)
    scene.camera.data.background_images[1].show_background_image = False
    reflection_hdri(scene)
    mat = gold()
    middle, world = capsule(mat)
    back, front = stand(mat)
    carrier = bpy.data.objects.new("Capsule pivot | 65% from top on solid body",None)
    bpy.context.collection.objects.link(carrier)
    carrier.location, carrier.rotation_mode = PIVOT, "QUATERNION"
    for obj in middle:
        obj.parent = carrier
        obj.matrix_basis = Matrix.Translation(-PIVOT) @ world @ obj.matrix_basis
    bpy.context.view_layer.update()
    near = r1.pixel(scene, PIVOT)
    knob = r1.pixel(scene, front[-2].location)
    assert math.dist(near, knob) < .01
    assert math.isclose((PIVOT_Y - TOP) / (BOTTOM - TOP), .65)
    assert all(obj.active_material == mat for obj in back + middle[:-1] + front)
    out = HERE / "proof"
    out.mkdir(exist_ok=True)
    (out/"mic-pivot.json").write_text(json.dumps({
        "canvas": list(r1.SIZE), "near_knob_px": near, "axle_midpoint_px": near,
        "preview_screen_degrees": 28, "origin": "top-left",
        "transform_origin_pct": [round(100*p/s, 8) for p,s in zip(near, r1.SIZE)],
        "layer_order": ["mic-shadow.png", "mic-back.png", "mic-capsule.png", "mic-front.png"],
    }, indent=2) + "\n")
    scene.cycles.samples = 64
    scene.cycles.adaptive_threshold = .012
    scene.render.resolution_percentage = 25
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"mic-round-4-proof.blend"))

    def render(part):
        scene.render.filepath = str(out/f"mic-{part}.png")
        bpy.ops.render.render(write_still=True)

    render("upright")
    carrier.rotation_quaternion = TILT
    render("tilted")
    carrier.rotation_quaternion = Quaternion(r2.AXIS, 0.)
    scene.render.resolution_percentage = 55
    scene.render.use_border = scene.render.use_crop_to_border = True
    for part, (x0,y0,x1,y1) in {
        "brush-knob": (2690,1580,3890,2700),
        "brush-base": (2500,3730,4330,4700),
    }.items():
        scene.render.border_min_x,scene.render.border_max_x = x0/6000,x1/6000
        scene.render.border_min_y,scene.render.border_max_y = 1-y1/5250,1-y0/5250
        render(part)


if __name__ == "__main__":
    main()
