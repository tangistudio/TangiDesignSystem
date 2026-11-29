from pathlib import Path
import sys

import bpy


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "retro-mic"))
from render_mic import rgb


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    proof = "proof" in args
    directory = HERE / ("proof" if proof else "masters")
    scene = bpy.context.scene
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    if not any(device.type == "METAL" for device in prefs.devices):
        raise RuntimeError("The Metal device used for the cream render is unavailable")
    for device in prefs.devices:
        device.use = device.type == "METAL"
    scene.cycles.device = "GPU"
    gobo = bpy.data.collections["Room rig | Shared window and foliage gobo"]
    wall = bpy.data.objects["Room wall | uninterrupted lime plaster"]
    material = wall.data.materials[0]
    bsdf = material.node_tree.nodes["Principled BSDF"]
    ramp = bsdf.inputs["Base Color"].links[0].from_node.color_ramp
    # Keep the existing grain and relative pigment variation; change only the tint.
    gains = [new / old for new, old in zip(rgb("8865e3"), rgb("faebd1"), strict=True)]
    for stop in ramp.elements:
        stop.color = (*(min(1.0, c * gain)
                        for c, gain in zip(stop.color[:3], gains, strict=True)), 1.0)
    material.name = "Lilac lime plaster | trowelled, matte"
    scene.name = "Tangi Room | Lilac lime plaster"
    if proof:
        scene.render.resolution_percentage = 25
        scene.cycles.samples = 32
        scene.cycles.adaptive_threshold = .015
    else:
        gobo.hide_render = False
        scene.render.filepath = "//wall-lilac.png"
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE / "tangi-room-lilac.blend"))
    for name, hidden in (("wall-lilac.png", False), ("wall-lilac-plain.png", True)):
        if hidden and "lit" in args:
            continue
        gobo.hide_render = hidden
        scene.render.filepath = str(directory / name)
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
