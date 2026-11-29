import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "option-1"))
import render_option1 as usb

r1, r2 = usb.r1, usb.r2
BOTTOM, TOP, PIVOT_Z = 1.50, 3.035, 1.935
RADIUS, DEPTH_RATIO = .409, .77
TURN = Matrix.Translation(Vector((.18,-.27,0))) @ Matrix.Rotation(math.radians(24),4,"Z")


def ellipse(name, profile, ratio, material):
    obj = r1.lathe(name, profile, material, sides=192)
    for v in obj.data.vertices:
        v.co.y *= ratio
    obj.data.update()
    return obj


def slots():
    verts, faces = [], []
    # Sweep a rounded aperture through the shell radially. The angular
    # subdivisions keep the outer cutter wall outside the curved grille.
    for j in range(9):
        center_z = 1.866 + .113*j
        for low, high in ((-1.97,-.074),(.074,1.97)):
            rz, ra = .029, .073
            angles = [low+ra*(1-math.cos(math.pi*i/24)) for i in range(1,13)]
            angles += [low+ra+(high-low-2*ra)*i/55 for i in range(1,55)]
            angles += [high-ra*(1-math.cos(math.pi*i/24)) for i in range(12,0,-1)]
            start = len(verts)
            for a in angles:
                end = max(0,1-(min(a-low,high-a)/ra))
                dz = rz*math.sqrt(1-end*end)
                for radius,z in ((.243,-dz),(.455,-dz),(.455,dz),(.243,dz)):
                    verts.append((radius*math.sin(a),-DEPTH_RATIO*radius*math.cos(a),center_z+z))
            for i in range(len(angles)-1):
                p = start+i*4
                faces.extend((p+k,p+(k+1)%4,p+4+(k+1)%4,p+4+k) for k in range(4))
            end = start+4*(len(angles)-1)
            faces.extend(((start+3,start+2,start+1,start),(end,end+1,end+2,end+3)))
    return r1.obmesh("Grille slot cutting volumes",verts,faces)


def head(material):
    profile = r4_profile()
    shell = ellipse("Lozenge head | horizontal wraparound grille",profile,DEPTH_RATIO,material)
    inner = [(max(.00022,r-.021),BOTTOM+.022+(z-BOTTOM)*(TOP-BOTTOM-.044)/(TOP-BOTTOM))
             for r,z in profile]
    r1.subtract(shell,ellipse("Hollow shell",inner,DEPTH_RATIO,material))
    r1.subtract(shell,slots())
    r1.bevel(shell,.0034,3)
    uv = shell.data.uv_layers.new(name="Brush direction")
    for f in shell.data.polygons:
        pts = [shell.data.vertices[shell.data.loops[i].vertex_index].co for i in f.loop_indices]
        angles = [math.atan2(p.y/DEPTH_RATIO,p.x)/math.tau for p in pts]
        if max(angles)-min(angles) > .5:
            angles = [a+1 if a<0 else a for a in angles]
        for i,p,a in zip(f.loop_indices,pts,angles,strict=True):
            uv.data[i].uv = (2.24*a,p.z)
    acoustic = r1.Material("Recessed warm charcoal acoustic fabric",.84,.16)
    fibers = acoustic.noise(325,2,.64)
    acoustic.prop("Base Color",acoustic.ramp(fibers,[(.14,"2f2217"),(.88,"59432a")]))
    acoustic.relief([(fibers,.30,.00105)])
    cover = ellipse("Acoustic liner behind open slots",[
        (max(.00022,r-.042),BOTTOM+.042+(z-BOTTOM)*(TOP-BOTTOM-.084)/(TOP-BOTTOM))
        for r,z in profile
    ],DEPTH_RATIO,acoustic.mat)
    return shell,cover


