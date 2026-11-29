from math import ceil, cos, exp, hypot, pi, radians, sin, sqrt, tau
from pathlib import Path
import json
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import render_box as rig

Material, mesh, solidify, positioned = rig.Material, rig.mesh, rig.solidify, rig.positioned
W, D, H = .768, .814, 1.790
PITCH, YAW = radians(17.5), radians(-51.8)
rig.W, rig.D, rig.H = W, D, H
rig.YAW = Matrix.Rotation(YAW, 4, "Z")
rig.HERE = HERE
rig.PREFIX = "preview"
TARGET = Path.home() / "Desktop/Tangi illustrations/Pastel elements 4K/Open source box/box-target.png"
SPAN = 2.795
CORNER = Vector((W,-D,H))
PIN = (459,358)


def configure_camera(sc):
    cam = sc.camera
    cam.location = (0,-10*cos(PITCH),10*sin(PITCH))
    cam.rotation_euler = (-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.name = "Orthographic | target-matched 17.5 degrees"
    cam.data.ortho_scale = SPAN
    bpy.context.view_layer.update()
    p = world_to_camera_view(sc, cam, rig.YAW @ CORNER)
    cam.location += cam.rotation_euler.to_matrix() @ Vector(
        ((p.x-PIN[0]/1024)*SPAN,(p.y-1+PIN[1]/1024)*SPAN,0))
    image = bpy.data.images.load(str(TARGET))
    image.pack()
    cam.data.show_background_images = True
    guide = cam.data.background_images.new()
    guide.image = image
    guide.display_depth = "BACK"
    guide.frame_method = "FIT"
    guide.alpha = .55
    bpy.context.view_layer.update()


def raster(p):
    return (PIN[0]+1024/SPAN*(cos(YAW)*(p[0]-W)-sin(YAW)*(p[1]+D)),
            PIN[1]+1024/SPAN*(-sin(PITCH)*(sin(YAW)*(p[0]-W)+cos(YAW)*(p[1]+D))
                             -cos(PITCH)*(p[2]-H)))


def z_for_pixel(x, y, py):
    return H+(raster((x,y,H))[1]-py)*SPAN/(1024*cos(PITCH))


def paper(name, tones, *, tape=False, liner=False):
    m = Material(name,.83 if not tape else .78,.23)
    m.prop("Sheen Weight", .10 if not liner else .05)
    coarse = m.noise(6,2,.66)
    grain = m.noise(191,2,.64)
    nap = m.noise(87,2.6,.67)
    warp = m.noise(99,1.5,.64,output="Color")
    move = m.nodes.new("ShaderNodeVectorMath")
    move.operation = "SCALE"
    m.val(move.inputs[0],warp)
    move.inputs["Scale"].default_value = .0077
    mix = m.nodes.new("ShaderNodeVectorMath")
    mix.operation = "ADD"
    m.val(mix.inputs[0],m.xyz)
    m.val(mix.inputs[1],move.outputs["Vector"])
    v = m.nodes.new("ShaderNodeTexVoronoi")
    v.feature = "DISTANCE_TO_EDGE"
    v.inputs["Scale"].default_value = 159
    m.val(v.inputs["Vector"],mix.outputs["Vector"])
    # Break the cells into short, randomly oriented raised strands instead of a continuous web.
    strand = m.op("MULTIPLY",m.op("MAXIMUM",m.op("SUBTRACT",.18,v.outputs["Distance"]),0),
                  m.op("MAXIMUM",m.op("SUBTRACT",nap,.31),0))
    x,y,z = (split := m.nodes.new("ShaderNodeSeparateXYZ")).outputs
    m.val(split.inputs[0],m.xyz)
    rib = m.op("SINE",m.op("MULTIPLY",m.op("ADD",m.op("ADD",x,y),
          m.op("MULTIPLY",coarse,.007)),tau/.045),0)
    wear = m.nodes.new("ShaderNodeAttribute")
    wear.attribute_name = "Corner wear"
    tone = m.weighted([(coarse,.12),(nap,.39),(grain,.49),(strand,2.55),
                       (rib,.012 if not tape else .002),(wear.outputs["Fac"],.09)])
    m.prop("Base Color",m.ramp(tone,[(.32,tones[0]),(.56,tones[1]),(.77,tones[2])]))
    m.relief([(coarse,.10,.004),(rib,.10 if not tape else .017,.00125),
              (nap,.31,.0029),(grain,.44,.00205),(strand,.77,.0042)])
    return m.mat


def flap(name, side, length, angle, top, bottom, medium, trim=.052):
    along_x = side in ("front","back")
    sign = -1 if side in ("front","left") else 1
    half = (W if along_x else D)-.024
    dim = D if along_x else W
    angle = radians(angle)
    cols, rows = 500, 42

    def limit(v):
        d = max(0,v-length+trim)
        return half-trim+sqrt(max(0,trim**2-d**2)) if d else half

    def section(u,v):
        # A softened fold at the score gives way to the board's long, shallow bend.
        curve = .034*(v/length)**2 + .008*(1-exp(-max(v,0)/.031))
        reach = v*cos(angle)+curve*sin(angle)
        z = H-.011+v*sin(angle)-curve*cos(angle)
        z += .012*sin(pi*v/length)*cos(pi*u/(2*half))
        return reach,z

    def surface(u,v,t=0):
        reach,z = section(u,v)
        slope = Vector(section(u,v+.0002))-Vector(section(u,v-.0002))
        normal = Vector((-slope.y,slope.x)).normalized()
        reach += t*normal.x
        z += t*normal.y
        return (u,sign*(dim-.014+reach),z) if along_x else (sign*(dim-.014+reach),u,z)

    grid = [(limit(v)*(-1+2*i/cols),v) for j in range(rows+1)
            for v in [length*j/rows] for i in range(cols+1)]
    faces = [(k,k+1,k+cols+2,k+cols+1) for j in range(rows)
             for i in range(cols) for k in [j*(cols+1)+i]]
    board = .022
    for height,stock,label in ((board,top,"top liner"),(-board,bottom,"bottom liner")):
        ob = positioned(mesh(f"{name} | {label}",[surface(u,v,height) for u,v in grid],
                             faces,[stock],True))
        solidify(ob,.007,.002)
        wear = ob.data.attributes.new("Corner wear","FLOAT","POINT")
        wear.data.foreach_set("value",[.65*exp(-((length-v)/.016)**2)
                                     +.30*exp(-((limit(v)-abs(u))/.022)**2) for u,v in grid])
    flutes = [surface(u*.996,v*.997,.0205*sin(tau*u/.047)) for u,v in grid]
    solidify(positioned(mesh(f"{name} | open corrugated channels",flutes,faces,[medium],True)),.0032)
    if side in ("back","left"):
        # The inner liner is continuous across the score; the flute ends are only exposed on a cut.
        run = 44
        fold = [surface((half-.019)*(-1+2*i/run),v,t) for v,t in
                ((-.044,.002),(-.022,.015),(0,.026),(.019,.026))
                for i in range(run+1)]
        quads = [(k,k+1,k+run+2,k+run+1) for j in range(3)
                 for i in range(run) for k in [j*(run+1)+i]]
        solidify(positioned(mesh(f"{name} | continuous scored inner liner",fold,quads,[top],True)),.009)
    return surface


def tape(surface, length, stock):
    nx = 56
    # The hidden underside returns the strip from the lip to the wall, without a floating tab.
    sections = [(41,"wall"),(12,"score"),(36,"under"),(22,"lip"),(42,"top")]
    path = [(part,i/n) for n,part in sections for i in range(n)]+[("top",1.)]
    verts = []
    for part,t in path:
        for i in range(nx+1):
            u = -1+2*i/nx
            top_y = .032 + .181*u
            wall_y = top_y + .263
            rag = .005*sin(29*u)+.003*sin(67*u)+.002*cos(110*u)
            if part == "wall":
                bottom_z = z_for_pixel(W,wall_y,514-12*u)+rag
                p = (W+.0021,wall_y,bottom_z+(H-.043-bottom_z)*t)
            elif part == "score":
                start = Vector((W+.0021,wall_y,H-.043))
                end = Vector(surface(wall_y,0,-.0271))
                p = start.lerp(end,t)
            elif part == "under":
                shift = t*t*(3-2*t)
                p = surface(wall_y-.263*shift, length*t,-.0270)
            elif part == "lip":
                p = surface(top_y,length+.0063*sin(pi*t),-.0270*cos(pi*t))
            else:
                p = surface(top_y,length-(length-.018-rag*.64)*t,.0267)
            verts.append(p)
    faces = [(k,k+nx+1,k+nx+2,k+1) for j in range(len(path)-1)
             for i in range(nx) for k in [j*(nx+1)+i]]
    solidify(positioned(mesh("Terracotta paper tape | bonded around the flap lip",verts,faces,[stock],True)),
             .0023,.0007)


def decal_stock(name):
    m = Material(f"Glossy white-backed die-cut vinyl | {name}",.185,.42)
    m.prop("Coat Weight",.57)
    m.prop("Coat Roughness",.165)
    art = m.nodes.new("ShaderNodeTexImage")
    art.image = bpy.data.images.load(str(HERE/f"sticker-{name}.png"),check_existing=True)
    art.image.pack()
    m.prop("Base Color",art.outputs["Color"])
    m.relief([(m.noise(360,2,.56),.10,.00044)])
    return m.mat


def wrap_corner(px,py,standoff):
    normal = Vector((cos(YAW),-sin(YAW)))
    toward = Vector((-sin(YAW),-cos(YAW)))
    plane = normal*(normal.dot(Vector(CORNER[:2]))+(px-PIN[0])*SPAN/1024)
    lo,hi = 0,3
    corner_r = .071
    for _ in range(20):
        # Find the outward crossing on the visible half of the rounded carton.
        d = (lo+hi)/2
        q = plane+toward*d
        x = abs(q.x)-(W-corner_r)
        y = abs(q.y)-(D-corner_r)
        signed = hypot(max(x,0),max(y,0))+min(max(x,y),0)-corner_r
        if signed > standoff:
            hi = d
        else:
            lo = d
    q = plane+toward*((lo+hi)/2)
    return q.x,q.y,z_for_pixel(q.x,q.y,py)


def decals():
    outlines = json.loads((HERE/"sticker-outlines.json").read_text())
    specs = {
        "heart": ("front",285,596,1.015,.680,-2),
        "star": ("right",549,632,.469,.420,8),
        "smile": ("right",790,662,.754,.700,6),
        "code": ("corner",449,822,208,173,0),
    }
    for name,(side,px,py,w,h,angle) in specs.items():
        a = radians(angle)
        outline = outlines[name]
        if side == "corner":
            dense = []
            for p,q in zip(outline,outline[1:]+outline[:1]):
                count = max(1,ceil(hypot(q[0]-p[0],q[1]-p[1])/.012))
                dense.extend((p[0]+(q[0]-p[0])*i/count,p[1]+(q[1]-p[1])*i/count)
                             for i in range(count))
            outline = dense
        rings = 52 if side == "corner" else 18
        uv = [(.5,.53)]
        for i in range(1,rings+1):
            t = i/rings
            uv.extend((.5+(u-.5)*t,.53+(v-.53)*t) for u,v in outline)
        verts,faces = [],[]
        if side == "front":
            x = W+(px-PIN[0])*SPAN/(1024*cos(YAW))
            z = z_for_pixel(x,-D,py)
        elif side == "right":
            x = -D+(px-PIN[0])*SPAN/(-1024*sin(YAW))
            z = z_for_pixel(W,x,py)
        for i,(u,v) in enumerate(uv):
            xx, yy = (u-.5)*w,(.5-v)*h
            t = (((i-1)//len(outline)+1)/rings) if i else 0
            standoff = .0039+.0115*sqrt(max(0,1-t**8))
            if side == "corner":
                # Project a slightly slanted tag, then drape every point onto the actual corner.
                verts.append(wrap_corner(px+xx+.020*yy,py-yy+.21*xx,standoff))
                continue
            tx = x+cos(a)*xx-sin(a)*yy
            tz = z+sin(a)*xx+cos(a)*yy
            lift = .019 * max(0,1-hypot((u-.84)/.23,(v-.74)/.28))**2 if name=="smile" else 0
            verts.append((tx,-D-standoff,tz) if side=="front" else (W+standoff+lift,tx,tz))
        n = len(outline)
        for j in range(n):
            faces.append((0,1+j,1+(j+1)%n))
        for i in range(rings-1):
            for j in range(n):
                k,l = 1+i*n+j,1+i*n+(j+1)%n
                faces.append((k,l,l+n,k+n))
        ob = positioned(mesh(f"Die-cut vinyl | {name.upper()}",verts,faces,[decal_stock(name)],True))
        layer = ob.data.uv_layers.new(name="Artwork")
        for loop in ob.data.loops:
            u,v = uv[loop.vertex_index]
            layer.data[loop.index].uv = (u,1-v)
        solidify(ob,.0055,.0023)


def build_carton():
    sc = rig.setup()
    sc.render.resolution_x = sc.render.resolution_y = 1200
    sc.render.resolution_percentage = 60 if "draft" in rig.ARGS else 100
    sc.cycles.samples = 32 if "draft" in rig.ARGS else 72
    configure_camera(sc)
    stock = paper("Uncoated caramel kraft | fine pressed fibres",("8a5330","ba8148","e4b376"))
    inside = paper("Inside | darker uncoated kraft",("744424","a16c3f","c99a60"),liner=True)
    flutes = paper("Cut edges | caramel kraft corrugated medium",("8c552f","b17b48","cda270"),liner=True)
    tape_stock = paper("Terracotta matte paper tape",("a04524","cb5a35","ef9461"),tape=True)
    carton = rig.shell(stock,inside)
    carton.name = "Rounded caramel kraft carton and recessed interior"
    flap("Visible left flap | rolled out and down","front",.480,-31,stock,inside,flutes)
    right_len = .497
    right = flap("Visible right flap | rolled out and down","right",right_len,-24,stock,inside,flutes)
    flap("Far right flap | open and leaning away","back",.175,30,inside,stock,flutes)
    flap("Far left flap | open and leaning away","left",.111,17,inside,stock,flutes,trim=.056)
    tape(right,right_len,tape_stock)
    decals()
    return sc,inside


def build_fruit(inside):
    recipe = rig.fruit_recipe
    recipe["LEAF"],recipe["STEM"] = recipe["foliage"]()
    peel = recipe["make_fruit"]("Tangerine A | approved round 3",(.015,.150,1.456),
                              .701,.567,85,(5,-8,194),("f97911","fd7e15","ff841a"),
                              (2,.708,.348,-.119,.20),neck=.034)
    peel.parent.scale = (.904,)*3
    peel.parent.rotation_euler = (Matrix.Rotation(radians(23),3,"X")
                                  @ Matrix.Rotation(radians(-10),3,"Y")
                                  @ peel.parent.rotation_euler.to_matrix()).to_euler()
    micro = peel.modifiers.new("Approved adaptive peel microdisplacement","SUBSURF")
    micro.levels, micro.render_levels = 0,2
    micro.use_adaptive_subdivision = True
    micro.adaptive_pixel_size = 1.1
    verts = [(x,y,.914+z) for x,y,z in (
        (-.68,-.62,-.058),(.68,-.62,-.058),(.68,.62,-.058),(-.68,.62,-.058),
        (-.68,-.62,0),(.68,-.62,0),(.68,.62,0),(-.68,.62,0))]
    positioned(mesh("Recessed plain kraft fruit support",verts,
                    [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],[inside]))
    return peel


def main():
    sc,inside = build_carton()
    peel = build_fruit(inside)
    bpy.context.view_layer.update()
    rig.with_coverage(sc,peel)
    if "draft" not in rig.ARGS:
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-open-source-box-v2.blend"))
    rig.render(sc,"ungraded")


if __name__ == "__main__":
    main()
