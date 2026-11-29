import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Quaternion, Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "option-1"))
import render_option1 as usb

r1, r2, r3, r4 = usb.r1, usb.r2, usb.r4.r3, usb.r4
BOTTOM, TOP, RADIUS = .815, 3.015, .312
HEIGHT = TOP - BOTTOM
SEAM = .45 * HEIGHT
PIVOT_Z = usb.PIVOT_Z
TURN = usb.TURN


def slot_cutter():
    vertices, faces = [], []
    for row in range(8):
        z = HEIGHT - .300 - .119*row
        for low, high in ((-.288,-.034), (.034,.288)):
            radius = .0275
            contour = []
            for center, angle in ((high-radius,-math.pi/2),(low+radius,math.pi/2)):
                contour.extend((center+radius*math.cos(angle+math.pi*i/20),
                                z+radius*math.sin(angle+math.pi*i/20)) for i in range(21))
            start, n = len(vertices), len(contour)
            for y in (-.400,.08):
                vertices.extend((x,y,h-.017*(x/RADIUS)**2) for x,h in contour)
            faces.extend((start+i,start+(i+1)%n,start+(i+1)%n+n,start+i+n) for i in range(n))
            faces.extend((tuple(start+i for i in reversed(range(n))),tuple(start+n+i for i in range(n))))
    return r1.obmesh("Sixteen rounded grille apertures", vertices, faces)


def capsule(gold):
    bottom_dome, top_dome = .274, .284
    profile = r3.capsule_profile(RADIUS, HEIGHT, bottom_dome, top_dome)
    body = r1.lathe("Plain solid lower body · 45%",profile[:33]+[
        (RADIUS,SEAM-.013),(.309,SEAM-.008),(.304,SEAM-.004),
    ],gold)
    grille = r1.lathe("Hollow slotted grille · 55%",[
        (.304,SEAM+.004),(.311,SEAM+.010),(RADIUS,SEAM+.016),
    ]+profile[33:],gold)
    cavity = r1.lathe("Inner cavity",[(.289,SEAM+.029)]+[
        (max(.0002,r-.021),z-.023) for r,z in profile[33:]
    ],gold)
    r1.subtract(grille,cavity)
    r1.subtract(grille,slot_cutter())
    r1.bevel(grille,.0036,4)
    ring = r1.lathe("Thin raised transition ring",[
        (.303,SEAM-.014),(.313,SEAM-.012),(.317,SEAM-.007),(.318,SEAM-.003),
        (.318,SEAM+.003),(.317,SEAM+.007),(.313,SEAM+.012),(.303,SEAM+.014),
    ],gold)
    r2.lathe_brush(ring,around=True)
    for part in (grille,body):
        r4.capsule_uv(part,HEIGHT,bottom_dome,top_dome)
        for loop in part.data.uv_layers["Brush direction"].data:
            circumferential, along = loop.uv
            loop.uv = (along,circumferential*.77)
    liner = r1.Material("Dark warm fabric recessed inside the grille",.88,.14)
    fibers = liner.noise(274,2,.62)
    liner.prop("Base Color",liner.ramp(fibers,[(.15,"281e15"),(.86,"594229")]))
    liner.relief([(fibers,.32,.001)])
    core = r1.lathe("Recessed grille liner",[(.270,SEAM+.024)]+[
        (max(.0002,r-.041),z-.046) for r,z in profile[33:]
    ],liner.mat)
    for part in (grille,ring,body,core):
        part.location.z = BOTTOM
    return grille,ring,body,core


def build():
    bpy.ops.wm.open_mainfile(filepath=str(usb.HERE/"usb-desk-mic-option-1.blend"))
    scene = bpy.context.scene
    stand = [obj for obj in scene.objects if obj.type == "MESH" and obj.parent is None]
    for obj in list(scene.objects):
        if obj.type == "EMPTY" or (obj.type == "MESH" and obj not in stand):
            bpy.data.objects.remove(obj,do_unlink=True)
    gold = bpy.data.objects["Heavy low round base"].active_material
    strip = bpy.data.objects["Perfectly mirrored continuous U-yoke"]
    caps = [bpy.data.objects[f"{side} side knob | identical geometry"] for side in ("Left","Right")]
    axles = [bpy.data.objects[f"{side} recessed pivot axle"] for side in ("Left","Right")]
    assert all(part.active_material == gold for part in stand)
    for v in strip.data.vertices:
        v.co.x *= .946
    strip.data.update()
    offset = TURN.to_quaternion() @ Vector((.024,0,0))
    for index, sign in enumerate((-1,1)):
        caps[index].location -= sign*offset
        axles[index].location -= sign*offset
        axles[index].scale.z *= .79
    assert caps[0].location.z == caps[1].location.z
    assert all(left.co == right.co for left,right in zip(caps[0].data.vertices,caps[1].data.vertices,strict=True))
    assert PIVOT_Z+.116 < BOTTOM+SEAM-.014
    positive = sorted(tuple(round(c,5) for c in v.co) for v in strip.data.vertices if v.co.x > 0)
    negative = sorted(tuple(round(c,5) for c in (-v.co.x,v.co.y,v.co.z))
                      for v in strip.data.vertices if v.co.x < 0)
    assert positive == negative
    assert usb.ARM_X*.946-.058*.946-RADIUS > .05
    assert BOTTOM-.578-.058 > .15

    hinge = bpy.data.objects.new("Mirrored thumb-knob pivot | 28° forward travel",None)
    bpy.context.collection.objects.link(hinge)
    hinge.rotation_mode = "QUATERNION"
    pivot = Vector((0,0,PIVOT_Z))
    hinge.matrix_world = TURN @ Matrix.Translation(pivot)
    for part in capsule(gold):
        part.parent = hinge
        part.matrix_basis = Matrix.Translation(-pivot) @ part.matrix_basis
    bpy.context.view_layer.update()
    axis = (caps[1].location-caps[0].location).normalized()
    assert ((caps[1].location+caps[0].location)*.5 - hinge.location).length < 1e-5
    assert abs(axis.z) < 1e-5
    return scene,hinge,axis


def main():
    scene, hinge, axis = build()
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    scene.cycles.device = "GPU" if any(d.use for d in prefs.devices) else "CPU"
    scene.cycles.samples = 72
    scene.cycles.adaptive_threshold = .012
    scene.render.resolution_percentage = 28
    scene.render.use_border = False
    out = HERE/"proof"
    out.mkdir(exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"slotted-desk-mic-option-3.blend"))

    def render(name):
        scene.render.filepath = str(out/f"{name}.png")
        bpy.ops.render.render(write_still=True)

    render("upright")
    upright = hinge.rotation_quaternion.copy()
    hinge.rotation_quaternion = Quaternion(axis,math.radians(28)) @ upright
    render("tilted")
    hinge.rotation_quaternion = upright
    bpy.context.view_layer.update()
    scene.render.resolution_percentage = 65
    scene.render.use_border = scene.render.use_crop_to_border = True
    camera = lambda z: world_to_camera_view(scene,scene.camera,TURN @ Vector((0,0,z))).y
    for name,x0,x1,low,high in (
        ("detail-grille",2660,3865,BOTTOM+SEAM-.056,TOP+.06),
        ("detail-brush",2425,4105,BOTTOM+.25,BOTTOM+SEAM+.073),
    ):
        scene.render.border_min_x,scene.render.border_max_x = x0/6000,x1/6000
        scene.render.border_min_y,scene.render.border_max_y = camera(low),camera(high)
        render(name)


if __name__ == "__main__":
    main()
