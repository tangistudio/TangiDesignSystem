from math import acos, cos, exp, pi, radians, sin, sqrt, tau
from pathlib import Path
from random import Random
import sys

import bpy
from mathutils import Quaternion, Vector
from mathutils.bvhtree import BVHTree

HERE = Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/"open-source-box"))
import render_box as rig

fruit = rig.fruit_recipe
Material = rig.Material
RX,RZ,NECK = .701,.567,.034
PHASE = Random(85).uniform(0,tau)
SIZE = (6000,6000)
TONE = ("f97911","fd7e15","ff841a")


def original(t,a):
    s,c = sin(t),cos(t)
    r = RX*s**.92
    r *= 1-NECK*.8*c+s**.54*(.015*cos(3*a-1.2*t+PHASE)+.009*sin(5*a+.65*t-PHASE)
                             +.004*cos(7*a+2.7*t+PHASE)+.009*cos(a-.7+PHASE))
    r *= 1+.0018*s*s*(sin(4.5*t+2*a+.7)+.40*cos(3.7*t-5*a))
    z = RZ*(c-.128*exp(-(t/.240)**2)+.070*exp(-((pi-t)/.295)**2)
            +NECK*exp(-((t-.19)/.35)**2))
    z += RX*.013*sin(2*a+PHASE)*s*s+RX*.008*cos(3*a-2*t+PHASE)*s
    z += RX*exp(-((t-.185)/.144)**2)*min(1,s*8)*(
        .009*sin(7*a+PHASE)+.0045*sin(11*a-PHASE)+.0020*cos(17*a))
    return Vector((r*cos(a)+.021*RX*s*c*sin(PHASE),
                   r*sin(a)*.975+.016*RX*s*c*cos(PHASE),z))


def mesh(name,verts,faces,mats,parent):
    obj = rig.mesh(name,verts,faces,mats,True)
    obj.parent = parent
    return obj


def adaptive(obj):
    micro = obj.modifiers.new("Round 3 adaptive peel displacement","SUBSURF")
    micro.levels,micro.render_levels = 0,2
    micro.use_adaptive_subdivision = True
    micro.adaptive_pixel_size = 1.1


def pith(name,thread=False):
    m = Material(name,.77 if thread else .83,.20)
    m.prop("Subsurface Weight",.16 if thread else .10)
    m.prop("Subsurface Scale",.027)
    m.prop("Subsurface Radius",(1,.65,.42))
    m.prop("Sheen Weight",.10)
    broad = m.noise(18,2.1,.60)
    grain = m.noise(138,2.8,.66)
    squash = m.nodes.new("ShaderNodeVectorMath")
    squash.operation = "MULTIPLY"
    m.val(squash.inputs[0],m.xyz)
    squash.inputs[1].default_value = (233,248,62)
    fiber = m.noise(1,2.3,.68,squash.outputs["Vector"])
    m.prop("Base Color",m.ramp(m.weighted([(broad,.37),(grain,.31),(fiber,.32)]),
           [(.19,"e3bd89" if thread else "e5cbaa"),(.52,"fff1d9"),(.82,"fff7ea")]))
    m.relief([(grain,.31,.0034),(fiber,.43,.0025)])
    return m.mat


