import json
import math
from pathlib import Path
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Quaternion, Vector

HERE = Path(__file__).resolve().parent
OUT = HERE / "option-masters"
SIZE = (6000, 5250)
OPTIONS = (
    ("usb-desk-mic-option-1", "Real 28-degree forward tilt about the side axles"),
    ("vintage-broadcast-mic-option-2", "Broadcast head hinge"),
    ("slotted-desk-mic-option-3", "Mirrored thumb-knob pivot | 28° forward travel"),
)


def pixel(scene, point):
    uv = world_to_camera_view(scene, scene.camera, point)
    return round(uv.x * SIZE[0], 5), round((1 - uv.y) * SIZE[1], 5)


def main(number):
    slug, hinge_name = OPTIONS[number - 1]
    bpy.ops.wm.open_mainfile(filepath=str(HERE / f"option-{number}" / f"{slug}.blend"))
    scene = bpy.context.scene
    hinge = scene.objects[hinge_name]
    upright = hinge.rotation_quaternion.copy()
    axis = upright @ Vector((1, 0, 0))
    tilted = Quaternion(axis, math.radians(28)) @ upright
    base = scene.objects["Heavy low round base"]
    bpy.context.view_layer.update()
    assert scene.camera.data.type == "ORTHO"
    desk_anchor = base.matrix_world.translation.copy()
    desk_anchor.z = 0
    OUT.mkdir(exist_ok=True)
    prefix = f"option-{number}"
    coords = {
        "desk_anchor_px": pixel(scene, desk_anchor),
        "hinge_center_px": pixel(scene, hinge.matrix_world.translation),
        "orthographic_scale": scene.camera.data.ortho_scale,
        "camera_matrix": [list(row) for row in scene.camera.matrix_world],
    }
    (OUT / f"{prefix}-placement.json").write_text(json.dumps(coords, indent=2) + "\n")

    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    scene.cycles.device = "GPU" if any(d.use for d in prefs.devices) else "CPU"
    scene.cycles.samples = 128
    scene.cycles.adaptive_threshold = .008
    scene.cycles.use_denoising = True
    render = scene.render
    render.resolution_x, render.resolution_y = SIZE
    render.resolution_percentage = 100
    render.use_border = render.use_crop_to_border = False
    render.film_transparent = True
    render.image_settings.file_format = "PNG"
    render.image_settings.color_mode = "RGBA"
    render.image_settings.color_depth = "16"
    render.image_settings.compression = 35

    def save(suffix):
        path = OUT / f"{prefix}-{suffix}.png"
        if path.exists():
            return
        temporary = path.with_suffix(".rendering.png")
        render.filepath = str(temporary)
        print(f"Rendering {path.name}", flush=True)
        bpy.ops.render.render(write_still=True)
        temporary.replace(path)
        print(f"Complete {path.name}", flush=True)

    save("upright")
    hinge.rotation_quaternion = tilted
    save("tilted-28deg")
    for obj in scene.objects:
        if obj.type == "MESH":
            obj.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=200)
    catcher = bpy.context.object
    catcher.name = "Desk shadow catcher"
    catcher.is_shadow_catcher = True
    neutral = bpy.data.materials.new("Neutral shadow catcher surface")
    neutral.use_nodes = True
    shader = next(n for n in neutral.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (.45, .45, .45, 1)
    shader.inputs["Roughness"].default_value = .9
    catcher.data.materials.append(neutral)
    scene.cycles.samples = 96
    render.use_border = True
    render.border_min_x, render.border_max_x = 0, 1
    render.border_min_y, render.border_max_y = 0, .47
    for pose, rotation in (("upright", upright), ("tilted-28deg", tilted)):
        hinge.rotation_quaternion = rotation
        save(f"{pose}-catcher")


if __name__ == "__main__":
    main(int(sys.argv[sys.argv.index("--") + 1]))
