import math
from pathlib import Path
import sys

import bpy
from mathutils import Vector


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "retro-mic"))
from render_mic import Material, configure, mesh

SIZE = (6000, 3375)
WALL_Y = 4.25
SUNWARD = Vector((4.8, -4.05, 5.4)).normalized()


def plaster():
    m = Material("Warm lime plaster | trowelled, matte", .86, .16)
    stretch = m.nodes.new("ShaderNodeVectorMath")
    stretch.operation = "MULTIPLY"
    m.val(stretch.inputs[0], m.xyz)
    stretch.inputs[1].default_value = (.78, 1, 1.38)
    trowel = m.noise(10.5, 3.2, .61, stretch.outputs["Vector"])
    grain = m.noise(115, 2.4, .67)
    fine = m.noise(255, 2.2, .60)
    lime = m.weighted([(trowel, .28), (grain, .47), (fine, .25)])
    m.prop("Base Color", m.ramp(lime, [(.18, "e8d3ad"), (.52, "faebd1"), (.82, "fff4df")]))
    ridge = m.op("POWER", m.op("MULTIPLY", trowel, 1.14), 3.1)
    m.relief([(ridge, .31, .014), (grain, .24, .0025), (fine, .17, .00065)])
    return m.mat


def receiver(scene, u, v):
    basis = scene.camera.rotation_euler.to_matrix()
    right, up = basis @ Vector((1, 0, 0)), basis @ Vector((0, 1, 0))
    forward = basis @ Vector((0, 0, -1))
    w = scene.camera.data.ortho_scale
    p = scene.camera.location + (u-.5)*w*right + (.5-v)*w*SIZE[1]/SIZE[0]*up
    return p + ((WALL_Y-p.y)/forward.y)*forward


def scrim(name, coverage):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, links = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out = n.new("ShaderNodeOutputMaterial")
    transparent = n.new("ShaderNodeBsdfTransparent")
    opaque = n.new("ShaderNodeBsdfDiffuse")
    opaque.inputs["Color"].default_value = (0,0,0,1)
    mix = n.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = coverage
    links.new(transparent.outputs[0], mix.inputs[1])
    links.new(opaque.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], out.inputs[0])
    return m


def build_gobo(scene):
    group = bpy.data.collections.new("Room rig | Shared window and foliage gobo")
    scene.collection.children.link(group)
    group["Purpose"] = "Link this collection unchanged into all Tangi room setups. Hide from render for the plain wall."
    group["Reference_wall_y"] = WALL_Y
    group["Desk_top_at_60_percent_z"] = receiver(scene, .5, .60).z
    window = scrim("Window lattice | soft filtered daylight", .66)
    foliage = scrim("Leaf silhouettes | soft filtered daylight", .66)

    def object_for(name, poly, distance, mat):
        ob = mesh(name, [receiver(scene,*p) + SUNWARD*distance for p in poly],
                  [tuple(range(len(poly)))], mat)
        for parent in list(ob.users_collection):
            parent.objects.unlink(ob)
        group.objects.link(ob)
        ob.visible_camera = ob.visible_glossy = ob.visible_diffuse = False
        ob.visible_transmission = False
        ob.display_type = "WIRE"

    def bar(name, start, end, width, distance, material):
        a, b = Vector(start), Vector(end)
        d = b-a
        across = Vector((-d.y,d.x)).normalized()*width/2
        object_for(name, [a-across,b-across,b+across,a+across], distance, material)

    def leaf(name, start, end, width, bend, dist):
        a, b = Vector(start), Vector(end)
        along = b-a
        across = Vector((-along.y,along.x)).normalized()
        def edge(i, side):
            t = i/24
            arc = math.sin(math.pi*t)
            bulge = arc**.86*(1.17-.34*t)
            return a + t*along + across*(bend*arc+side*width*bulge)
        poly = [edge(i,1) for i in range(25)] + [edge(i,-1) for i in range(23,0,-1)]
        object_for(name, poly, dist, foliage)

    bar("Window | left jamb", (.949,-.12), (.768,1.22), .029, .33, window)
    bar("Window | upper cross rail", (.873,.443), (1.200,.099), .040, .33, window)
    bar("Window | lower cross rail", (.817,.866), (1.192,.474), .046, .33, window)
    bar("Window | outer stile", (1.077,-.12), (1.006,1.20), .027, .33, window)

    bar("Foliage | upright branch", (.916,1.10), (1.020,.353), .009, .295, foliage)
    bar("Foliage | arcing branch", (.940,.859), (.858,.607), .007, .283, foliage)
    leaves = (
        ((.971,.723), (.890,.590), .017, -.009),
        ((.955,.813), (.866,.735), .022, .012),
        ((.906,.756), (.848,.631), .014, -.013),
        ((.882,.682), (.876,.530), .015, .009),
        ((.981,.626), (.953,.474), .016, -.008),
        ((.994,.550), (1.052,.424), .018, .008),
        ((.968,.787), (1.032,.659), .020, .010),
        ((.945,.941), (1.027,.822), .022, -.010),
        ((.940,.966), (.847,.913), .021, .010),
        ((.931,1.027), (.850,.969), .018, -.008),
    )
    for i, (start,end,width,bend) in enumerate(leaves):
        leaf(f"Foliage | leaf {i+1:02d}", start, end, width, bend, .225+.011*(i%4))

    return group


