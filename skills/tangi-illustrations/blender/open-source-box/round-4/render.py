import importlib.util
import json
from math import cos, exp, pi, radians, sin, sqrt
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
ROUND3 = HERE.parent/"round-3"
spec = importlib.util.spec_from_file_location("round_three",ROUND3/"render.py")
r3 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r3)
r2 = r3.r2
W,D,H = r3.W,r3.D,r3.H
TARGET = r2.TARGET.with_name("box-target-v2.png")


def cardboard():
    stock = bpy.data.materials["Uncoated caramel kraft | pressed paper fibres"]
    bumps = [n for n in stock.node_tree.nodes if n.type == "BUMP"]
    for node,factor in zip(bumps,(1.10,1.66,1.14,1.11,1.25),strict=True):
        node.inputs["Distance"].default_value *= factor
    for node in stock.node_tree.nodes:
        if (node.type == "MATH" and node.operation == "MULTIPLY" and node.inputs[0].is_linked
                and node.inputs[0].links[0].from_node.type == "ATTRIBUTE"
                and node.inputs[0].links[0].from_node.attribute_name == "Corner wear"):
            node.inputs[1].default_value = .106


def materials(obj):
    art = obj.data.materials[0]
    nodes,links = art.node_tree.nodes,art.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    image = next(n for n in nodes if n.type=="TEX_IMAGE")
    bsdf.inputs["Roughness"].default_value = .27
    bsdf.inputs["Specular IOR Level"].default_value = .38
    bsdf.inputs["Coat Weight"].default_value = .40
    bsdf.inputs["Coat Roughness"].default_value = .27
    coverage = nodes.new("ShaderNodeMapRange")
    coverage.interpolation_type = "SMOOTHSTEP"
    coverage.inputs["From Min"].default_value = .27
    coverage.inputs["From Max"].default_value = .84
    links.new(image.outputs["Alpha"],coverage.inputs["Value"])
    edge = nodes.new("ShaderNodeMixRGB")
    edge.inputs[1].default_value = (.97,.955,.92,1)
    links.new(coverage.outputs[0],edge.inputs[0])
    links.new(image.outputs["Color"],edge.inputs[2])
    links.new(edge.outputs[0],bsdf.inputs["Base Color"])
    coords = nodes.new("ShaderNodeTexCoord")
    fibre = nodes.new("ShaderNodeTexNoise")
    fibre.inputs["Scale"].default_value = 156
    fibre.inputs["Detail"].default_value = 2.4
    fibre.inputs["Roughness"].default_value = .68
    links.new(coords.outputs["Object"],fibre.inputs["Vector"])
    separate = nodes.new("ShaderNodeSeparateColor")
    links.new(image.outputs["Color"],separate.inputs["Color"])
    rg, rgb = [nodes.new("ShaderNodeMath") for _ in range(2)]
    rg.operation = rgb.operation = "MINIMUM"
    links.new(separate.outputs["Red"],rg.inputs[0])
    links.new(separate.outputs["Green"],rg.inputs[1])
    links.new(rg.outputs[0],rgb.inputs[0])
    links.new(separate.outputs["Blue"],rgb.inputs[1])
    strength = nodes.new("ShaderNodeMapRange")
    strength.interpolation_type = "SMOOTHSTEP"
    for key,val in (("From Min",.74),("From Max",.97),("To Min",.105),("To Max",.36)):
        strength.inputs[key].default_value = val
    links.new(rgb.outputs[0],strength.inputs["Value"])
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Distance"].default_value = .00135
    links.new(strength.outputs[0],bump.inputs["Strength"])
    links.new(fibre.outputs["Fac"],bump.inputs["Height"])
    links.new(bump.outputs["Normal"],bsdf.inputs["Normal"])
    links.new(bump.outputs["Normal"],bsdf.inputs["Coat Normal"])
    backing = bpy.data.materials.get("Warm-white vinyl backing and die-cut edge")
    if backing is None:
        backing = bpy.data.materials.new("Warm-white vinyl backing and die-cut edge")
        backing.use_nodes = True
        rear = backing.node_tree.nodes.get("Principled BSDF")
        rear.inputs["Base Color"].default_value = (.91,.87,.80,1)
        rear.inputs["Roughness"].default_value = .43
    obj.data.materials.append(backing)
    shell,bevel = obj.modifiers
    shell.thickness = .0042
    shell.offset = -1
    shell.material_offset = 1
    shell.material_offset_rim = 1
    bevel.width,bevel.segments = .0011,3


def fold_tag(u,v):
    width,height = .727,.411
    # Distance along the commercial sticker blank; the seam is at 60% of the art.
    s = (u-.60)*width
    z = r2.z_for_pixel(W,-D,830)+(.5-v)*height-.01*s-.080*(sqrt(s*s+.008**2)-.008)
    radius = .076+(.070-.076)*max(0,min(1,(z-.105)/(H-.067-.105)))
    stand = .0046
    arc = (radius+stand)*pi/4
    if s < -arc:
        x,y = W-radius+(s+arc),-D-stand
    elif s > arc:
        x,y = W+stand,-D+radius+(s-arc)
    else:
        theta = s/(radius+stand)-pi/4
        x,y = (W-radius+(radius+stand)*cos(theta),
               -D+radius+(radius+stand)*sin(theta))
    # A shallow set in the film catches a vertical highlight where the two faces meet.
    crease = .00085*exp(-(s/.012)**2)
    return x-crease,y+crease,z