def r4_profile():
    return [(max(.00025,RADIUS*math.sin(math.pi*i/64)),
             BOTTOM+.300*(1-math.cos(math.pi*i/64))) for i in range(33)] + [
        (max(.00025,RADIUS*math.sin(math.pi*i/64)),
         TOP-.296*(1-math.cos(math.pi*i/64))) for i in reversed(range(33))
    ]


def bracket(material):
    obj = usb.yoke(material)
    obj.name = "Short symmetric U bracket"
    # Shorten only the straight runs, preserving the lower bend and uniform section.
    for v in obj.data.vertices:
        z = v.co.z
        if z <= .78:
            v.co.z += .710
        elif z >= 1.57:
            v.co.z += PIVOT_Z-usb.PIVOT_Z
        else:
            v.co.z = 1.49 + (z-.78)*(1.57+PIVOT_Z-usb.PIVOT_Z-1.49)/.79
        v.co.x *= .475/usb.ARM_X
    obj.data.update()
    return obj


def setup():
    source = HERE.parent / "option-1/usb-desk-mic-option-1.blend"
    bpy.ops.wm.open_mainfile(filepath=str(source))
    scene = bpy.context.scene
    base = bpy.data.objects["Heavy low round base"]
    collar = bpy.data.objects["Thin raised base collar"]
    for obj in list(scene.objects):
        if obj.type in {"MESH","EMPTY"} and obj not in (base,collar):
            bpy.data.objects.remove(obj,do_unlink=True)
    material = base.active_material
    post = usb.turned("Tall slim broadcast stand rod",[
        (.093,.266),(.111,.275),(.114,.297),(.114,1.266),(.110,1.285),(.100,1.298)
    ],material)
    stand = [post,bracket(material)]
    knobs = []
    for side,hand in ((-1,"Left"),(1,"Right")):
        axle = r1.cylinder(hand+" hinge axle",.060,.172,(side*.449,0,PIVOT_Z),
                            (side,0,0),material,.008)
        r2.lathe_brush(axle,around=True)
        knob = usb.knob(hand+" round hinge knob",.120,.077,(side*.537,0,PIVOT_Z),
                        (side,0,0),material)
        knobs.append(knob)
        stand.extend((axle,knob))
    assert knobs[0].location.z == knobs[1].location.z
    assert knobs[0].location.x == -knobs[1].location.x
    assert all(a.co == b.co for a,b in zip(knobs[0].data.vertices,knobs[1].data.vertices,strict=True))
    for obj in stand:
        obj.matrix_world = TURN @ obj.matrix_basis

    pivot = Vector((0,0,PIVOT_Z))
    carrier = bpy.data.objects.new("Broadcast head hinge",None)
    bpy.context.collection.objects.link(carrier)
    carrier.rotation_mode = "QUATERNION"
    carrier.matrix_world = TURN @ Matrix.Translation(pivot)
    for obj in head(material):
        obj.parent = carrier
        obj.matrix_basis = Matrix.Translation(-pivot) @ obj.matrix_basis
    return scene,carrier


def main():
    scene, carrier = setup()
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
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"vintage-broadcast-mic-option-2.blend"))

    def render(name):
        scene.render.filepath = str(out/f"{name}.png")
        bpy.ops.render.render(write_still=True)

    render("upright")
    upright = carrier.rotation_quaternion.copy()
    axis = TURN.to_quaternion() @ Vector((1,0,0))
    carrier.rotation_quaternion = Quaternion(axis,math.radians(28)) @ upright
    render("tilted")
    carrier.rotation_quaternion = upright
    scene.render.resolution_percentage = 60
    scene.render.use_border = scene.render.use_crop_to_border = True
    for name,(x0,y0,x1,y1) in {
        "detail-grille": (2415,300,4110,2170),
        "detail-brush": (2340,2000,4210,3120),
    }.items():
        scene.render.border_min_x,scene.render.border_max_x = x0/6000,x1/6000
        scene.render.border_min_y,scene.render.border_max_y = 1-y1/5250,1-y0/5250
        render(name)


if __name__ == "__main__":
    main()
