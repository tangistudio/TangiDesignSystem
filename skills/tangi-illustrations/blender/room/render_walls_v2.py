import math
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_wall import HERE, SIZE, Material, receiver
from render_mic import rgb


PIGMENTS = {"cream": ("fceec9", .43), "lilac": ("8865e3", .26)}


def limewash():
    m = Material("Hand-applied limewash | trowel, brush, sand", .88, .14)
    m.mat.displacement_method = "BOTH"

    def vector(operator, a, b):
        node = m.nodes.new("ShaderNodeVectorMath")
        node.operation = operator
        m.val(node.inputs[0], a)
        m.val(node.inputs[1], b)
        return node.outputs[0]

    def mask(value, low, high):
        node = m.nodes.new("ShaderNodeMapRange")
        node.interpolation_type = "SMOOTHSTEP"
        m.val(node.inputs["Value"], value)
        node.inputs["From Min"].default_value = low
        node.inputs["From Max"].default_value = high
        return node.outputs[0]

    def stroke(angle, scale, stretch, coords):
        rotate = m.nodes.new("ShaderNodeVectorRotate")
        rotate.rotation_type = "AXIS_ANGLE"
        m.val(rotate.inputs["Vector"], coords)
        rotate.inputs["Axis"].default_value = (0,1,0)
        rotate.inputs["Angle"].default_value = math.radians(angle)
        direction = vector("MULTIPLY", rotate.outputs[0], stretch)
        return m.noise(scale, 2.4, .58, direction)

    def cells(feature, scale, coords):
        node = m.nodes.new("ShaderNodeTexVoronoi")
        node.feature = feature
        m.val(node.inputs["Vector"], coords)
        node.inputs["Scale"].default_value = scale
        return node.outputs["Distance"]

    warp = m.noise(10, 2, .60, output="Color")
    warped = vector("ADD", m.xyz, vector("MULTIPLY", warp, (.090,.020,.080)))
    cloud = m.noise(6.7, 2.1, .61, warped)
    trowel = stroke(-34, 13, (.49,1,1.35), warped)
    cross = stroke(48, 19, (.47,1,1.29), warped)
    brush = stroke(-27, 38, (.44,1,1.48), warped)
    chips = m.noise(73, 2.1, .62)
    sand = m.noise(255, 2.3, .65)
    feather = mask(m.noise(22, 2, .65, warped), .47, .72)
    lip = m.op("SUBTRACT", mask(trowel,.47,.56), mask(trowel,.56,.67))
    ridge = m.op("MULTIPLY", lip, feather)
    pit = m.op("SUBTRACT", 1, mask(cells("F1", 98, warped), .095, .30))

    tint = mask(m.weighted([(cloud,.61),(trowel,.21),(cross,.12),(brush,.06)]), .385, .615)
    ramp = m.nodes.new("ShaderNodeValToRGB")
    ramp.label = "Limewash pigment, not painted-on shadows"
    m.val(ramp.inputs[0], tint)
    m.prop("Base Color", ramp.outputs[0])
    m.prop("Roughness", m.weighted([(chips,.12),(sand,.10),(.78,1)]))

    separate = m.nodes.new("ShaderNodeSeparateXYZ")
    m.val(separate.inputs[0], m.xyz)
    right = m.op("ADD", .88, m.op("MULTIPLY", mask(separate.outputs["X"],.46,2.0),.40))
    relief = m.weighted([(trowel,.29),(cross,.16),(brush,.22),
                         (ridge,.15),(chips,.15),(pit,-.11)])
    height = m.op("MULTIPLY", m.op("SUBTRACT", relief,.41), right)
    displacement = m.nodes.new("ShaderNodeDisplacement")
    displacement.label = "Physical trowel relief"
    m.val(displacement.inputs["Height"], height)
    displacement.inputs["Midlevel"].default_value = 0
    displacement.inputs["Scale"].default_value = .023
    output = next(n for n in m.nodes if n.type == "OUTPUT_MATERIAL")
    m.val(output.inputs["Displacement"], displacement.outputs[0])
    m.relief([(brush,.20,.004),(chips,.22,.0024),(pit,.27,.0017),(sand,.34,.00135)])
    return m, ramp.color_ramp


def relay_surface(scene, wall):
    a = receiver(scene,-.13,1.16)
    b = receiver(scene,1.13,-.16)
    nx, nz = 880, 560
    steps = [a.x+(b.x-a.x)*i/nx for i in range(nx+1)]
    verts = [(x,a.y,a.z+(b.z-a.z)*j/nz) for j in range(nz+1) for x in steps]
    stride = nx+1
    faces = [(i,i+1,i+stride+1,i+stride) for j in range(nz) for i in range(j*stride,j*stride+nx)]
    grid = bpy.data.meshes.new("Limewash | dense displacement surface")
    grid.from_pydata(verts, [], faces)
    grid.update()
    grid.polygons.foreach_set("use_smooth", [True]*len(faces))
    wall.data = grid


def main():
    args = sys.argv[sys.argv.index("--")+1:]
    proof = "proof" in args
    scene = bpy.context.scene
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    if not any(device.use for device in prefs.devices):
        raise RuntimeError("The Metal device used in the approved room is unavailable")
    scene.cycles.device = "GPU"
    scene.render.resolution_x, scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 24 if proof else 100
    scene.cycles.samples = 32 if proof else 96
    scene.cycles.adaptive_threshold = .012 if proof else .009
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "16"
    scene.render.image_settings.compression = 42
    bpy.data.collections["Room rig | Shared window and foliage gobo"].hide_render = False

    wall = bpy.data.objects["Room wall | uninterrupted lime plaster"]
    relay_surface(scene,wall)
    material, colors = limewash()
    wall.data.materials.append(material.mat)
    folder = HERE/("proof" if proof else "masters")
    for name,(pigment,contrast) in PIGMENTS.items():
        if ("cream" in args or "lilac" in args) and name not in args:
            continue
        scene.name = f"Tangi Room | {name.title()} limewash, round 2"
        for stop,gain in zip(colors.elements,(1-contrast,1+contrast),strict=True):
            stop.color = (*(c*gain for c in rgb(pigment)), 1.0)
        coating = folder/f"wall-{name}-v2.png"
        if not proof:
            material.mat.name = f"{name.title()} limewash | trowel, brush, sand"
            scene.render.filepath = f"//{coating.name}"
            bpy.context.preferences.filepaths.save_version = 0
            bpy.ops.wm.save_as_mainfile(filepath=str(HERE/f"tangi-room-{name}-v2.blend"))
        scene.render.filepath = str(coating)
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
