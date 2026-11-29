import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "round-4"))
import render_round4 as r4

r1, r2 = r4.r1, r4.r2
RADIUS, BOTTOM, TOP = .307, .755, 2.765
SEAM = BOTTOM + (TOP-BOTTOM)*.55
PIVOT_Z, ARM_X = 1.655, .446
TURN = Matrix.Translation(Vector((.18,-.27,0))) @ Matrix.Rotation(math.radians(25),4,"Z")


def satin_gold():
    material = bpy.data.materials["Shared satin gold | brushed, lightly aged"]
    material.name = "Satin antique gold | brushed and lightly worn"
    graph = material.node_tree
    shader = graph.nodes["Principled BSDF"]
    base = shader.inputs["Base Color"]
    base_color = base.links[0].from_socket
    for stop, color in zip(base_color.node.color_ramp.elements,
                           ("a87e41","e0b36b","f7dda0"),strict=True):
        stop.color = (*r1.rgb(color),1)
    noise = graph.nodes.new("ShaderNodeTexNoise")
    noise.label = "Fine cast-metal grain across all gold"
    noise.inputs["Scale"].default_value = 163
    noise.inputs["Detail"].default_value = 2
    position = graph.nodes.new("ShaderNodeTexCoord")
    graph.links.new(position.outputs["Object"],noise.inputs["Vector"])
    tint = graph.nodes.new("ShaderNodeValToRGB")
    graph.links.new(noise.outputs["Fac"],tint.inputs[0])
    tint.color_ramp.elements[0].position = .15
    tint.color_ramp.elements[0].color = (.81,.78,.75,1)
    tint.color_ramp.elements[1].position = .87
    tint.color_ramp.elements[1].color = (1.10,1.10,1.09,1)
    mul = graph.nodes.new("ShaderNodeMixRGB")
    mul.blend_type = "MULTIPLY"
    mul.inputs[0].default_value = 1
    graph.links.new(base_color,mul.inputs[1])
    graph.links.new(tint.outputs[0],mul.inputs[2])
    graph.links.new(mul.outputs[0],base)
    normal = shader.inputs["Normal"]
    sampled_normal = normal.links[0].from_socket
    bump = graph.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .24
    bump.inputs["Distance"].default_value = .00046
    graph.links.new(sampled_normal,bump.inputs["Normal"])
    graph.links.new(noise.outputs["Fac"],bump.inputs["Height"])
    graph.links.new(bump.outputs[0],normal)
    roughness = shader.inputs["Roughness"]
    silk = graph.nodes.new("ShaderNodeMath")
    silk.operation = "ADD"
    silk.inputs[1].default_value = .033
    graph.links.new(roughness.links[0].from_socket,silk.inputs[0])
    graph.links.new(silk.outputs[0],roughness)
    return material


def turned(name, profile, material, around=False):
    obj = r1.lathe(name,profile,material,sides=176)
    r2.lathe_brush(obj,around=around)
    return obj


def solid_body(material):
    dome = .250
    lower = [(max(.0003,RADIUS*math.sin(math.pi*i/64)),
              BOTTOM+dome*(1-math.cos(math.pi*i/64))) for i in range(33)]
    return turned("Solid gold body | lower 55 percent",lower+[
        (RADIUS,SEAM-.027),(.304,SEAM-.017),(.296,SEAM-.012)
    ],material)


def knob(name, radius, depth, center, direction, material):
    profile = [(radius*.87,-depth/2),(radius*.95,-depth*.46),(radius,-depth*.32),
               (radius,depth*.23),(radius*.98,depth*.37),(radius*.943,depth*.46),
               (radius*.89,depth*.5)]
    profile += [(radius*k,depth*.5) for k in (.74,.58,.42,.26,.11,.009)]
    result = turned(name,profile,material,around=True)
    result.rotation_mode = "QUATERNION"
    result.rotation_quaternion = r1.Z.rotation_difference(Vector(direction))
    result.location = center
    return result


