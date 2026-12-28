"""Object pass + shadow-catcher pass on one canvas, framed to hold the object and its contact shadow.
blender -b scene.blend --python render_final.py -- OUT_PREFIX LONG_SIDE SAMPLES CATCHER_Z
"""
import sys, math
import bpy
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
OUT, SIZE, SAMPLES = a[0], int(a[1]), int(a[2])
CZ = float(a[3]) if len(a) > 3 else .048
MASKS = dict(x.split("=") for x in a[4:])   # e.g. "Sticky note=1,0,0" "Easel | drawing board=0,1,0"
sc = bpy.context.scene
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"; prefs.refresh_devices()
for d in prefs.devices: d.use = d.type == "METAL"
sc.cycles.device = "GPU"; sc.cycles.samples = SAMPLES; sc.cycles.adaptive_threshold = .008
sc.cycles.use_denoising = True
sc.render.film_transparent = True
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
sc.render.image_settings.color_depth = "16"
sc.render.use_border = False; sc.render.resolution_percentage = 100
sc.compositing_node_group = None
cam = sc.camera
sun = next(o for o in sc.objects if o.type == "LIGHT" and o.data.type == "SUN")
ray = (sun.matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized()
dg = bpy.context.evaluated_depsgraph_get()
R = cam.matrix_world.to_3x3(); rx, uy = R.col[0], R.col[1]
pts = []
for o in sc.objects:
    if o.type in ("MESH", "CURVE") and not o.hide_render and o.visible_camera:
        ev = o.evaluated_get(dg); m = ev.to_mesh()
        for v in m.vertices:
            p = o.matrix_world @ v.co
            pts.append(p)
            if p.z > CZ:                       # where this point's shadow lands
                pts.append(p + ray * ((CZ - p.z) / ray.z) * .55)   # soft sun: keep the dense part only
        ev.to_mesh_clear()
if "tangi_fixed_frame" in sc:      # camera already matched to the approved picture: keep it, scale the canvas
    k = SIZE / max(sc.render.resolution_x, sc.render.resolution_y)
    sc.render.resolution_x, sc.render.resolution_y = round(sc.render.resolution_x * k), round(sc.render.resolution_y * k)
else:
    xs = [(p - cam.location).dot(rx) for p in pts]; ys = [(p - cam.location).dot(uy) for p in pts]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    w, h = (max(xs) - min(xs)) * 1.08, (max(ys) - min(ys)) * 1.08
    cam.location = cam.location + rx * cx + uy * cy
    cam.data.ortho_scale = max(w, h)
    if w >= h: sc.render.resolution_x, sc.render.resolution_y = SIZE, round(SIZE * h / w)
    else: sc.render.resolution_x, sc.render.resolution_y = round(SIZE * w / h), SIZE
print("FRAME", sc.render.resolution_x, sc.render.resolution_y, cam.data.ortho_scale)
sc.render.filepath = OUT + "-object.png"
bpy.ops.render.render(write_still=True)

if MASKS:
    # flat ID colours per object-name prefix, same framing, for a gentle masked colour lift
    def flat(rgb):
        m = bpy.data.materials.new("mask"); m.use_nodes = True; nt = m.node_tree
        for n in list(nt.nodes): nt.nodes.remove(n)
        e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*rgb, 1)
        out = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], out.inputs[0]); return m
    black = flat((0, 0, 0))
    keep = {}
    for o in sc.objects:
        if o.type in ("MESH", "CURVE"):
            col = next((tuple(map(float, v.split(","))) for k, v in MASKS.items() if o.name.startswith(k)), None)
            keep[o.name] = [s_.material for s_ in o.material_slots]
            mat = flat(col) if col else black
            for s_ in o.material_slots: s_.material = mat
    vt, ex, smp = sc.view_settings.view_transform, sc.view_settings.exposure, sc.cycles.samples
    sc.view_settings.view_transform = "Standard"; sc.view_settings.exposure = 0; sc.cycles.samples = 16
    sc.cycles.use_denoising = False
    sc.render.filepath = OUT + "-mask.png"; bpy.ops.render.render(write_still=True)
    sc.view_settings.view_transform, sc.view_settings.exposure, sc.cycles.samples = vt, ex, smp
    for o in sc.objects:
        if o.name in keep:
            for s_, m_ in zip(o.material_slots, keep[o.name]): s_.material = m_
for o in sc.objects:
    if o.type in ("MESH", "CURVE"): o.visible_camera = False
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, CZ))
c = bpy.context.object; c.name = "Matte desk shadow catcher"; c.is_shadow_catcher = True
mat = bpy.data.materials.new("Neutral catcher"); mat.use_nodes = True
b = mat.node_tree.nodes.get("Principled BSDF")
b.inputs["Base Color"].default_value = (.45, .45, .45, 1); b.inputs["Roughness"].default_value = .9
c.data.materials.append(mat)
sc.render.filepath = OUT + "-shadow.png"
bpy.ops.render.render(write_still=True)
print("DONE")