def juice():
    m = Material("Juicy segment membranes with fine vesicles",.39,.27)
    m.prop("Subsurface Weight",.18)
    m.prop("Subsurface Scale",.031)
    m.prop("Subsurface Radius",(1,.47,.23))
    m.prop("Coat Weight",.24)
    m.prop("Coat Roughness",.34)
    broad = m.noise(5.5,2,.61)
    warp = m.noise(38,2.1,.64,output="Color")
    drift = m.nodes.new("ShaderNodeVectorMath")
    drift.operation = "SCALE"
    m.val(drift.inputs[0],warp)
    drift.inputs["Scale"].default_value = .012
    coords = m.nodes.new("ShaderNodeVectorMath")
    coords.operation = "ADD"
    m.val(coords.inputs[0],m.xyz)
    m.val(coords.inputs[1],drift.outputs[0])
    stretch = m.nodes.new("ShaderNodeVectorMath")
    stretch.operation = "MULTIPLY"
    m.val(stretch.inputs[0],coords.outputs[0])
    stretch.inputs[1].default_value = (78,78,43)
    cells = m.nodes.new("ShaderNodeTexVoronoi")
    cells.inputs["Scale"].default_value = 1
    m.val(cells.inputs["Vector"],stretch.outputs[0])
    sac = m.ramp(cells.outputs["Distance"],[(.11,1.),(.38,.80),(.66,.27),(.84,0.)])
    fine = m.noise(239,2.1)
    tone = m.weighted([(broad,.67),(sac,.18),(fine,.15)])
    m.prop("Base Color",m.ramp(tone,[(.19,"eb761c"),(.48,"ff982e"),(.72,"ffac49"),(.91,"ffb65c")]))
    m.prop("Roughness",m.ramp(sac,[(.18,.43),(.84,.37)]))
    m.relief([(broad,.20,.007),(sac,.25,.0037),(fine,.11,.0009)])
    return m.mat


def cap(frame,orange,white):
    n,m = 192,57
    verts,faces,materials = [],[],[]
    for inside in (False,True):
        for j in range(m+1):
            for i in range(n):
                a = tau*i/n
                edge = 1.071-.097*cos(a)+.014*sin(a)+.007*sin(45*a+.3)+.004*cos(69*a)
                t = .001+(edge-.001)*j/m
                v = original(t,a)
                if inside:
                    v.x*=.943
                    v.y*=.943
                    v.z-=.037*cos(t)+.008
                verts.append(v)
    side = (m+1)*n
    for offset,material in ((0,0),(side,1)):
        for j in range(m):
            for i in range(n):
                a,b = offset+j*n+i,offset+j*n+(i+1)%n
                faces.append((a,a+n,b+n,b) if offset else (a,b,b+n,a+n))
                materials.append(1 if j == m-1 else material)
        ring = list(range(offset,offset+n))
        faces.append(tuple(ring[::-1] if offset else ring))
        materials.append(material)
    for i in range(n):
        a,b = m*n+i,m*n+(i+1)%n
        faces.append((b,a,a+side,b+side))
        materials.append(1)
    ob = mesh("Round 3 rind cap | irregular peel edge with real white pith",verts,faces,
              [orange,white],frame)
    for f,mat in zip(ob.data.polygons,materials,strict=True):
        f.material_index = mat
    adaptive(ob)
    return ob


COUNT = 10
ANGLES = [-pi+(i+.16)*tau/COUNT+.026*sin(2.17*i) for i in range(COUNT+1)]
ANGLES[-1] = ANGLES[0]+tau


def segment_surface(t,i,u):
    a = ANGLES[i]+(ANGLES[i+1]-ANGLES[i])*u
    a += .034*sin(t*3.1+i*.7)*sin(pi*u)
    q = original(t,a)
    center = max(0.,sin(pi*u))**.61
    swell = sin(t)**.73*(.041+.005*cos(i*2.7))
    gain = -.065 + center*swell/RX
    q.x *= 1+gain
    q.y *= 1+gain
    q.z = q.z*.971 + .005*sin(3*t+i)*center
    return q