def grille(material):
    count, pitch, wire = 106, .018, .0020
    shoulder, dome = TOP-.288, .288
    column = shoulder-SEAM
    total = column + RADIUS*math.pi/2
    last = math.floor((total-.018)/pitch)
    verts, faces, uv_faces = [], [], []
    sides = 6

    def xyz(theta, distance, crimp):
        phi = max(0.,(distance-column)/RADIUS)
        radius = RADIUS*math.cos(phi)
        z = SEAM+distance if distance <= column else shoulder+dome*math.sin(phi)
        radius += crimp*math.cos(phi)
        z += crimp*math.sin(phi)
        return radius*math.cos(theta),radius*math.sin(theta),z

    def tube(centers, normal_angles, closed, radius):
        start, n = len(verts), len(centers)
        centers = np.asarray(centers)
        tangent = (np.roll(centers,-1,axis=0)-np.roll(centers,1,axis=0))
        if not closed:
            tangent[0], tangent[-1] = centers[1]-centers[0], centers[-1]-centers[-2]
        tangent /= np.linalg.norm(tangent,axis=1)[:,None]
        radial = np.column_stack((np.cos(normal_angles),np.sin(normal_angles),np.zeros(n)))
        binormal = np.cross(tangent,radial)
        binormal /= np.linalg.norm(binormal,axis=1)[:,None]
        normal = np.cross(binormal,tangent)
        arc = np.concatenate(([0.], np.cumsum(np.linalg.norm(np.diff(centers,axis=0),axis=1))))
        for j in range(n):
            for k in range(sides):
                a = math.tau*k/sides
                verts.append(centers[j]+radius*(math.cos(a)*normal[j]+math.sin(a)*binormal[j]))
        for j in range(n if closed else n-1):
            j2 = (j+1)%n
            length = arc[j2] if j2 else arc[j]+np.linalg.norm(centers[-1]-centers[0])
            for k in range(sides):
                k2 = (k+1)%sides
                faces.append((start+j*sides+k,start+j*sides+k2,start+j2*sides+k2,start+j2*sides+k))
                uv_faces.append(((arc[j],radius*math.tau*k/sides),(arc[j],radius*math.tau*(k+1)/sides),
                                 (length,radius*math.tau*(k+1)/sides),(length,radius*math.tau*k/sides)))

    # Opposite radial offsets at each crossing give physical over/under weave.
    for i in range(count):
        angle = math.tau*i/count
        stop = last+.15 if i%2==0 else last-4+.15
        indices = np.linspace(-.6,stop,round((stop+.6)*5)+1)
        points = [xyz(angle,j*pitch,.00211*math.cos(math.pi*(j+i))) for j in indices]
        tube(points,[angle]*len(points),False,wire)
    for j in range(last+1):
        divisor = 2 if j > last-4 else 1
        indices = np.arange(count*4,dtype=float) / 4
        angles = math.tau*indices/count
        points = [xyz(t,j*pitch,-.00211*math.cos(math.pi*(i/divisor+j)))
                  for i,t in zip(indices,angles,strict=True)]
        tube(points,angles,True,wire*.96)
    mesh = r1.mesh("Interlaced gold wire grille | physical warp and weft",verts,faces,material)
    uv = mesh.data.uv_layers.new(name="Brush direction")
    for face, coordinates in zip(mesh.data.polygons,uv_faces,strict=True):
        face.use_smooth = True
        for index,pair in zip(face.loop_indices,coordinates,strict=True):
            uv.data[index].uv = pair

    liner = r1.Material("Deep brown acoustic cloth behind open mesh",.87,.11)
    lint = liner.noise(192,2,.66)
    liner.prop("Base Color",liner.ramp(lint,[(.18,"2d2319"),(.88,"5b4830")]))
    liner.relief([(lint,.36,.001)])
    profile = [(.290,SEAM-.023),(.290,shoulder)] + [
        (max(.0002,.290*math.cos(math.pi*k/64)),shoulder+.281*math.sin(math.pi*k/64))
        for k in range(1,33)
    ]
    inside = r1.lathe("Recessed inner acoustic cloth",profile,liner.mat)
    return mesh, inside