def grade(scene, gains):
    group = bpy.data.node_groups.new("Room wall | display color calibration before AgX", "CompositorNodeTree")
    scene.compositing_node_group = group
    group.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    n, link = group.nodes, group.links.new
    raw = n.new("CompositorNodeRLayers")
    channels = n.new("CompositorNodeSeparateColor")
    combined = n.new("CompositorNodeCombineColor")
    link(raw.outputs["Image"], channels.inputs["Image"])
    for name, gain in zip(("Red","Green","Blue"), gains, strict=True):
        multiply = n.new("ShaderNodeMath")
        multiply.operation = "MULTIPLY"
        multiply.inputs[1].default_value = gain
        link(channels.outputs[name], multiply.inputs[0])
        link(multiply.outputs[0], combined.inputs[name])
    link(combined.outputs[0], n.new("NodeGroupOutput").inputs["Image"])


def main():
    args = sys.argv[sys.argv.index("--")+1:]
    proof = "proof" in args
    dest = HERE / ("proof" if proof else "masters")
    dest.mkdir(exist_ok=True)
    scene = configure()
    scene.name = "Tangi Room | Cream lime plaster"
    scene.render.resolution_x, scene.render.resolution_y = SIZE
    scene.render.resolution_percentage = 25 if proof else 100
    scene.cycles.samples = 32 if proof else 96
    scene.cycles.adaptive_threshold = .015 if proof else .009
    scene.cycles.transparent_max_bounces = 12
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 32
    scene.camera.data.lens = 50
    points = [receiver(scene,*p) for p in ((-1,2),(2,2),(2,-1),(-1,-1))]
    mesh("Room wall | uninterrupted lime plaster", points, [(0,1,2,3)], plaster())
    gobo = build_gobo(scene)
    grade(scene, (5.00, 4.76, 3.44))
    scene["Reuse"] = "Link the Shared window and foliage gobo collection without moving it; use this camera and the existing upper-right sun."
    scene["Plain wall"] = "Turn off the Shared window and foliage gobo collection in render. No other changes."
    scene["Layout"] = "Headline: x 25-75%, y 0-45%; desk compositing starts at 60% of the image height."
    scene.render.filepath = "//wall-cream.png"
    if not proof:
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-room-gobo.blend"))
    for name, hidden in (("wall-cream.png", False), ("wall-cream-plain.png", True)):
        if "lit-only" in args and hidden:
            continue
        gobo.hide_render = hidden
        scene.render.filepath = str(dest/name)
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