def segments(frame,flesh,thread):
    rows,cols = 103,29
    for i in range(COUNT):
        verts = [segment_surface(.22+2.88*j/rows,i,k/cols) for j in range(rows+1)
                 for k in range(cols+1)]
        stride = cols+1
        faces = [(a,a+1,a+stride+1,a+stride) for j in range(rows) for k in range(cols)
                 for a in [j*stride+k]]
        ob = mesh(f"Rounded juice segment {i+1:02}",verts,faces,[flesh],frame)
        if sum(f.area*Vector((f.center.x,f.center.y,0)).dot(f.normal) for f in ob.data.polygons) < 0:
            for f in ob.data.polygons:
                f.flip()
            ob.data.update()
        liner = ob.modifiers.new("Segment membrane", "SOLIDIFY")
        liner.thickness,liner.offset = .089,-1
    rng = Random(445)
    for i in range(COUNT):
        t = .75+rng.uniform(-.06,.08)
        while t<2.87:
            length = min(rng.uniform(.22,.62),2.88-t)
            pts,radii = [],[]
            for j in range(19):
                f = j/18
                a = ANGLES[i]+.014*sin(22*(t+f*length)+i)+.008*cos(43*(t+f*length)-i)
                q = original(t+f*length,a)
                q.x *= .946
                q.y *= .946
                q.z *= .971
                pts.append(tuple(q))
                radii.append((.0016+.0062*sin(pi*f)**.35)*(.84+.16*sin(j*2.34+i)))
            fruit["tube"]("Pith filament in segment groove",pts,radii,frame,thread)
            if length>.28 and rng.random()<.72:
                root = t+length*.39
                direction = rng.choice((-1,1))
                bend = rng.uniform(.040,.090)
                branch,rr = [],[]
                for j in range(10):
                    f = j/9
                    a = ANGLES[i]+direction*.102*f**.77
                    q = original(root+bend*f,a)
                    q.x *= .953+.010*sin(pi*f/2)
                    q.y *= .953+.010*sin(pi*f/2)
                    q.z *= .971
                    branch.append(tuple(q))
                    rr.append(.0023*(1-.82*f))
                fruit["tube"]("Fine branching membrane fibre",branch,rr,frame,thread)
            t += length+rng.uniform(.016,.09)


def mix(a,b,c,d,t):
    k = 1-t
    return a*k**3+b*3*k*k*t+c*3*k*t*t+d*t**3


def ribbon(frame,orange,white):
    start,end = .205,-8.22

    def helix(f):
        a = start+(end-start)*f
        z = .223-.823*f-.052*sin(pi*f)**2
        v = original(acos(max(-.982,min(.97,z/RZ))),a)
        r = sqrt(v.x*v.x+v.y*v.y)
        swell = .032+.044*sin(pi*f)**.70+.075*f**9-.070*exp(-(f/.063)**2)
        rr = max(.330,r*.986+swell)
        p = Vector((cos(a)*rr,sin(a)*rr*.988,z))
        up = Vector((-cos(a)*(.34-1.02*f),-sin(a)*(.34-1.02*f),1))
        return p,up

    centers = [helix(i/270) for i in range(271)]
    p0,up = centers[-1]
    d0 = (p0-centers[-2][0]).normalized()
    p1 = Vector((-.224,-.379,-.747))
    d1 = Vector((-.48,.02,-.88)).normalized()
    p2 = Vector((-.171,-.382,-.896))
    d2 = Vector((.85,.10,-.29)).normalized()
    p3 = Vector((-.006,-.343,-.904))
    d3 = Vector((.89,.27,.39)).normalized()
    p4 = Vector((.040,-.312,-.829))
    d4 = Vector((-.43,.03,.90)).normalized()
    p5 = Vector((-.021,-.327,-.795))
    pieces = ((p0,p0+d0*.114,p1-d1*.073,p1),
              (p1,p1+d1*.052,p2-d2*.058,p2),
              (p2,p2+d2*.056,p3-d3*.057,p3),
              (p3,p3+d3*.039,p4-d4*.034,p4),
              (p4,p4+d4*.024,p5+Vector((.031,.003,.012)),p5))
    for i,curve in enumerate(pieces):
        for j in range(1,37):
            q = (i+j/36)/len(pieces)
            normal_hint = up.lerp(Vector((0,0,1)),min(1,q*2.35))
            centers.append((mix(*curve,j/36),normal_hint))
    verts,faces,mats = [],[],[]
    rings,n = len(centers),40
    for j,(p,up) in enumerate(centers):
        tangent = (centers[min(j+1,rings-1)][0]-centers[max(0,j-1)][0]).normalized()
        if j>270:
            # Parallel-transport the cross-section through the terminal curl.
            up = old_tangent.rotation_difference(tangent) @ old_up
        up = (up-tangent*up.dot(tangent)).normalized()
        old_tangent,old_up = tangent,up
        end_f = max(0,(j-270)/(rings-271))
        if end_f:
            up = Quaternion(tangent,-1.55*sin(pi*end_f/2)**2.4) @ up
        norm = up.cross(tangent).normalized()
        half = (.115-.016*j/(rings-1))*(1-.65*end_f**3.7)
        if j<17:
            half *= .58+.42*sin(pi*j/34)
        half *= 1-.85*max(0,(j-rings+9)/8)**2
        for k in range(n):
            a = tau*k/n
            c,s = cos(a),sin(a)
            v = up*(half*abs(c)**.63*(1 if c>=0 else -1))
            v += norm*(.0245*abs(s)**.74*(1 if s>=0 else -1))
            v += up*(.0028*sin(j*.561+k*.211)*abs(c)**8)
            verts.append(p+v)
            if j<rings-1:
                i = j*n+k
                l = j*n+(k+1)%n
                faces.append((i,l,l+n,i+n))
                mats.append(0 if sin(tau*(k+.5)/n)>.16 else 1)
    faces += [tuple(reversed(range(n))),tuple(range((rings-1)*n,rings*n))]
    mats += [1,1]
    ob = mesh("One continuous spiral | Round 3 rind over a real pith lining",verts,faces,[orange,white],frame)
    for f,m in zip(ob.data.polygons,mats,strict=True):
        f.material_index = m
    adaptive(ob)
    return ob


