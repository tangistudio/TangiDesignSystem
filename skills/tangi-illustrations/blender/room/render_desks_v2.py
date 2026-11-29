import math
from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from render_desk import HERE, SIZE, WALL_Y, Material, rgb


def subdivide(slab, camera):
    profile = [tuple(v.co[1:]) for v in slab.data.vertices[:67]]
    back, nose = profile[:2]
    profile = [(back[0]+(nose[0]-back[0])*j/360,back[1]) for j in range(360)] + profile[1:]
    nx = 960
    half_width = camera.data.ortho_scale*.64
    center = camera.location.x
    xs = [center-half_width+2*half_width*i/nx for i in range(nx+1)]
    verts = [(x,y,z) for y,z in profile for x in xs]
    stride = nx+1
    faces = [(a,a+stride,a+stride+1,a+1)
             for j in range(len(profile)-1) for a in range(j*stride,j*stride+nx)]
    data = bpy.data.meshes.new("Desk | Dense top and bullnose for physical relief")
    data.from_pydata(verts, [], faces)
    data.update()
    data.polygons.foreach_set("use_smooth",[True]*len(faces))
    slab.data = data
    return back[1], nose[0]


def surface(variant, z, nose, camera):
    sage = variant == "sage"
    finish = "Marbled sage linoleum" if sage else "Hand-trowelled blush plaster"
    m = Material(finish, .81 if sage else .86, .17 if sage else .15)
    m.mat.displacement_method = "BOTH"

    def op(name,a,b):
        return m.op(name,a,b)

    def mask(value,low,high):
        node = m.nodes.new("ShaderNodeMapRange")
        node.interpolation_type = "SMOOTHSTEP"
        m.val(node.inputs["Value"],value)
        node.inputs["From Min"].default_value = low
        node.inputs["From Max"].default_value = high
        return node.outputs[0]

    def scale(color, value):
        node = m.nodes.new("ShaderNodeVectorMath")
        node.operation = "SCALE"
        m.val(node.inputs[0],color)
        m.val(node.inputs["Scale"],value)
        return node.outputs[0]

    def mix(a,b,factor):
        node = m.nodes.new("ShaderNodeMixRGB")
        for socket,value in zip(node.inputs,(factor,a,b),strict=True):
            m.val(socket,value)
        return node.outputs[0]

    separate = m.nodes.new("ShaderNodeSeparateXYZ")
    m.val(separate.inputs[0],m.xyz)
    x,y,level = separate.outputs
    width = camera.data.ortho_scale
    angle = op("MULTIPLY",op("SUBTRACT",x,camera.location.x),math.tau/width)
    radius = width/math.tau
    ring_x = op("MULTIPLY",op("SINE",angle,0),radius)
    ring_y = op("MULTIPLY",op("COSINE",angle,0),radius)
    down = op("SUBTRACT",z,level)
    angle = op("ARCTAN2",op("MAXIMUM",0,op("DIVIDE",op("SUBTRACT",nose,y),.137)),
               op("SUBTRACT",1,op("DIVIDE",down,.081)))
    depth = op("SUBTRACT",op("MAXIMUM",nose,y),op("MULTIPLY",angle,.114))

    def tex(freq,detail,roughness,stretch=1,across=1,flow=None,voronoi=False):
        coords = m.nodes.new("ShaderNodeCombineXYZ")
        m.val(coords.inputs["X"],op("MULTIPLY",ring_x,across))
        m.val(coords.inputs["Y"],op("MULTIPLY",ring_y,across))
        v = op("MULTIPLY",depth,stretch)
        m.val(coords.inputs["Z"],v if flow is None else op("ADD",v,flow))
        node = m.nodes.new("ShaderNodeTexVoronoi" if voronoi else "ShaderNodeTexNoise")
        if voronoi:
            node.voronoi_dimensions = "4D"
        else:
            node.noise_dimensions = "4D"
            node.inputs["Roughness"].default_value = roughness
        node.inputs["Detail"].default_value = detail
        node.inputs["Scale"].default_value = freq
        node.inputs["W"].default_value = 2.71
        m.val(node.inputs["Vector"],coords.outputs[0])
        return node.outputs["Distance" if voronoi else "Fac"]

    grain = tex(180,2.1,.60,.84)
    small = tex(74,2.0,.62,.67)
    chips = tex(43,0,.50,.53,voronoi=True)
    fleck = mask(op("SUBTRACT",1,chips),.62,.80)
    turn = tex(7,2.1,.58,.52,.65)
    flow = op("MULTIPLY",op("SUBTRACT",turn,.50),.15 if sage else .08)
    if sage:
        marble = tex(16,2.3,.55,.72,.26,flow)
        river = tex(9,2.4,.62,.62,.35,flow)
        tonal = mask(m.weighted([(marble,.63),(river,.37)]),.23,.77)
        accent = mask(tex(31,2,.61,.52,.40,flow),.61,.80)
        colors = ("354f45","405e52","506e5e")
        light_fleck = (*rgb("849589"),1)
        dark_fleck = (*rgb("243d34"),1)
        coarse = m.weighted([(marble,.33),(small,.38),(accent,.13),(fleck,-.10)])
    else:
        cloud = tex(8,2.4,.6,.51,.81,flow)
        trowel = tex(19,2.3,.58,.61,.48,flow)
        cross = tex(23,2.3,.61,.35,.85,op("MULTIPLY",flow,-1.7))
        tonal = mask(m.weighted([(cloud,.48),(trowel,.32),(cross,.20)]),.25,.75)
        lip = op("SUBTRACT",mask(trowel,.45,.56),mask(trowel,.56,.67))
        ridge = op("MULTIPLY",lip,mask(cross,.48,.73))
        colors = ("8a555d","9a6469","ad7775")
        light_fleck = (*rgb("b98984"),1)
        dark_fleck = (*rgb("78434c"),1)
        coarse = m.weighted([(trowel,.26),(cross,.20),(ridge,.24),(small,.26),(fleck,-.13)])
    ramp = m.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    ramp.color_ramp.elements.new(.50)
    for stop,code in zip(ramp.color_ramp.elements,colors,strict=True):
        stop.color = (*rgb(code),1)
    m.val(ramp.inputs[0],tonal)
    diced = mix(light_fleck,dark_fleck,mask(tex(25,1.2,.60,.63),.39,.62))
    color = mix(ramp.outputs[0],diced,op("MULTIPLY",fleck,.58 if sage else .28))

    # Keep the original contact and underside shading, then soften wear on the bullnose.
    back = op("SUBTRACT",WALL_Y,y)
    near_wall = op("SUBTRACT",1,op("MULTIPLY",op("POWER",math.e,op("MULTIPLY",back,-18)),.40))
    under = op("SUBTRACT",1,op("MULTIPLY",op("MINIMUM",1,op("MAXIMUM",0,op(
        "MULTIPLY",op("SUBTRACT",down,.045),8))),.24))
    wear_line = op("SUBTRACT",mask(down,.011,.061),mask(down,.087,.141))
    wear = op("MULTIPLY",wear_line,m.weighted([(.48,1),(turn,.52)]))
    color = mix(color,light_fleck,op("MULTIPLY",wear,.14 if sage else .13))
    m.prop("Base Color",scale(color,op("MULTIPLY",near_wall,under)))
    m.prop("Roughness",m.weighted([(.76 if sage else .81,1),(grain,.10),(wear,-.13)]))

    keep_edges = op("MULTIPLY",mask(back,.018,.062),op("SUBTRACT",1,mask(down,.138,.150)))
    amplitude = op("MULTIPLY",keep_edges,op("SUBTRACT",1,op("MULTIPLY",wear,.25)))
    disp = m.nodes.new("ShaderNodeDisplacement")
    m.val(disp.inputs["Height"],op("MULTIPLY",op("SUBTRACT",coarse,.34),amplitude))
    disp.inputs["Midlevel"].default_value = 0
    disp.inputs["Scale"].default_value = .009 if sage else .024
    output = next(n for n in m.nodes if n.type == "OUTPUT_MATERIAL")
    m.val(output.inputs["Displacement"],disp.outputs[0])
    m.relief([(small,.27,.0032 if sage else .0056),(fleck,.20,.0014),(grain,.30,.0013)])
    return m.mat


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
    scene.render.resolution_x,scene.render.resolution_y = SIZE if not proof else (1440,370)
    scene.render.resolution_percentage = 100
    scene.cycles.samples = 32 if proof else 96
    scene.cycles.adaptive_threshold = .012 if proof else .009
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "16"
    scene.render.image_settings.compression = 42
    slab = bpy.data.objects["Linoleum slab | full-width rolled bullnose"]
    z,nose = subdivide(slab,scene.camera)
    folder = HERE/("proof" if proof else "masters")
    for variant in ("sage","blush"):
        if ("sage" in args or "blush" in args) and variant not in args:
            continue
        scene.name = f"Tangi Room | {variant.title()} desk, round 2"
        slab.name = f"{variant.title()} desk | Textured top and rolled bullnose"
        slab.data.materials.clear()
        slab.data.materials.append(surface(variant,z,nose,scene.camera))
        if not proof:
            bpy.context.preferences.filepaths.save_version = 0
            scene.render.filepath = f"//desk-{variant}-v2-render.png"
            bpy.ops.wm.save_as_mainfile(filepath=str(HERE/f"tangi-room-desk-{variant}-v2.blend"))
        scene.render.filepath = str(folder/f"desk-{variant}-v2-render.png")
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main()