def curl(u,v,width,height,*,fruit):
    if fruit:
        # Curl the outside of the orange below its leaf, rather than lifting the leaf tip.
        center = (.816,.408)
        axis = Vector((.94,.342)).normalized()
        start, radius, maximum, breadth = .034,.0190,2.61,.135
    else:
        center = (.882,.174)
        axis = Vector((.79,.613)).normalized()
        start, radius, maximum, breadth = .035,.021,.84,.085
    p = Vector(((u-center[0])*width,(center[1]-v)*height))
    shift = p.dot(axis)
    cross = p.dot(Vector((-axis.y,axis.x)))
    start += .052*(cross/breadth)**2
    length = max(0,shift-start)
    angle = min(length/radius,maximum)
    gap = radius*(1-cos(angle))
    slide = radius*sin(angle)+max(0,length-radius*angle)*cos(angle)-length
    gap += max(0,length-radius*angle)*sin(angle)
    return slide*axis.x,slide*axis.y,gap


def stickers():
    bounds = json.loads((ROUND3/"sticker-contours.json").read_text())
    specs = {"oss-heart":("front",286,590,.936,.566,0),
             "star":("right",549,633,.402,.350,8),
             "tangerine":("right",791,661,.652,.684,6)}
    for name in (*specs,"code-tag"):
        ob = bpy.data.objects[f"Supplied vinyl | {name}"]
        g = ob.data
        uv = [None]*len(g.vertices)
        for loop,entry in zip(g.loops,g.uv_layers.active.data,strict=True):
            uv[loop.vertex_index] = tuple(entry.uv)
        u0,v0,u1,v1 = bounds[name]["bounds"]
        if name != "code-tag":
            side,px,py,width,height,angle = specs[name]
            angle = radians(angle)
            if side == "front":
                x = W+(px-r2.PIN[0])*r2.SPAN/(1024*cos(r2.YAW))
                z = r2.z_for_pixel(x,-D,py)
            else:
                x = -D+(px-r2.PIN[0])*r2.SPAN/(-1024*sin(r2.YAW))
                z = r2.z_for_pixel(W,x,py)
        max_lift = 0
        for vert,(u,v) in zip(g.vertices,uv,strict=True):
            u,v = (u-u0)/(u1-u0),(1-v-v0)/(v1-v0)
            if name == "code-tag":
                vert.co = fold_tag(u,v)
                continue
            xx, yy = (u-.5)*width,(.5-v)*height
            dx, dz, lift = curl(u,v,width,height,fruit=name=="tangerine") if name != "star" else (0,0,0)
            max_lift = max(max_lift,lift)
            xx,yy = xx+dx,yy+dz
            tx = x+cos(angle)*xx-sin(angle)*yy
            tz = z+sin(angle)*xx+cos(angle)*yy
            stand = .0046+lift
            vert.co = (tx,-D-stand,tz) if side == "front" else (W+stand,tx,tz)
        if name == "tangerine":
            assert .025 < max_lift < .055, max_lift
        elif name == "oss-heart":
            assert .004 < max_lift < .014, max_lift
        g.update()
        facing = Vector((0,-1,0) if name=="oss-heart" else (1,-.60,0) if name=="code-tag" else (1,0,0))
        if sum(p.area*p.normal.dot(facing) for p in g.polygons) < 0:
            for poly in g.polygons:
                poly.flip()
            g.update()
        materials(ob)
        print(f"{name}: maximum lift {max_lift:.5f}",flush=True)


def render(sc,name):
    sc.render.filepath = str(HERE/f"{name}-ungraded.png")
    bpy.ops.render.render(write_still=True)


def detail(sc,name,bounds):
    sc.render.use_border = sc.render.use_crop_to_border = True
    sc.render.border_min_x,sc.render.border_min_y,sc.render.border_max_x,sc.render.border_max_y = bounds
    render(sc,name)


def main():
    sc = bpy.context.scene
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    sc.cycles.device = "GPU" if any(d.use for d in prefs.devices) else "CPU"
    image = bpy.data.images.load(str(TARGET))
    image.pack()
    guide = sc.camera.data.background_images[0]
    guide.image = image
    guide.scale = 1
    cardboard()
    stickers()
    bpy.context.view_layer.update()
    for n in sc.compositing_node_group.nodes:
        if n.type=="OUTPUT_FILE":
            n.directory = str(HERE)
    sc.render.use_border = sc.render.use_crop_to_border = False
    sc.render.resolution_x = sc.render.resolution_y = 1200
    sc.render.resolution_percentage = 100
    sc.cycles.samples = 84
    sc.render.filepath = str(HERE/"preview-ungraded.png")
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-open-source-box-v4.blend"))
    render(sc,"preview")
    sc.compositing_node_group = None
    sc.render.resolution_x = sc.render.resolution_y = 3200
    detail(sc,"corner",(.337,.162,.589,.371))
    detail(sc,"peel",(.621,.254,.819,.510))


if __name__ == "__main__":
    main()
