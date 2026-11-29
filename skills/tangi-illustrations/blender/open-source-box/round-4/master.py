from pathlib import Path

import bpy

HERE = Path(__file__).resolve().parent
sc = bpy.context.scene
prefs = bpy.context.preferences.addons["cycles"].preferences
prefs.compute_device_type = "METAL"
prefs.refresh_devices()
for device in prefs.devices:
    device.use = device.type == "METAL"
sc.cycles.device = "GPU" if any(d.use for d in prefs.devices) else "CPU"
sc.cycles.samples = 112
sc.cycles.adaptive_threshold = .008
sc.render.resolution_x = sc.render.resolution_y = 6000
sc.render.resolution_percentage = 100
sc.render.use_border = sc.render.use_crop_to_border = False
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.render.image_settings.color_depth = "16"
sc.render.film_transparent = True
sc.render.filepath = str(HERE/"native-ungraded.png")
output = next(n for n in sc.compositing_node_group.nodes if n.type == "OUTPUT_FILE")
output.directory = str(HERE)
output.file_name = "native-peel-mask"
bpy.ops.render.render(write_still=True)

sc.compositing_node_group = None
for obj in sc.objects:
    if obj.type == "MESH":
        obj.visible_camera = False
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,.048))
catcher = bpy.context.object
catcher.name = "Matte desk shadow catcher"
catcher.is_shadow_catcher = True
mat = bpy.data.materials.new("Neutral catcher")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (.45,.45,.45,1)
bsdf.inputs["Roughness"].default_value = .90
bsdf.inputs["Specular IOR Level"].default_value = .22
catcher.data.materials.append(mat)
sc.render.use_border = True
sc.render.border_min_y,sc.render.border_max_y = .025,.57
sc.render.filepath = str(HERE/"native-catcher.png")
bpy.ops.render.render(write_still=True)