def yoke(material):
    bend, floor, ztop = .179,.578,PIVOT_Z+.041
    # Sweep one continuous rounded rectangular section through a symmetric U.
    spine = [(ARM_X,ztop),(ARM_X,floor+bend)]
    spine += [(ARM_X-bend+bend*math.cos(math.pi*i/64),
               floor+bend-bend*math.sin(math.pi*i/64)) for i in range(1,33)]
    spine += [(-x,z) for x,z in reversed(spine)]
    section = [(u+.018*math.cos(math.radians(a+j*15)),
                v+.018*math.sin(math.radians(a+j*15)))
               for u,v,a in ((.040,.060,0),(-.040,.060,90),
                              (-.040,-.060,180),(.040,-.060,270))
               for j in range(7)]
    n = len(section)
    verts, faces, dist = [], [], [0.]
    for i, (x,z) in enumerate(spine):
        xa,za = spine[max(0,i-1)]
        xb,zb = spine[min(len(spine)-1,i+1)]
        norm = math.hypot(xb-xa,zb-za)
        vx,vz = (zb-za)/norm,(xa-xb)/norm
        if i:
            dist.append(dist[-1]+math.hypot(x-xa,z-za))
        verts.extend((x+u*vx,v,z+u*vz) for u,v in section)
        if i:
            a,b = (i-1)*n,i*n
            faces.extend((a+k,a+(k+1)%n,b+(k+1)%n,b+k) for k in range(n))
    faces.extend((tuple(reversed(range(n))),tuple(len(verts)-n+k for k in range(n))))
    result = r1.obmesh("Perfectly mirrored continuous U-yoke",verts,faces)
    result.data.materials.append(material)
    uv = result.data.uv_layers.new(name="Brush direction")
    for face in result.data.polygons[:-2]:
        face.use_smooth = True
        indices = [result.data.loops[i].vertex_index for i in face.loop_indices]
        values = [i%n for i in indices]
        if max(values)-min(values) == n-1:
            values = [n if v==0 else v for v in values]
        for k,i,v in zip(face.loop_indices,indices,values,strict=True):
            uv.data[k].uv = (dist[i//n],.51*v/n)
    return result


def build(material):
    base = turned("Heavy low round base",[
        (.576,.005),(.620,.009),(.642,.023),(.651,.043),(.651,.188),
        (.647,.205),(.632,.219),(.608,.222),(.450,.222),(.125,.222)
    ],material,around=True)
    collar = turned("Thin raised base collar",[
        (.252,.219),(.272,.225),(.277,.234),(.277,.258),(.268,.271),(.251,.275),(.127,.275)
    ],material,around=True)
    post = turned("Short thick support post",[
        (.120,.264),(.128,.275),(.130,.295),(.130,.555),(.127,.576),(.115,.582)
    ],material)
    stand = [base,collar,post,yoke(material)]
    pivots = []
    for side,hand in ((-1,"Left"),(1,"Right")):
        axis = (side,0,0)
        axle = r1.cylinder(hand+" recessed pivot axle",.055,.197,
                            (side*.385,0,PIVOT_Z),axis,material,.007)
        r2.lathe_brush(axle,around=True)
        pivots.append(knob(hand+" side knob | identical geometry",.116,.073,
                            (side*.505,0,PIVOT_Z),axis,material))
        stand.extend((axle,pivots[-1]))
    assert pivots[0].location.z == pivots[1].location.z < SEAM-.116
    assert pivots[0].location.x == -pivots[1].location.x
    assert all(v1.co == v2.co for v1,v2 in zip(pivots[0].data.vertices,pivots[1].data.vertices,strict=True))
    seam = turned("Thin ring at the 45/55 transition",[
        (.295,SEAM-.016),(.308,SEAM-.014),(.315,SEAM-.008),
        (.315,SEAM+.007),(.309,SEAM+.013),(.299,SEAM+.016)
    ],material,around=True)
    front = knob("Single small front control",.081,.055,(0,-.315,1.388),(0,-1,0),material)
    middle = [solid_body(material),seam,front,*grille(material)]
    carrier = bpy.data.objects.new("Real 28-degree forward tilt about the side axles",None)
    bpy.context.collection.objects.link(carrier)
    carrier.rotation_mode = "QUATERNION"
    pivot = Vector((0,0,PIVOT_Z))
    carrier.matrix_world = TURN @ Matrix.Translation(pivot)
    for obj in stand:
        obj.matrix_world = TURN @ obj.matrix_basis
    for obj in middle:
        obj.parent = carrier
        obj.matrix_basis = Matrix.Translation(-pivot) @ obj.matrix_basis
    axis = TURN.to_quaternion() @ Vector((1,0,0))
    return carrier, axis


def main():
    bpy.ops.wm.open_mainfile(filepath=str(r4.HERE/"mic-round-4-proof.blend"))
    scene = bpy.context.scene
    for obj in list(scene.objects):
        if obj.type in {"MESH","EMPTY"}:
            bpy.data.objects.remove(obj,do_unlink=True)
    scene.camera.data.background_images.clear()
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    scene.cycles.device = "GPU" if any(d.use for d in prefs.devices) else "CPU"
    carrier, axis = build(satin_gold())
    scene.cycles.samples = 72
    scene.cycles.adaptive_threshold = .012
    scene.render.resolution_percentage = 28
    scene.render.use_border = False
    out = HERE/"proof"
    out.mkdir(exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"usb-desk-mic-option-1.blend"))

    def render(name):
        scene.render.filepath = str(out/f"{name}.png")
        bpy.ops.render.render(write_still=True)

    render("upright")
    upright = carrier.rotation_quaternion.copy()
    carrier.rotation_quaternion = Quaternion(axis,math.radians(28)) @ upright
    render("tilted")
    carrier.rotation_quaternion = upright
    scene.render.resolution_percentage = 58
    scene.render.use_border = scene.render.use_crop_to_border = True
    for name, (x0,y0,x1,y1) in {
        "detail-mesh": (2700,520,3820,1620),
        "detail-brush": (2450,1740,4140,2870),
    }.items():
        scene.render.border_min_x,scene.render.border_max_x = x0/6000,x1/6000
        scene.render.border_min_y,scene.render.border_max_y = 1-y1/5250,1-y0/5250
        render(name)


if __name__ == "__main__":
    main()
