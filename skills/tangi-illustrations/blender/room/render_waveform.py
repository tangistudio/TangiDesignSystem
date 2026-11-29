import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_wall import HERE, WALL_Y, Material, mesh
from render_mic import rgb


SIZE = (6000, 5250)
WIDTH = 2.85
MID_Z = 1.53
PALETTE = (("Sage", "486851"), ("Warm cream", "fffaff"), ("Tangerine", "984100"))
# Height, width, vertical offset and in-plane lean, from left to right.
BARS = (
    (.44, .191, -.031, -.55), (.70, .216, .018, -.33),
    (.93, .201, -.018, .24), (.62, .189, .012, -.65),
    (1.21, .229, .035, .25), (1.71, .235, .006, -.17),
    (1.11, .219, -.042, .42), (1.32, .224, -.005, -.38),
    (.82, .212, .032, -.12), (.63, .208, -.035, .65),
    (.40, .181, -.029, -.38),
)
GAPS = (.059, .054, .051, .059, .059, .054, .055, .061, .055, .059)


def clay(name, pigment, tangerine=False):
    m = Material(f"{name} | hand-pressed matte clay", .83, .025 if tangerine else .14)
    m.prop("Sheen Weight", 0 if tangerine else .025)
    flecks = m.noise(181, 2.7, .66)
    grain = m.noise(83, 3.1, .67)
    drift = m.noise(21, 2.4, .64)
    mottle = m.weighted([(flecks, .44), (grain, .39), (drift, .17)])
    base = rgb(pigment)
    ramp = m.nodes.new("ShaderNodeValToRGB")
    for stop, position, gain in zip(
        ramp.color_ramp.elements, (.13, .87), (.80, 1.20), strict=True
    ):
        stop.position = position
        stop.color = (*(c*gain for c in base), 1)
    m.val(ramp.inputs[0], mottle)
    m.prop("Base Color", ramp.outputs[0])
    m.prop("Roughness", m.op("ADD", .80, m.op("MULTIPLY", grain, .07)))
    m.relief([(drift,.22,.0054), (grain,.31,.0034), (flecks,.25,.0013)])
    return m.mat


def capsule(i, x, height, width, offset, lean, material):
    rx = width/2
    ry = .085 + .028*(height/1.71)
    edge = height/2-rx
    gap = .035 + .004*math.sin(1.7*i)
    n = 64
    profile = []
    for j in range(1,17):
        a = -math.pi/2*(1-j/16)
        profile.append((-edge+rx*math.sin(a), math.cos(a)))
    for j in range(1,21):
        t = j/20
        profile.append((edge*(2*t-1), 1+.019*math.sin(math.pi*t)**2))
    for j in range(1,16):
        a = math.pi/2*j/16
        profile.append((edge+rx*math.sin(a), math.cos(a)))
    verts = []
    phase = i*1.713
    for z, r in profile:
        t = z/height
        bend = math.tan(math.radians(lean))*z + .004*math.sin(math.pi*(t+.5))**2
        for j in range(n):
            a = math.tau*j/n
            irregularity = (
                1 + .014*math.sin(3*a+phase+5*t)
                + .014*math.sin(11*t+2*a+phase)
                + .009*math.sin(17*t-4*a+.81*phase)
            )
            verts.append((bend + rx*r*math.cos(a)*irregularity,
                          ry*r*math.sin(a)*irregularity,
                          z + .004*r*math.cos(a+phase)))
    bottom, top = len(verts), len(verts)+1
    tangent = math.tan(math.radians(lean))
    verts.extend([(-height/2*tangent,0,-height/2),(height/2*tangent,0,height/2)])
    faces = [(bottom, (j+1)%n, j) for j in range(n)]
    for row in range(len(profile)-1):
        a = row*n
        faces.extend((a+j,a+(j+1)%n,a+n+(j+1)%n,a+n+j) for j in range(n))
    row = (len(profile)-1)*n
    faces.extend((top,row+j,row+(j+1)%n) for j in range(n))
    obj = mesh(f"{i+1:02d} | {PALETTE[i%3][0]} capsule", verts, faces, material)
    obj.location = (x, WALL_Y-gap-ry, MID_Z+offset)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    return obj


def main():
    args = sys.argv[sys.argv.index("--")+1:]
    proof = "proof" in args
    scene = bpy.context.scene
    scene.name = "Tangi Room | Wall-mounted waveform"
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
    scene.cycles.samples = 32 if proof else 96
    scene.cycles.adaptive_threshold = .012 if proof else .009
    scene.render.resolution_x, scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 25 if proof else 100
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "16"
    scene.render.image_settings.compression = 42
    wall = bpy.data.objects["Room wall | uninterrupted lime plaster"]
    wall.visible_camera = False
    bpy.data.collections["Room rig | Shared window and foliage gobo"].hide_render = True
    camera = scene.camera
    anchor = Vector((0, WALL_Y-.18, MID_Z))
    uv = world_to_camera_view(scene, camera, anchor)
    camera.data.shift_x += uv.x-.5
    camera.data.shift_y += (uv.y-.516)*SIZE[1]/SIZE[0]
    comp = scene.compositing_node_group
    separate = next(n for n in comp.nodes if n.type == "SEPARATE_COLOR")
    combine = next(n for n in comp.nodes if n.type == "COMBINE_COLOR")
    comp.links.new(separate.outputs["Alpha"], combine.inputs["Alpha"])

    materials = [clay(*entry, tangerine=i==2) for i,entry in enumerate(PALETTE)]
    group = bpy.data.collections.new("Waveform | 11 individually editable clay bars")
    scene.collection.children.link(group)
    scale = WIDTH/(sum(w for _,w,_,_ in BARS)+sum(GAPS))
    left = -WIDTH/2
    for i, (height, w, offset, lean) in enumerate(BARS):
        width = w*scale
        obj = capsule(i,left+width/2,height,width,offset,lean,materials[i%3])
        for parent in list(obj.users_collection):
            parent.objects.unlink(obj)
        group.objects.link(obj)
        left += width + (GAPS[i]*scale if i < len(GAPS) else 0)

    dest = HERE/("proof" if proof else "masters")
    scene.render.filepath = "//waveform-ungraded.png"
    if not proof and "shadow-only" not in args:
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-room-waveform.blend"))
    if "shadow-only" not in args:
        scene.render.filepath = str(dest/"waveform-ungraded.png")
        bpy.ops.render.render(write_still=True)
    if "beauty-only" in args:
        return
    scene.compositing_node_group = None
    wall.visible_camera = True
    wall.is_shadow_catcher = True
    for obj in group.objects:
        obj.visible_camera = False
    scene.render.filepath = str(dest/"waveform-catcher.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
