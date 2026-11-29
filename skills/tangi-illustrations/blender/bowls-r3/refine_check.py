import ast
from math import hypot, pi
from pathlib import Path
import sys

import bpy


HERE = Path(__file__).parent
V6 = "v6" in sys.argv
V5 = "v5" in sys.argv or V6
V4 = "v4" in sys.argv or V5
V3 = "v3" in sys.argv or V4
OUT = HERE / ("check-v6" if V6 else "check-v5" if V5 else "check-v4" if V4 else "check-v3" if V3 else "check-v2")
STEM = f"bowl-{OUT.name}"


def load_setup():
    path = HERE / "render_bowls.py"
    tree = ast.parse(path.read_text(), filename=str(path))
    tree.body = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))
                 or (isinstance(n, ast.Assign) and not isinstance(n.targets[0], ast.Tuple))]
    # The one tuple assignment that is configuration, not scene construction.
    wh = next(n for n in ast.parse(path.read_text()).body if isinstance(n, ast.Assign)
              and isinstance(n.targets[0], ast.Tuple) and n.targets[0].elts[0].id == "WIDTH")
    tree.body.append(wh)
    ns = {"__file__": str(path)}
    exec(compile(tree, str(path), "exec"), ns)
    ns["HERE"] = OUT
    return ns


# Physical size ratio, candidate frequency, discarded fraction, dent depth,
# pigment contrast, relief grain, mean roughness, green/red balance.
PEEL = {
    "Left side":    (.67, 64, .73, .17, .19, .63, .548, 1.012),
    "Right back":   (1.0, 53, .10, 1.0, 1.0, 1.0, .550, 1.000),
    "Left back":    (.75, 58, .28, .75, .73, .84, .553, 1.085),
    "Front middle": (.91, 49, .36, .58, .58, .66, .560, .905),
    "Right side":   (.58, 78, .17, .44, .52, .77, .524, 1.010),
}
if V3:
    PEEL.update({
        "Left side":    (.83, 60, .31, .55, .59, .75, .548, 1.012),
        "Left back":    (.91, 57, .17, .83, .84, .92, .553, 1.085),
        "Front middle": (.91, 51, .23, .69, .74, .80, .560, .905),
        "Right side":   (.78, 69, .13, .68, .77, .88, .524, 1.010),
    })


def tune_peel(fruit, name, color):
    size, frequency, thin, depth, pigment, grain, roughness, green = PEEL[name]
    graph = fruit.data.materials[0].node_tree
    n = graph.nodes
    bsdf = n["Principled BSDF"]
    base = bsdf.inputs["Base Color"].links[0].from_node.color_ramp
    for el, hue in zip(base.elements, ("e76512", "f57613", "fd8017", "ff911d"), strict=True):
        r, g, b = color(hue)
        el.color = (r, min(1, g*green), b, 1)
    if name == "Right back":
        return

    cells = next(node for node in n if node.type == "TEX_VORONOI")
    cells.inputs["Scale"].default_value = frequency
    # Frequency controls spacing; the distance curve independently sizes each dimple.
    keep = next(node for node in n if node.type == "VALTORGB"
                and node.inputs[0].links[0].from_node.type == "SEPARATE_COLOR")
    keep.color_ramp.elements[0].position = thin - .015
    keep.color_ramp.elements[1].position = thin + .015
    dent = keep.outputs[0].links[0].to_node
    roundness = dent.inputs[0].links[0].from_node.inputs[1].links[0].from_node
    size_factor = size * frequency / 53
    for el in roundness.color_ramp.elements:
        el.position *= size_factor
    for link in list(dent.outputs[0].links):
        node = link.to_node
        if node.operation == "MULTIPLY":
            # Scale only the dimple relief, preserving the base contour and height.
            node.inputs[1].default_value *= depth
        elif node.operation == "SUBTRACT":
            mul = n.new("ShaderNodeMath")
            mul.operation = "MULTIPLY"
            mul.inputs[1].default_value = pigment
            graph.links.new(dent.outputs[0], mul.inputs[0])
            graph.links.new(mul.outputs[0], node.inputs[1])
    for node in n:
        if node.type == "BUMP":
            node.inputs["Strength"].default_value *= grain
    ramp = bsdf.inputs["Roughness"].links[0].from_node.color_ramp
    for el in ramp.elements:
        v = el.color[0] + (roughness - .55)
        el.color = (v, v, v, 1)