def scene():
    sc = rig.setup()
    frame = bpy.data.objects.new("Peeled tangerine | Round 3 proportions",None)
    bpy.context.collection.objects.link(frame)
    frame.location.z = 1.24
    frame.rotation_euler = tuple(map(radians,(5,-8,4)))
    fruit["LEAF"],fruit["STEM"] = fruit["foliage"]()
    peel = fruit["peel"]("Tangerine A Round 3 | exact outer peel shader",TONE)
    white = pith("Cream-white fibrous pith")
    rind = cap(frame,peel,white)
    segments(frame,juice(),pith("Fine cream segment threads",thread=True))
    ribbon(frame,peel,white)
    seed_skin = fruit["make_fruit"]("Temporary Round 3 foliage construction",
                                   (0,0,1.24),RX,RZ,85,(5,-8,4),TONE,neck=NECK)
    original_frame = seed_skin.parent
    tree = BVHTree.FromPolygons([v.co.copy() for v in seed_skin.data.vertices],
                                [f.vertices[:] for f in seed_skin.data.polygons])
    for obj in list(original_frame.children):
        if obj != seed_skin:
            obj.parent = frame
    bpy.data.objects.remove(seed_skin,do_unlink=True)
    bpy.data.objects.remove(original_frame,do_unlink=True)
    top = original(0,0).z
    fruit["make_leaf"](frame,(.008,.003,top+.069),153,.593,.334,.298,-.32,85,tree)
    fruit["make_leaf"](frame,(.004,.003,top+.069),14,.477,.246,.151,.22,91,tree)
    sc.cycles.samples = 72
    sc.cycles.adaptive_threshold = .012
    sc.render.resolution_x,sc.render.resolution_y = SIZE
    sc.render.resolution_percentage = 20
    sc.render.image_settings.compression = 34
    old = sc.camera
    fruit["frame_camera"](sc,*SIZE)
    bpy.data.objects.remove(old,do_unlink=True)
    sc.camera.name = "Tangi front orthographic | 12.5 degrees"
    bpy.context.view_layer.update()
    rig.HERE,rig.PREFIX = HERE,"preview"
    rig.with_coverage(sc,rind)
    return sc


if __name__ == "__main__":
    sc = scene()
    sc.render.filepath = str(HERE/"preview-ungraded.png")
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-peeled.blend"))
    rig.render(sc,"ungraded")
