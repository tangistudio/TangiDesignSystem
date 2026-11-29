import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_wall import HERE, WALL_Y, SUNWARD, Material, mesh
from render_mic import rgb


SIZE = (7000, 1800)
BACK = 40
FRONT = 1760


def linoleum(z, pigment):
    m = Material("Sage linoleum | matte, fine grain", .78, .17)
    grain = m.noise(122, 2.7, .68)
    mottling = m.noise(32, 2.2, .60)
    shade = m.weighted([(grain, .76), (mottling, .24)])
    base = rgb(pigment)
    ramp = m.nodes.new("ShaderNodeValToRGB")
    for stop, position, gain in zip(
        ramp.color_ramp.elements, (.13, .87), (.83, 1.17), strict=True
    ):
        stop.position = position
        stop.color = (*(c*gain for c in base), 1)
    m.val(ramp.inputs[0], shade)
    separate = m.nodes.new("ShaderNodeSeparateXYZ")
    m.val(separate.inputs[0], m.xyz)
    # Soft occlusion at the wall join and a darker return under the bullnose.
    distance = m.op("SUBTRACT", WALL_Y, separate.outputs["Y"])
    contact = m.op("POWER", math.e, m.op("MULTIPLY", distance, -18.0))
    near_wall = m.op("SUBTRACT", 1.0, m.op("MULTIPLY", contact, .40))
    lower = m.op("MINIMUM", 1.0, m.op("MAXIMUM", 0.0, m.op(
        "MULTIPLY", m.op("SUBTRACT", z-.045, separate.outputs["Z"]), 8.0
    )))
    edge = m.op("SUBTRACT", 1.0, m.op("MULTIPLY", lower, .24))
    color = m.nodes.new("ShaderNodeVectorMath")
    color.operation = "SCALE"
    m.val(color.inputs[0], ramp.outputs[0])
    m.val(color.inputs["Scale"], m.op("MULTIPLY", near_wall, edge))
    m.prop("Base Color", color.outputs[0])
    m.relief([(grain, .27, .0021), (mottling, .14, .0015)])
    return m.mat


def slab(scene, z, pigment):
    cam = scene.camera
    up = cam.rotation_euler.to_matrix() @ Vector((0,1,0))
    sy, cz = up.y, up.z
    roll_y, roll_z = .137, .081
    px = SIZE[0] / cam.data.ortho_scale
    depth = ((FRONT-BACK)/px-cz*roll_z-math.hypot(sy*roll_y,cz*roll_z))/sy
    nose = WALL_Y-depth
    # A full-width extruded half ellipse; side faces stay outside the crop.
    profile = [(WALL_Y, z)]
    profile.extend((nose-roll_y*math.sin(math.pi*i/64),
                    z-roll_z*(1-math.cos(math.pi*i/64))) for i in range(65))
    profile.append((WALL_Y, z-2*roll_z))
    verts = [(x,y,h) for x in (-5.0,5.0) for y,h in profile]
    n = len(profile)
    faces = [(i,i+1,i+1+n,i+n) for i in range(n-1)]
    faces.extend([(n-1,0,n,2*n-1),tuple(reversed(range(n))),tuple(range(n,2*n))])
    ob = mesh("Linoleum slab | full-width rolled bullnose", verts, faces, linoleum(z,pigment))
    for face in ob.data.polygons[:n-1]:
        face.use_smooth = True
    return ob


def frame(scene, z):
    camera = scene.camera
    scene.render.resolution_x, scene.render.resolution_y = SIZE
    point = Vector((0,WALL_Y,z))
    uv = world_to_camera_view(scene, camera, point)
    camera.data.shift_y += ((1-BACK/SIZE[1])-uv.y)*(-SIZE[1]/SIZE[0])
    actual = (1-world_to_camera_view(scene, camera, point).y)*SIZE[1]
    assert abs(actual-BACK) < .02, actual


def desk_gobo(scene, source, z):
    projected = bpy.data.collections.new("Room rig | Gobo projected onto tabletop")
    scene.collection.children.link(projected)
    # Keep the original cutouts intact. Reposition a copy along the same sun
    # rays so silhouettes from below the seam can reach the horizontal surface.
    for obj in source.objects:
        copy = obj.copy()
        copy.data = obj.data.copy()
        projected.objects.link(copy)
        for vert in copy.data.vertices:
            vert.co += SUNWARD * ((z + .29 - vert.co.z) / SUNWARD.z)
    source.hide_render = True
    return projected


def main():
    args = sys.argv[sys.argv.index("--")+1:]
    proof = "proof" in args
    scene = bpy.context.scene
    scene.name = "Tangi Room | Sage linoleum desk"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    if not any(d.type == "METAL" for d in prefs.devices):
        raise RuntimeError("The Metal device used for the wall renders is unavailable")
    for device in prefs.devices:
        device.use = device.type == "METAL"
    scene.cycles.device = "GPU"
    gobo = bpy.data.collections["Room rig | Shared window and foliage gobo"]
    z = gobo["Desk_top_at_60_percent_z"]
    bpy.data.objects["Room wall | uninterrupted lime plaster"].visible_camera = False
    frame(scene, z)
    slab(scene, z, "405e52")
    projected = desk_gobo(scene, gobo, z)
    scene.render.resolution_percentage = 20 if proof else 100
    scene.cycles.samples = 32 if proof else 96
    scene.cycles.adaptive_threshold = .015 if proof else .009
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.compression = 55
    comp = scene.compositing_node_group
    separate = next(n for n in comp.nodes if n.type == "SEPARATE_COLOR")
    combine = next(n for n in comp.nodes if n.type == "COMBINE_COLOR")
    comp.links.new(separate.outputs["Alpha"], combine.inputs["Alpha"])
    scene["Desk registration"] = "At wall width, align alpha row 40 to y=60% of the wall. Crop only through lens shift; no change to camera angle or scale."
    scene.render.filepath = "//desk-sage.png"
    if not proof:
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-room-desk-sage.blend"))
    dest = HERE / ("proof" if proof else "masters")
    scene.render.filepath = str(dest/"desk-sage.png")
    bpy.ops.render.render(write_still=True)
    if proof:
        projected.hide_render = True
        scene.render.filepath = str(dest/"desk-sage-no-gobo.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
