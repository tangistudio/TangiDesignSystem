from pathlib import Path
import sys

import bpy

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from render_desk import rgb


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    proof = "proof" in args
    scene = bpy.context.scene
    scene.name = "Tangi Room | Blush plaster desk"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    if not any(d.type == "METAL" for d in prefs.devices):
        raise RuntimeError("The Metal device used for the sage desk is unavailable")
    for device in prefs.devices:
        device.use = device.type == "METAL"
    scene.cycles.device = "GPU"

    desk = bpy.data.objects["Linoleum slab | full-width rolled bullnose"]
    desk.name = "Plaster slab | full-width rolled bullnose"
    material = desk.data.materials[0]
    material.name = "Blush lime plaster | matte, finely trowelled"
    nodes = material.node_tree.nodes
    ramp = next(node for node in nodes if node.type == "VALTORGB")
    pigment = rgb("9a6469")
    for stop, gain in zip(ramp.color_ramp.elements, (.84, 1.16), strict=True):
        stop.color = (*(gain*c for c in pigment), 1.0)
    matte = nodes["Principled BSDF"]
    matte.inputs["Roughness"].default_value = .86
    matte.inputs["Specular IOR Level"].default_value = .15
    for noise in (node for node in nodes if node.type == "TEX_NOISE"):
        scale = noise.inputs["Scale"]
        scale.default_value = 110 if scale.default_value > 100 else 18
    for bump in (node for node in nodes if node.type == "BUMP"):
        distance = bump.inputs["Distance"]
        distance.default_value *= 1.45 if bump.inputs["Normal"].is_linked else 1.18

    scene.render.filepath = "//desk-blush.png"
    if proof:
        scene.render.resolution_percentage = 20
        scene.cycles.samples = 32
        scene.cycles.adaptive_threshold = .015
    else:
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-room-desk-blush.blend"))
    dest = HERE / ("proof" if proof else "masters")
    scene.render.filepath = str(dest/"desk-blush.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
