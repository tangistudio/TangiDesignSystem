import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_laptop import HERE, SCREEN, Material, pixel, render_beauty
from render_mic import rgb


FINISHES = {
    "Warm cream / soft clay grain": ("Warm cream stoneware", "f9e9d4", .85, False, 1),
    "Warm cream / underside": ("Warm cream lower cover", "f3e2ca", .85, False, .76),
    "Trackpad / lighter cream": ("Fine cream stoneware trackpad", "f9ebd9", .82, False, .57),
    "Warm charcoal / matte bezel": ("Soft grain charcoal bezel", "51443a", .89, True, .65),
    "Warm charcoal / rounded keycaps": ("Soft grain charcoal keycaps", "493c33", .86, True, .60),
}


def stoneware(name, color, roughness, charcoal, strength):
    m = Material(name, roughness, .13 if charcoal else .16)
    clouds = m.noise(19, 2.5, .61)
    grit = m.noise(55, 2.1, .66)
    fine = m.noise(191, 2.0, .66)
    freckle = m.nodes.new("ShaderNodeTexVoronoi")
    freckle.inputs["Scale"].default_value = 37 if charcoal else 31
    m.val(freckle.inputs["Vector"],m.xyz)
    tone = m.noise(53, 1.4, .61)
    spot = m.ramp(freckle.outputs["Distance"],[(.10,1),(.32,0)])
    scattered = m.op("MULTIPLY", spot,m.ramp(tone,[(.42,0),(.68,1)]))
    field = m.weighted([(clouds,.46),(grit,.40),(fine,.14)])
    variation = m.ramp(field,[(.24,1-.43*strength),(.51,1.0),(.75,1+.36*strength)])
    intensity = m.op("MULTIPLY",variation,m.op("SUBTRACT",1,m.op("MULTIPLY",scattered,.69*strength)))
    if not charcoal:
        facing = m.nodes.new("ShaderNodeLayerWeight").outputs["Facing"]
        rim = m.ramp(facing,[(.36,0),(.79,1)])
        wear = m.op("MULTIPLY",rim,m.weighted([(.30,1),(clouds,.70)]))
        intensity = m.op("ADD",intensity,m.op("MULTIPLY",wear,.095))
    tint = m.nodes.new("ShaderNodeVectorMath")
    tint.operation = "SCALE"
    m.val(tint.inputs[0],rgb(color))
    m.val(tint.inputs["Scale"],intensity)
    m.prop("Base Color",tint.outputs[0])
    m.prop("Roughness",m.weighted([(roughness-.05,1),(grit,.10)]))
    m.relief([(clouds,.22,.006*strength),(grit,.36,.0042*strength),
              (scattered,.24,.0015*strength),(fine,.27,.0018*strength)])
    if charcoal:
        coverage = m.nodes.new("ShaderNodeOutputAOV")
        coverage.aov_name = "Charcoal"
        coverage.inputs["Value"].default_value = 1
    return m.mat


def main():
    proof = "proof" in sys.argv[sys.argv.index("--")+1:]
    dest = HERE/("proof-v2" if proof else "native-v2")
    dest.mkdir(exist_ok=True)
    scene = bpy.context.scene
    scene.name = "Tangi | Warm cream stoneware laptop"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    if not any(device.use for device in prefs.devices):
        raise RuntimeError("The Metal device used in the approved laptop is unavailable")
    scene.cycles.device = "GPU"
    screen = bpy.data.objects["16:10 pixel-registered unlit display"]
    l,t,r,b = SCREEN
    expected = ((l,t),(r,t),(r,b),(l,b))
    for vert, corner in zip(screen.data.vertices,expected,strict=True):
        actual = pixel(scene,screen.matrix_world@vert.co)
        assert all(abs(a-e)<.02 for a,e in zip(actual,corner)), (actual,corner)
    finishes = {old: stoneware(*params) for old,params in FINISHES.items()}
    for obj in scene.objects:
        if obj.type == "MESH":
            for slot in obj.material_slots:
                if slot.material and slot.material.name in finishes:
                    slot.material = finishes[slot.material.name]
    scene.render.resolution_percentage = 25 if proof else 100
    scene.cycles.samples = 40 if proof else 96
    scene.cycles.adaptive_threshold = .012 if proof else .009
    if not proof:
        bpy.context.preferences.filepaths.save_version = 0
        scene.render.filepath = "//laptop-v2-render.png"
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"laptop-v2.blend"))
    render_beauty(scene,dest)


if __name__ == "__main__":
    main()
