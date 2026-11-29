import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / "round-4"))
import render_round4 as r4
from register_target import X0, Y0, SCALE, PIVOT, TOP, RING, BOTTOM

r1, r2, r3 = r4.r1, r4.r2, r4.r3
GROUND = Vector((.24,-.68,0))


def point(x, y, depth=0):
    return GROUND + SCALE*(x-X0)*r2.RIGHT + SCALE*(Y0-y)*r2.UP + depth*r2.AXIS


def traced_part(name, contour, depths, material):
    outline = r3.trace(contour)
    n = len(outline)
    verts = [point(x,y,depth) for depth in depths for x,y in outline]
    faces = [(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]
    faces += [tuple(reversed(range(n))),tuple(n+j for j in range(n))]
    obj = r1.obmesh(name, verts, faces)
    obj.data.materials.append(material)
    uv = obj.data.uv_layers.new(name="Brush direction")
    for face in obj.data.polygons:
        for i in face.loop_indices:
            co = obj.data.vertices[obj.data.loops[i].vertex_index].co - GROUND
            uv.data[i].uv = (co.dot(r2.UP), co.dot(r2.RIGHT))
    return r1.bevel(obj,.012,5)


def stand(material, pivot):
    near = traced_part("Long front arm and wide continuous U", [
        (382,652,0),
        ((381,740,0),(382,881,0),(382,936,0)),
        ((382,998,0),(415,1049,0),(472,1051,0)),
        ((510,1052,0),(536,1051,0),(550,1047,0)),
        ((575,1038,0),(587,1009,0),(591,972,0)),
        ((579,998,0),(552,1015,0),(513,1014,0)),
        ((478,1014,0),(460,989,0),(457,947,0)),
        ((456,877,0),(456,733,0),(456,653,0)),
        ((442,642,0),(401,642,0),(382,652,0)),
    ], (-.359,-.243), material)
    far = traced_part("Short far-side U end", [
        (517,923,0),
        ((516,934,0),(517,968,0),(518,998,0)),
        ((537,1001,0),(571,994,0),(588,984,0)),
        ((593,964,0),(592,936,0),(591,925,0)),
        ((590,916,0),(587,912,0),(579,911,0)),
        ((557,907,0),(536,908,0),(524,913,0)),
        ((519,915,0),(517,919,0),(517,923,0)),
    ], (.358,.435), material)
    bridge = traced_part("Inside sweep connecting the two U arms", [
        (457,968,0),
        ((487,980,0),(554,980,0),(591,968,0)),
        ((589,1004,0),(561,1032,0),(529,1034,0)),
        ((489,1037,0),(468,1020,0),(460,991,0)),
        ((458,984,0),(457,975,0),(457,968,0)),
    ], (-.241,.396), material)

    def lathe(name, profile, x, around=True):
        obj = r1.lathe(name, profile, material, sides=192)
        obj.location = GROUND + (x-X0)*SCALE*r2.RIGHT
        r2.lathe_brush(obj, around=around)
        return obj

    base = lathe("Target base | 2.26 capsule widths", [
        (.615,.001),(.664,.008),(.674,.022),(.677,.038),(.677,.241),
        (.673,.254),(.661,.266),(.638,.272),(.560,.273),(.225,.273),
    ], X0)
    collar = lathe("Thin raised collar", [
        (.251,.272),(.266,.276),(.271,.286),(.271,.303),
        (.262,.314),(.240,.320),(.126,.322),
    ], 496)
    post = lathe("Short thick post", [
        (.117,.316),(.127,.324),(.128,.339),(.128,.813),(.123,.835)
    ], 495, around=False)
    hub = r1.cylinder("Pivot shoulder into solid capsule", .074,.356,
                      pivot-.187*r2.AXIS,-r2.AXIS,material,.009)
    bezel = r1.cylinder("Left knob bezel",.137,.063,pivot-.362*r2.AXIS,-r2.AXIS,material,.010)
    disc = r1.lathe("Concentric-brushed knob face", [
        (.123,-.0085),(.130,-.003),(.130,.003),(.127,.007),(.123,.0085),
        (.104,.0085),(.082,.0085),(.060,.0085),(.038,.0085),(.017,.0085),(.001,.0085),
    ],material)
    disc.rotation_mode = "QUATERNION"
    disc.rotation_quaternion = r1.Z.rotation_difference(-r2.AXIS)
    disc.location = pivot-.398*r2.AXIS
    for part in (hub,bezel,disc):
        r2.lathe_brush(part, around=True)
    return [far], [base,collar,post,near,bridge,hub,bezel,disc]


def capsule(material):
    parts, _ = r4.capsule(material)
    old_seam = r4.S*(r4.BOTTOM-r4.SEAM)
    old_top = r4.S*(r4.BOTTOM-r4.TOP)
    seam, height = SCALE*(BOTTOM-RING), SCALE*(BOTTOM-TOP)
    for part in parts:
        for v in part.data.vertices:
            z = v.co.z
            if z < old_seam:
                v.co.z = z*seam/old_seam
            else:
                v.co.z = seam+(z-old_seam)*(height-seam)/(old_top-old_seam)
        part.data.update()
    return parts, Matrix.Translation(point(X0,BOTTOM,.115)) @ r3.BASIS


def references(scene):
    cam = scene.camera.data
    cam.background_images.clear()
    cam.show_background_images = True
    for name in ("upright", "tilted"):
        slot = cam.background_images.new()
        slot.image = bpy.data.images.load(str(HERE/f"target-{name}.png"))
        slot.image.pack()
        slot.display_depth, slot.frame_method, slot.alpha = "BACK","FIT",.50
        slot.show_background_image = name == "upright"


def main():
    if not r1.PROOF:
        raise RuntimeError("Round 5 native exports require approval of the preview.")
    bpy.ops.wm.open_mainfile(filepath=str(r4.HERE/"mic-round-4-proof.blend"))
    scene = bpy.context.scene
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    if any(d.use for d in prefs.devices):
        scene.cycles.device = "GPU"
    material = bpy.data.materials["Shared satin gold | brushed, lightly aged"]
    material.name = "Round 5 | shared satin gold, warmer yellow"
    base_socket = material.node_tree.nodes["Principled BSDF"].inputs["Base Color"]
    ramp = base_socket.links[0].from_node.color_ramp
    for swatch, hex_code in zip(ramp.elements, ("aa7b34","dfb86c","f7df9d"), strict=True):
        swatch.color = (*r1.rgb(hex_code), 1)
    for obj in list(scene.objects):
        if obj.type in {"MESH","EMPTY"}:
            bpy.data.objects.remove(obj,do_unlink=True)

    references(scene)
    pivot = point(*PIVOT)
    middle, world = capsule(material)
    back, front = stand(material,pivot)
    carrier = bpy.data.objects.new("Camera-axis pivot below the grille",None)
    bpy.context.collection.objects.link(carrier)
    carrier.location, carrier.rotation_mode = pivot, "QUATERNION"
    for obj in middle:
        obj.parent = carrier
        obj.matrix_basis = Matrix.Translation(-pivot) @ world @ obj.matrix_basis
    bpy.context.view_layer.update()
    knob = r1.pixel(scene,front[-1].location)
    assert math.dist(r1.pixel(scene,pivot),knob) < .01
    assert PIVOT[1] - .137/SCALE > RING + 5
    out = HERE/"proof"
    out.mkdir(exist_ok=True)
    (out/"mic-pivot.json").write_text(json.dumps({
        "canvas":list(r1.SIZE), "near_knob_px":knob, "axle_midpoint_px":knob,
        "origin":"top-left","preview_screen_degrees":28,
        "transform_origin_pct":[round(100*p/s,8) for p,s in zip(knob,r1.SIZE,strict=True)],
        "layer_order":["mic-shadow.png","mic-back.png","mic-capsule.png","mic-front.png"],
    },indent=2)+"\n")
    scene.cycles.samples = 64
    scene.cycles.adaptive_threshold = .012
    scene.render.resolution_percentage = 25
    scene.render.use_border = False
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"mic-round-5-target.blend"))
    for name in ("upright","tilted"):
        if name == "tilted":
            carrier.rotation_quaternion = r4.TILT
            scene.camera.data.background_images[0].show_background_image = False
            scene.camera.data.background_images[1].show_background_image = True
        scene.render.filepath = str(out/f"mic-{name}.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
