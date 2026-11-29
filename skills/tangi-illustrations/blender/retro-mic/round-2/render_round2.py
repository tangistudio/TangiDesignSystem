import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Quaternion, Vector


HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import render_mic as r1


PITCH = math.radians(12.5)
AXIS = Vector((0, math.cos(PITCH), -math.sin(PITCH)))
UP = Vector((0, math.sin(PITCH), math.cos(PITCH)))
RIGHT = Vector((1, 0, 0))
PIVOT = Vector((-.373, 0, r1.PIVOT))


def satin_gold():
    m = r1.Material("Shared satin antique gold", .39, .26)
    m.prop("Metallic", 1.0)
    m.prop("Anisotropic", .67)
    tangent = m.nodes.new("ShaderNodeTangent")
    tangent.direction_type = "UV_MAP"
    tangent.uv_map = "Brush direction"
    m.prop("Tangent", tangent.outputs[0])
    uv = m.nodes.new("ShaderNodeUVMap")
    uv.uv_map = tangent.uv_map

    def streaks(scale, detail):
        scale_vector = m.nodes.new("ShaderNodeVectorMath")
        scale_vector.operation = "MULTIPLY"
        m.val(scale_vector.inputs[0], uv.outputs[0])
        scale_vector.inputs[1].default_value = scale
        return m.noise(1, detail, .55, scale_vector.outputs[0])

    fine = streaks((48, 560, 1), 2.0)
    satin = streaks((31, 170, 1), 2.5)
    scratch = m.ramp(streaks((39, 373, 1), 1.2), [(.64, 0), (.82, 1)])
    patina = m.noise(16, 3.1)
    tint = m.weighted([(fine,.31),(satin,.36),(patina,.33),(scratch,-.12)])
    m.prop("Base Color", m.ramp(tint, [
        (.23, "bd8b43"), (.48, "e5b763"), (.77, "f6d586")]))
    m.prop("Roughness", m.weighted([(1,.352),(fine,.047),(satin,.038),(scratch,.011)]))
    m.relief([(satin,.23,.0016),(fine,.41,.00115),(scratch,.25,.00066)])
    return m.mat


def reflected_environment(scene):
    nodes = scene.world.node_tree.nodes
    links = scene.world.node_tree.links
    ambient = nodes["Background"]
    output = nodes["World Output"]
    graph = nodes.new("ShaderNodeTexCoord")
    env = nodes.new("ShaderNodeRGB")
    env.outputs[0].default_value = (*r1.rgb("ecdbaf"), 1)
    color = env.outputs[0]
    for label, direction, tint, low, high, intensity in (
        ("Tall warm upper-right reflection", (.67,-.59,.48), "fff1ce", .54, .978, 1.91),
        ("Soft card on camera left", (-.66,-.55,.24), "f9e6c1", .63, .995, .66),
        ("Warm desk bounce", (.07,-.24,-.97), "edcea1", .56, .99, .22),
    ):
        dot = nodes.new("ShaderNodeVectorMath")
        dot.operation = "DOT_PRODUCT"
        links.new(graph.outputs["Normal"], dot.inputs[0])
        dot.inputs[1].default_value = Vector(direction).normalized()
        ramp = nodes.new("ShaderNodeMapRange")
        ramp.label = label
        ramp.interpolation_type = "SMOOTHERSTEP"
        links.new(dot.outputs["Value"], ramp.inputs["Value"])
        for key, value in (("From Min",low),("From Max",high),("To Min",0),("To Max",intensity)):
            ramp.inputs[key].default_value = value
        add = nodes.new("ShaderNodeMixRGB")
        add.blend_type = "ADD"
        links.new(ramp.outputs[0], add.inputs[0])
        links.new(color, add.inputs[1])
        add.inputs[2].default_value = (*r1.rgb(tint), 1)
        color = add.outputs[0]
    dome = nodes.new("ShaderNodeBackground")
    dome.inputs["Strength"].default_value = .66
    links.new(color, dome.inputs["Color"])
    glossy = nodes.new("ShaderNodeLightPath")
    world = nodes.new("ShaderNodeMixShader")
    links.new(glossy.outputs["Is Glossy Ray"], world.inputs[0])
    links.new(ambient.outputs[0], world.inputs[1])
    links.new(dome.outputs[0], world.inputs[2])
    links.new(world.outputs[0], output.inputs["Surface"])


