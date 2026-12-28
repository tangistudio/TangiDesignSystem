"""v7: the approved v3 Blender box with the generated tools as camera-facing cut-out cards.
The cards only cast shadows in the beauty pass; a flat pass says where each card is visible (box parts occlude it),
so the tool pixels are composited afterwards untouched by the view transform.
blender -b v3.blend --python cards_v3.py -- OUT_PREFIX SIZE SAMPLES CARD_CENTER.png CARD_FRONT.png"""
import sys, bpy
from mathutils import Vector
a = sys.argv[sys.argv.index("--") + 1:]
OUT, SIZE, SAMPLES, CC, CF = a[0], int(a[1]), int(a[2]), a[3], a[4]
sc = bpy.context.scene
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"; prefs.refresh_devices()
for d in prefs.devices: d.use = d.type == "METAL"
sc.cycles.device = "GPU"; sc.cycles.samples = SAMPLES; sc.cycles.adaptive_threshold = .008; sc.cycles.use_denoising = True
sc.render.film_transparent = True; sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"; sc.render.image_settings.color_depth = "16"
sc.render.resolution_percentage = 100; sc.compositing_node_group = None
k = SIZE / max(sc.render.resolution_x, sc.render.resolution_y)
sc.render.resolution_x, sc.render.resolution_y = round(sc.render.resolution_x * k), round(sc.render.resolution_y * k)
TOOLS = ("Adjustable wrench", "Paint roller", "Screwdriver", "Tape measure")
for o in sc.objects:
    if o.name.startswith(TOOLS): o.hide_render = True
cam = sc.camera; R = cam.matrix_world.to_3x3(); fwd = -R.col[2]
box = [o for o in sc.objects if o.type == "MESH" and not o.hide_render]
dg = bpy.context.evaluated_depsgraph_get()
ds = []
for o in box:
    ev = o.evaluated_get(dg); m = ev.to_mesh()
    ds += [(o.matrix_world @ v.co - cam.location).dot(fwd) for v in m.vertices]; ev.to_mesh_clear()
carton = next(o for o in box if o.name.startswith("Rounded caramel"))
mid = (sum((carton.matrix_world @ Vector(c) for c in carton.bound_box), Vector()) / 8 - cam.location).dot(fwd)
W = cam.data.ortho_scale; Hh = W * sc.render.resolution_y / sc.render.resolution_x
cards = []
for name, path, dist in [("center", CC, mid), ("front", CF, min(ds) - .02)]:
    bpy.ops.mesh.primitive_plane_add(size=1)
    c = bpy.context.object; c.name = "Tool card " + name
    c.scale = (W, Hh, 1); c.rotation_euler = cam.matrix_world.to_euler(); c.location = cam.location + fwd * dist + R.col[0] * cam.data.shift_x * W + R.col[1] * cam.data.shift_y * W
    img = bpy.data.images.load(path); img.alpha_mode = "STRAIGHT"
    m = bpy.data.materials.new("card " + name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img; tx.interpolation = "Cubic"
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); df = nt.nodes.new("ShaderNodeBsdfDiffuse")
    df.inputs[0].default_value = (.5, .4, .3, 1)
    mx = nt.nodes.new("ShaderNodeMixShader"); out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tx.outputs["Alpha"], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(df.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    c.data.materials.append(m); m.surface_render_method = "BLENDED" if hasattr(m, "surface_render_method") else None
    c.visible_camera = False; c.visible_diffuse = False; c.visible_glossy = False; c.visible_transmission = False
    cards.append((c, tx, m))
print("DEPTHS mid", mid, "front", min(ds))
sc.render.filepath = OUT + "-box.png"; bpy.ops.render.render(write_still=True)

# visibility pass: box parts flat black, cards flat (R=center, G=front) times alpha
def flat(rgb):
    m = bpy.data.materials.new("flat"); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*rgb, 1)
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0]); return m
blk = flat((0, 0, 0))
for o in box:
    for s_ in o.material_slots: s_.material = blk
for o in sc.objects:
    if o.type in ("CURVE", "FONT") and not o.hide_render:
        for s_ in o.material_slots: s_.material = blk
for (c, tx, m), col in zip(cards, [(1, 0, 0), (0, 1, 0)]):
    nt = m.node_tree; e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*col, 1)
    mx = next(n for n in nt.nodes if n.type == "MIX_SHADER"); nt.links.new(e.outputs[0], mx.inputs[2])
    c.visible_camera = True
VT, EX, LK = sc.view_settings.view_transform, sc.view_settings.exposure, sc.view_settings.look
sc.view_settings.view_transform = "Standard"; sc.view_settings.exposure = 0; sc.view_settings.look = "None"
sc.cycles.samples = 32; sc.cycles.use_denoising = False
sc.render.filepath = OUT + "-vis.png"; bpy.ops.render.render(write_still=True)
# contact shadow on its own layer: box and cards cast, nothing seen
for o in sc.objects:
    if o.type in ("MESH", "CURVE", "FONT"): o.visible_camera = False
for c, tx, m in cards:   # cards cast their real cut-out shadow again
    nt = m.node_tree; mx = next(n for n in nt.nodes if n.type == "MIX_SHADER")
    df = next(n for n in nt.nodes if n.type == "BSDF_DIFFUSE"); nt.links.new(df.outputs[0], mx.inputs[2])
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, .048))
cc = bpy.context.object; cc.is_shadow_catcher = True
mat = bpy.data.materials.new("Neutral catcher"); mat.use_nodes = True
b = mat.node_tree.nodes.get("Principled BSDF"); b.inputs["Base Color"].default_value = (.45, .45, .45, 1); b.inputs["Roughness"].default_value = .9
cc.data.materials.append(mat)
sc.view_settings.view_transform = VT; sc.view_settings.exposure = EX; sc.view_settings.look = LK
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.filepath = OUT + "-shadow.png"; bpy.ops.render.render(write_still=True)
print("DONE")