def tune_leaves(mat, color):
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    ramp = bsdf.inputs["Base Color"].links[0].from_node.color_ramp
    for el, hue in zip(ramp.elements, ("4b7036", "6e973f", "99b951"), strict=True):
        el.color = (*color(hue), 1)
    bsdf.inputs["Roughness"].default_value = .58
    bsdf.inputs["Specular IOR Level"].default_value = .25
    bsdf.inputs["Coat Weight"].default_value = .10
    bsdf.inputs["Coat Roughness"].default_value = .48
    bsdf.inputs["Subsurface Weight"].default_value = .106
    for node in mat.node_tree.nodes:
        if node.type == "BUMP":
            node.inputs["Strength"].default_value *= .57


def checked_bisque(bowl, Material):
    m = Material("Warm cream bisque with absorbed dusty lilac", .745, .20)
    def op(kind, a, b=0):
        return m.op(kind, a, b)
    grain = m.noise(113, 2.5, .67)
    dust = m.noise(260, 2.1, .63)
    cloud = m.noise(5, 2.8, .57)
    cream = m.ramp(m.weighted([(cloud,.44),(grain,.38),(dust,.18)]),
                   [(.14,"e3d6c3"),(.49,"f4ebdc"),(.83,"fff5e6")])
    m.relief([(grain, .40, .0040), (dust, .27, .00235)])
    xyz = m.nodes.new("ShaderNodeSeparateXYZ")
    m.val(xyz.inputs[0], m.xyz)
    x, y, z = (xyz.outputs[key] for key in "XYZ")
    angle = op("ARCTAN2", y, x)
    radius = op("SQRT", op("ADD", op("MULTIPLY", x, x), op("MULTIPLY", y, y)))
    bend = op("SUBTRACT", m.noise(4.0, 1.35, .48), .5)
    jitter = op("SUBTRACT", m.noise(20, 1.5, .54), .5)
    phase = op("ADD", op("ADD", angle, pi/2), m.weighted([(bend,.027),(jitter,.004)]))
    # Slight, low-frequency sway; the grain is in the pigment, not a zigzagged outline.
    theta = op("ADD", phase, op("MULTIPLY", op("SINE", op("MULTIPLY", phase, 4)), .023))
    pitch = 2*pi/(20 if V3 else 22)
    index = op("ADD", op("DIVIDE", theta, pitch), .60)
    vdist = op("MULTIPLY", op("ABSOLUTE", op("SUBTRACT", op("FRACT", index), .5)),
               op("MULTIPLY", radius, pitch))
    wall = op("ADD", z, m.weighted([(bend, .043), (jitter, .006)]))
    hdist = 10
    for h in (.235, .475, .770, 1.105, 1.44 if V3 else 1.45):
        hdist = op("MINIMUM", hdist, op("ABSOLUTE", op("SUBTRACT", wall, h)))

    def streaks(scale):
        vec = m.nodes.new("ShaderNodeVectorMath")
        vec.operation = "MULTIPLY"
        m.val(vec.inputs[0], m.xyz)
        m.val(vec.inputs[1], scale)
        return m.noise(1, 2.0, .61, coords=vec.outputs[0])

    def stroke(distance, width, striation):
        width = op("ADD", width, m.weighted([(bend,.009),(jitter,.004)]))
        brush = m.ramp(op("DIVIDE", distance, width), [(0,1),(.45,.86),(.75,.50),(1.08,0)])
        transfer = op("ADD", .43, m.weighted([(striation,.75),(grain,.26),(dust,.10)]))
        return op("MULTIPLY", brush, transfer)

    v = stroke(vdist, .041 if V3 else .030, streaks((151,151,14)))
    h = stroke(hdist, .038 if V3 else .027, streaks((14,14,174)))
    rim_field = m.nodes.new("ShaderNodeAttribute")
    rim_field.attribute_name = "Paintable outside and outer rim"
    rim = rim_field.outputs["Fac"]
    # Ring index follows the rolled lip; height alone would also paint the inside.
    attr = bowl.data.attributes.new(rim_field.attribute_name, "FLOAT", "POINT")
    if V3:
        attr.data.foreach_set("value", [
            min(1, max(0, (140 - ((i-1)//264+1)) / 28)) if p.co.z > 1.3
            else max(0, min(1, (p.co.z - .055) / .08)) if i < 96*264 else 0
            for i, p in enumerate(bowl.data.vertices)
        ])
        # Keep full colour through the visible rolled edge; stagger the soft stop on top.
        rim = m.ramp(op("ADD", rim, m.weighted([(bend,.16),(jitter,.07)])),
                     [(.27,0),(.44,.58),(.64,1)])
    else:
        attr.data.foreach_set("value", [
            max(0, min(1, (123 - ((i-1)//264+1)) / 15)) *
            max(0, min(1, (p.co.z - .055) / .08))
            for i, p in enumerate(bowl.data.vertices)
        ])
    overlap = op("MINIMUM", v, h)
    transfer = op("MULTIPLY", rim, op("ADD", op("MAXIMUM", v, h),
                                      op("MULTIPLY", overlap, .16 if V3 else .29)))
    amount = op("MINIMUM", .96, op("MULTIPLY", transfer, .83))
    pigment = [(.18,"a88fbb"),(.50,"b7a0cc"),(.83,"c9b2db")] if V3 else [
        (.18,"8e6a99"),(.50,"9b80a8"),(.83,"b097b8")]
    lilac = m.ramp(m.weighted([(grain,.52),(cloud,.35),(dust,.13)]), pigment)
    mix = m.nodes.new("ShaderNodeMixRGB")
    m.val(mix.inputs[0], amount)
    m.val(mix.inputs[1], cream)
    m.val(mix.inputs[2], lilac)
    m.prop("Base Color", mix.outputs[0])
    if V3:
        paint = m.nodes.new("ShaderNodeOutputAOV")
        paint.aov_name = "Brush transfer"
        m.val(paint.inputs["Value"], amount)
    bowl.data.materials[0] = m.mat


def painted_glaze(bowl, Material, color):
    texture = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/bowl-check-texture-tile.png"
    image = bpy.data.images.load(str(texture), check_existing=True)
    image.colorspace_settings.name = "sRGB"
    rings, base, lip = 264, 32, 117
    mesh = bowl.data
    assert len(mesh.vertices) == 2 + 223*rings
    wraps = 6 if V5 else 3
    uv = mesh.uv_layers.new(name=f"Painted tile · {wraps} wraps")

    def ring_for(index):
        return (index - 1) // rings + 1

    def heights(row):
        return sum(mesh.vertices[1 + (row - 1)*rings + j].co.z for j in range(rings)) / rings

    base_z, lip_z = heights(base), heights(lip)
    lo, hi = .5/image.size[1], 1-.5/image.size[1]
    distance = {base: 0.0}
    profile = [mesh.vertices[1 + (row - 1)*rings].co for row in range(base, lip+1)]
    for row, (a, b) in enumerate(zip(profile, profile[1:]), base+1):
        distance[row] = distance[row-1] + hypot(b.x-a.x, b.z-a.z)
    if V5:
        # A check has the same physical pitch in both directions at the middle of the wall.
        pitch = 2*pi*1.36/(4*wraps)
        painted_band_step = .216
        print(f"Wall length {distance[lip]:.3f}; check pitch {pitch:.3f}", flush=True)
    for poly in mesh.polygons:
        rows = [ring_for(i) for i in poly.vertices]
        if max(rows) > lip or min(rows) < base:
            poly.material_index = 1
            continue
        columns = [(i-1) % rings for i in poly.vertices]
        seam = max(columns)-min(columns) > rings//2
        for loop, row, col in zip(poly.loop_indices, rows, columns, strict=True):
            index = mesh.loops[loop].vertex_index
            z = mesh.vertices[index].co.z
            v = (z-base_z)/(lip_z-base_z)
            # The crown rolls back down slightly: the V coordinate still advances outward to inward.
            if row >= 108:
                v = min(v, .98) if row == 108 else .98+.02*(row-108)/(lip-108)
            u = wraps * ((col+rings if seam and col == 0 else col)/rings) + .36
            if V5:
                # Top band's centre in the tile is at V=.891; leave room for the rolled lip.
                v = 1.928 - (distance[lip]-distance[row])*painted_band_step/pitch
            else:
                v = lo+(hi-lo)*max(0, min(1, v))
            uv.uv[loop].vector = (u, v)

    def satin(name):
        return Material(name, .63, .22)

    m = satin("Satin cream glaze · original painted tile")
    tex = m.nodes.new("ShaderNodeTexImage")
    tex.image, tex.extension, tex.interpolation = image, "REPEAT", "Linear"
    coords = m.nodes.new("ShaderNodeUVMap")
    coords.uv_map = uv.name
    m.links.new(coords.outputs["UV"], tex.inputs["Vector"])
    interior = satin("Plain cream · sampled from tile")
    if V5:
        def multiply(source, factors):
            gain = m.nodes.new("ShaderNodeVectorMath")
            gain.operation = "MULTIPLY"
            m.val(gain.inputs[0], source)
            m.val(gain.inputs[1], factors)
            return gain.outputs["Vector"]

        channels = m.nodes.new("ShaderNodeSeparateColor")
        m.val(channels.inputs[0], tex.outputs["Color"])
        lavender = m.op("SUBTRACT", channels.outputs["Blue"], channels.outputs["Green"])
        density = m.ramp(m.op("ADD", lavender, .10), [
            (.059, 0), (.10, .13), (.16, .53), (.23, .86), (.285, 1)])
        contrast = m.ramp(density, [(0, 0), (.28, .37), (.60, .91), (.85, .99), (1, 1)])
        sat = m.nodes.new("ShaderNodeHueSaturation")
        m.val(sat.inputs["Color"], tex.outputs["Color"])
        sat.inputs["Saturation"].default_value = 1.4
        mix = m.nodes.new("ShaderNodeMixRGB")
        gain = (1.05, 1.10, 1.04)
        if V6:
            mix.label = "Warm cream glaze + original lilac tile"
            mask = m.op("MULTIPLY", density, .8)
            mask.node.label = "80% of the original V5 paint-density mask"
            m.val(mix.inputs[0], mask)
            gain = (.920, .828, .465)
            cream = tuple(v*g for v,g in zip(color("ede7db"), gain, strict=True))
            fine_grain = m.noise(182, 2.0, .62)
            tint = m.op("ADD", .967, m.op("MULTIPLY", fine_grain, .066))
            cream_node = m.nodes.new("ShaderNodeVectorMath")
            cream_node.label = "Warm cream with fine clay grain"
            cream_node.operation = "SCALE"
            cream_node.inputs[0].default_value = cream
            m.val(cream_node.inputs["Scale"], tint)
            m.val(mix.inputs[1], cream_node.outputs["Vector"])
            m.val(mix.inputs[2], multiply(sat.outputs["Color"], (.164, .057, .475)))
            m.relief([(fine_grain,.23,.00060)])
            interior.relief([(interior.noise(182, 2.0, .62),.23,.00060)])
        else:
            m.val(mix.inputs[0], contrast)
            m.val(mix.inputs[1], multiply(tex.outputs["Color"], gain))
            m.val(mix.inputs[2], multiply(sat.outputs["Color"], (.276, .238, .325)))
        m.prop("Base Color", mix.outputs[0])
        interior.prop("Base Color", (*(v*g for v, g in zip(color("ede7db"), gain, strict=True)), 1))
    else:
        m.prop("Base Color", tex.outputs["Color"])
        interior.prop("Base Color", (*color("ede7db"), 1))
    mesh.materials[0] = m.mat
    mesh.materials.append(interior.mat)
    aov = bpy.context.view_layer.aovs.add()
    aov.name, aov.type = ("Paint density" if V5 else "Painted tile"), "VALUE"
    coverage = m.nodes.new("ShaderNodeOutputAOV")
    coverage.aov_name = aov.name
    m.val(coverage.inputs["Value"], density if V5 else 1)
    print(f"Tile {tuple(image.size)}; outer rings {base}–{lip}; {wraps} U repeats", flush=True)


def main():
    OUT.mkdir(exist_ok=True)
    rig = load_setup()
    scene, bowl, _ = rig["setup"]()
    r3 = rig["r3"]
    for name in PEEL:
        tune_peel(bpy.data.objects[name+" textured peel"], name, r3["rgb"])
        print(name, PEEL[name], flush=True)
    tune_leaves(r3["LEAF"], r3["rgb"])
    if V4:
        painted_glaze(bowl, r3["Material"], r3["rgb"])
    elif V3:
        aov = bpy.context.view_layer.aovs.add()
        aov.name, aov.type = "Brush transfer", "VALUE"
    if not V4:
        checked_bisque(bowl, r3["Material"])
    if V6 and not rig["PROOF"]:
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=str(OUT / f"{STEM}.blend"))
    if "shadow-only" not in rig["ARGS"]:
        rig["beauty"](scene, STEM)
    if "shadow" in rig["ARGS"] or "shadow-only" in rig["ARGS"]:
        rig["shadow"](scene, bowl)


if __name__ == "__main__":
    main()