def lathe_brush(obj, around=False, planar_caps=False):
    data = obj.data
    uv = data.uv_layers.new(name="Brush direction")
    for face in data.polygons:
        coords = [data.vertices[data.loops[i].vertex_index].co for i in face.loop_indices]
        angles = [math.atan2(v.y,v.x)/math.tau for v in coords]
        if max(angles)-min(angles) > .5:
            angles = [a+1 if a<0 else a for a in angles]
        for i,v,a in zip(face.loop_indices,coords,angles,strict=True):
            radius = math.hypot(v.x,v.y)
            if planar_caps and abs(face.normal.z) > .95:
                uv.data[i].uv = (v.x, v.y)
            elif around:
                uv.data[i].uv = (a, v.z + (.62-radius))
            else:
                uv.data[i].uv = (v.z + .55*(r1.RADIUS-radius), a)


def rounded_path(start, segments):
    path = [Vector(start)]
    for a,b,c in segments:
        p0, p1, p2, p3 = path[-1], Vector(a), Vector(b), Vector(c)
        for i in range(1, 33):
            t = i/32
            k = 1-t
            path.append(k**3*p0+3*k*k*t*p1+3*k*t*t*p2+t**3*p3)
    return path


def rail(name, positions, mat):
    corners = ((.042,.022,0),(-.042,.022,90),(-.042,-.022,180),(.042,-.022,270))
    ring = [(x+.011*math.cos(math.radians(a+i*15)),
             y+.011*math.sin(math.radians(a+i*15)))
            for x,y,a in corners for i in range(7)]
    n = len(ring)
    verts, faces, distances = [], [], [0.]
    for i, pos in enumerate(positions):
        a = positions[max(0,i-1)]
        b = positions[min(len(positions)-1,i+1)]
        tangent = (b-a).normalized()
        width = tangent.cross(AXIS).normalized()
        depth = width.cross(tangent).normalized()
        verts.extend(pos+u*width+v*depth for u,v in ring)
        if i:
            distances.append(distances[-1]+(pos-a).length)
        if i < len(positions)-1:
            k = i*n
            faces.extend((k+j,k+(j+1)%n,k+(j+1)%n+n,k+j+n) for j in range(n))
    faces.extend((tuple(reversed(range(n))),tuple((len(positions)-1)*n+j for j in range(n))))
    ob = r1.obmesh(name, verts, faces)
    ob.data.materials.append(mat)
    uv = ob.data.uv_layers.new(name="Brush direction")
    for f in ob.data.polygons[:-2]:
        f.use_smooth = True
        idx = [ob.data.loops[i].vertex_index for i in f.loop_indices]
        across = [i%n for i in idx]
        if max(across)-min(across) == n-1:
            across = [n if k==0 else k for k in across]
        for i,j,v in zip(f.loop_indices,idx,across,strict=True):
            uv.data[i].uv = (distances[j//n], .36*v/n)
    return ob


def stand(gold):
    old_back, old_front = r1.stand(gold, gold)
    base, foot, post = old_front[:3]
    for ob in old_back + old_front[3:]:
        bpy.data.objects.remove(ob, do_unlink=True)
    near_top = PIVOT - .390*AXIS
    bend = Vector((PIVOT.x, near_top.y, 1.03))
    join = Vector((.064, .010, .742))
    near = rail("Front J-arm | constant slim section",
                [near_top]+rounded_path(bend, [
                    ((bend.x,bend.y,.792),(-.229,-.327,.743),(-.131,-.258,.742)),
                    ((-.056,-.203,.741),(.045,-.099,.742),join),
                ]), gold)
    far_top = PIVOT + .390*AXIS
    far = rail("Tucked far half of the U-yoke", rounded_path(far_top, [
        ((-.19,.398,1.976),(.160,.410,1.976),(.203,.410,1.785)),
        ((.228,.410,1.678),(.238,.407,1.270),(.241,.381,1.067)),
        ((.245,.357,.891),(.198,.255,.744),(.095,.120,.742)),
        ((.073,.089,.742),(.062,.04,.742),(.062,-.006,.742)),
    ]), gold)
    front, back = [base,foot,post,near], [far]
    for group, sign in ((front,-1),(back,1)):
        direction = sign*AXIS
        radius = .122 if sign==-1 else .108
        specifications = (
            ("Axle bushing", .053, .121, .348, .006, False),
            ("Machined pivot rim", radius, .061, .428, .008, True),
            ("Brushed knob face", radius-.020, .022, .464, .007, True),
        )
        for label, rad, thick, dist, bevel, around in specifications:
            part = r1.cylinder(label, rad, thick, PIVOT+dist*direction, direction, gold, bevel)
            lathe_brush(part, around, planar_caps=True)
            group.append(part)
    for item in (base,foot,post):
        lathe_brush(item, item is not post)
    return back, front


def capsule_attachment(gold):
    sections = []
    for sign in (-1,1):
        direction = sign * AXIS
        cradle = r1.cylinder("Small capsule mounting ear", .056, .147,
                             Vector((-.308,0,r1.PIVOT))+.020*direction,
                             RIGHT, gold, .012)
        axle = r1.cylinder("Capsule pivot sleeve", .047, .541,
                           PIVOT+.045*direction, AXIS, gold, .006)
        for item in (cradle,axle):
            lathe_brush(item, True, planar_caps=True)
            sections.append(item)
    return sections


def main():
    scene = r1.configure()
    reflected_environment(scene)
    gold = satin_gold()
    middle = r1.head(gold, gold)
    for item in middle:
        if item.data.materials[0] == gold:
            lathe_brush(item, item != middle[0])
    middle += capsule_attachment(gold)
    back, front = stand(gold)
    pivot = PIVOT+r1.ORIGIN
    carrier = bpy.data.objects.new("Left-edge capsule pivot", None)
    bpy.context.collection.objects.link(carrier)
    carrier.location = pivot
    carrier.rotation_mode = "QUATERNION"
    for ob in middle:
        ob.parent = carrier
        ob.location -= PIVOT
    for ob in back+front:
        ob.location += r1.ORIGIN
    out = HERE / ("proof" if r1.PROOF else "native")
    out.mkdir(exist_ok=True)
    bpy.context.view_layer.update()
    xy = r1.pixel(scene, pivot)
    assert xy == r1.pixel(scene,pivot-.475*AXIS) or (
        max(abs(a-b) for a,b in zip(xy,r1.pixel(scene,pivot-.475*AXIS))) < .002)
    metadata = dict(canvas=list(r1.SIZE), near_knob_px=xy, far_knob_px=xy, axle_midpoint_px=xy,
                    preview_screen_degrees=28, preview_axle_degrees=28)
    (out/"mic-pivot.json").write_text(json.dumps(metadata,indent=2)+"\n")
    all_meshes = back+middle+front

    def render(part, visible):
        path = out/f"mic-{part}.png"
        if path.exists():
            return
        for ob in all_meshes:
            ob.hide_render = ob not in visible
        scene.render.filepath = str(path)
        bpy.ops.render.render(write_still=True)

    if r1.PROOF:
        render("upright", all_meshes)
        carrier.rotation_quaternion = Quaternion(AXIS,math.radians(28))
        render("preview", all_meshes)
        return
    if "approved" not in r1.ARGS:
        raise RuntimeError("The native renders require approval of the preview.")
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"retro-desk-mic-round-2.blend"))
    render("back", back)
    render("capsule", middle)
    render("front", front)
    carrier.rotation_quaternion = Quaternion(AXIS,math.radians(28))
    render("preview", all_meshes)
    carrier.rotation_quaternion = Quaternion(AXIS,0)
    for ob in all_meshes:
        ob.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=200)
    catcher = bpy.context.object
    catcher.name = "Transparent Cycles shadow catcher"
    catcher.is_shadow_catcher = True
    floor = r1.Material("Neutral shadow-catcher surface", .90, .22)
    floor.prop("Base Color", (.45,.45,.45,1))
    catcher.data.materials.append(floor.mat)
    scene.render.use_border = True
    scene.render.use_crop_to_border = False
    scene.render.border_min_y, scene.render.border_max_y = 0, .66
    render("shadow", all_meshes)


if __name__ == "__main__":
    main()
