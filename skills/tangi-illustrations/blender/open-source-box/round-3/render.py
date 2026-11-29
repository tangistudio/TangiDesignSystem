import importlib.util
import json
from math import cos, exp, hypot, pi, radians, sin, sqrt, tau
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("round_two",HERE.parent/"round-2/render.py")
r2 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r2)
rig = r2.rig
rig.HERE = HERE
W,D,H = r2.W,r2.D,r2.H
STICKERS = r2.TARGET.parent/"stickers"
OVERSCAN = 1.275
BOARD = .018
LINER_HALF = .0032
TAPE_LEVEL = BOARD+LINER_HALF+.0022


def paper(name, tones, *, tape=False, liner=False):
    stock = r2.paper(name,tones,tape=tape,liner=liner)
    if not liner:
        bumps = [n for n in stock.node_tree.nodes if n.type == "BUMP"]
        factors = (1,1.7,1.15,1.13,1.22) if not tape else (1,1,1.65,1.4,1.65)
        for node,factor in zip(bumps,factors,strict=True):
            node.inputs["Distance"].default_value *= factor
        if tape:
            stock.node_tree.nodes.get("Principled BSDF").inputs["Roughness"].default_value = .86
    return stock


def flap(side, angle_deg, top, bottom, flute):
    across_x = side in ("front","back")
    sign = -1 if side in ("front","left") else 1
    length = D if across_x else W
    half = (W if across_x else D)-.036
    hinge = length
    trim = .038
    angle = radians(angle_deg)

    def bend(v):
        return angle-.13*(v/length)+.045*exp(-max(0,v)/.022)

    rows,cols = 60,456
    run = [(0.,0.)]
    for j in range(1,rows+1):
        a = bend((j-.5)*length/rows)
        x,z = run[-1]
        run.append((x+cos(a)*length/rows,z+sin(a)*length/rows))
    assert abs(sum(hypot(q[0]-p[0],q[1]-p[1])
                   for p,q in zip(run[:-1],run[1:],strict=True))-length)<1e-8

    def surface(u,v,t=0):
        a = bend(v)
        j = max(0,min(int(v*rows/length),rows-1))
        r = v*rows/length-j
        px = run[j][0]*(1-r)+run[j+1][0]*r-t*sin(a)
        pz = run[j][1]*(1-r)+run[j+1][1]*r+t*cos(a)
        pz += .004*sin(pi*v/length)*cos(pi*u/(2*half))
        return (u,sign*(hinge+px),H-.010+pz) if across_x else (sign*(hinge+px),u,H-.010+pz)

    def limit(v):
        d = max(0,v-length+trim)
        return half-trim+sqrt(max(0,trim**2-d**2)) if d else half

    grid = [(limit(v)*(-1+2*i/cols),v) for j in range(rows+1)
            for v in [length*j/rows] for i in range(cols+1)]
    faces = [(k,k+1,k+cols+2,k+cols+1) for j in range(rows)
             for i in range(cols) for k in [j*(cols+1)+i]]
    for t,stock,label in ((BOARD,top,"outer liner"),(-BOARD,bottom,"inner liner")):
        ob = r2.positioned(r2.mesh(f"{side.title()} flap | {label}",
                                   [surface(u,v,t) for u,v in grid],faces,[stock],True))
        r2.solidify(ob,LINER_HALF*2,.0014)
        ob["Blank reach (hinge to cut)"] = length
        wear = ob.data.attributes.new("Corner wear","FLOAT","POINT")
        wear.data.foreach_set("value",[.62*exp(-((length-v)/.015)**2)
                                     +.37*exp(-((limit(v)-abs(u))/.015)**2) for u,v in grid])
    profile = [surface(.9985*u,.9992*v,(BOARD-.0025)*sin(tau*u/.045))
               for u,v in grid]
    wave = r2.positioned(r2.mesh(f"{side.title()} flap | continuous fluted medium",
                                 profile,faces,[flute],True))
    r2.solidify(wave,.0026)
    folds = []
    for k in range(49):
        u = (half-.006)*(-1+2*k/48)
        x,y,_ = surface(u,0)
        inner = sign*(length-.037)
        folds.extend([((x,inner,H-.018) if across_x else (inner,y,H-.018)),
                      surface(u,-.010,.010),surface(u,.012,BOARD+.0021)])
    fold_faces = [(i,i+3,i+4,i+1) for i in range(0,48*3,3)]
    fold_faces += [(i+1,i+4,i+5,i+2) for i in range(0,48*3,3)]
    crease = r2.positioned(r2.mesh(f"{side.title()} flap | scored kraft hinge",
                                   folds,fold_faces,[top],True))
    r2.solidify(crease,.005)
    return surface,length


def tape(surface,length,stock):
    sections = ((36,"wall"),(10,"hinge"),(36,"under"),(20,"lip"),(58,"top"))
    rows = [(part,i/n) for n,part in sections for i in range(n)]+[("top",1.)]
    nx = 88
    verts = []
    for part,t in rows:
        for i in range(nx+1):
            u = -1+2*i/nx
            top_y = -.082+.170*u
            wall_y = top_y+.335
            rag = .0034*sin(29*u)+.0023*sin(78*u)+.0016*cos(139*u)
            if part == "wall":
                low = r2.z_for_pixel(W,wall_y,518-13*u)+rag
                p = (W+.0021,wall_y,low+(H-.035-low)*t)
            elif part == "hinge":
                p = Vector((W+.0021,wall_y,H-.035)).lerp(
                    Vector(surface(wall_y,0,-TAPE_LEVEL)),t)
            elif part == "under":
                shift = t*t*(3-2*t)
                p = surface(wall_y-.335*shift,length*t,-TAPE_LEVEL)
            elif part == "lip":
                p = surface(top_y,length+.0045*sin(pi*t),-TAPE_LEVEL*cos(pi*t))
            else:
                p = surface(top_y,length-(length-.016-rag*.64)*t,TAPE_LEVEL)
            verts.append(p)
    faces = [(k,k+nx+1,k+nx+2,k+1) for j in range(len(rows)-1)
             for i in range(nx) for k in [j*(nx+1)+i]]
    ob = r2.positioned(r2.mesh("Matte kraft paper tape | bonded flat",verts,faces,[stock],True))
    r2.solidify(ob,.0023,.0006)


def vinyl(name):
    m = r2.Material(f"Satin die-cut vinyl | {name}",.29,.34)
    m.prop("Coat Weight",.43)
    m.prop("Coat Roughness",.32)
    uv = m.nodes.new("ShaderNodeTexImage")
    uv.image = bpy.data.images.load(str(STICKERS/f"sticker-{name}.png"))
    uv.image.alpha_mode = "STRAIGHT"
    uv.image.pack()
    m.prop("Base Color",uv.outputs["Color"])
    return m.mat


def decals():
    shapes = json.loads((HERE/"sticker-contours.json").read_text())
    specs = {"oss-heart":("front",286,590,.936,.566,0),
             "star":("right",549,633,.402,.350,8),
             "code-tag":("corner",451,822,192,146,0),
             "tangerine":("right",791,661,.652,.684,6)}
    for name,(side,px,py,width,height,angle) in specs.items():
        shape = shapes[name]
        outline = [Vector((u,v,0)) for u,v in shape["uv"]]
        triangles = tessellate_polygon([outline])
        bm = bmesh.new()
        verts = [bm.verts.new(p) for p in outline]
        for tri in triangles:
            bm.faces.new([verts[j] for j in tri])
        cuts = 32 if side == "corner" else (12 if name == "tangerine" else 4)
        bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=cuts,use_grid_fill=True)
        bm.verts.index_update()
        uv = [(v.co.x,v.co.y) for v in bm.verts]
        faces = [[v.index for v in f.verts] for f in bm.faces]
        bm.free()
        u0,v0,u1,v1 = shape["bounds"]
        a = radians(angle)
        if side == "front":
            x = W+(px-r2.PIN[0])*r2.SPAN/(1024*cos(r2.YAW))
            z = r2.z_for_pixel(x,-D,py)
        elif side == "right":
            x = -D+(px-r2.PIN[0])*r2.SPAN/(-1024*sin(r2.YAW))
            z = r2.z_for_pixel(W,x,py)
        points = []
        for u,v in uv:
            u,v = (u-u0)/(u1-u0),(v-v0)/(v1-v0)
            xx, yy = (u-.5)*width,(.5-v)*height
            offset = .0037
            if side == "corner":
                points.append(r2.wrap_corner(px+xx+.032*yy,py-yy+.217*xx,offset))
                continue
            tx = x+cos(a)*xx-sin(a)*yy
            tz = z+sin(a)*xx+cos(a)*yy
            if name == "tangerine":
                offset += .012*max(0,1-hypot((u-.92)/.205,(v-.75)/.27))**2
            points.append((tx,-D-offset,tz) if side == "front" else (W+offset,tx,tz))
        ob = r2.positioned(r2.mesh(f"Supplied vinyl | {name}",points,faces,[vinyl(name)],True))
        atlas = ob.data.uv_layers.new(name="Supplied PNG coordinates")
        for loop in ob.data.loops:
            u,v = uv[loop.vertex_index]
            atlas.data[loop.index].uv = (u,1-v)
        r2.solidify(ob,.0043,.0013)


def main():
    sc = rig.setup()
    draft = "draft" in rig.ARGS
    sc.render.resolution_x = sc.render.resolution_y = 1200
    sc.render.resolution_percentage = 66 if draft else 100
    sc.cycles.samples = 32 if draft else 84
    r2.configure_camera(sc)
    sc.camera.data.ortho_scale *= OVERSCAN
    sc.camera.data.background_images[0].scale = 1/OVERSCAN
    stock = paper("Uncoated caramel kraft | pressed paper fibres",("8a5330","ba8148","e4b376"))
    inside = paper("Inside | darker uncoated kraft",("744424","a16c3f","c99a60"),liner=True)
    flute = paper("Even corrugated kraft cut layer",("8c552f","b17b48","cda270"),liner=True)
    tape_stock = paper("Matte warm terracotta kraft tape",("a04524","cb5a35","ef9461"),tape=True)
    rig.shell(stock,inside).name = "Rounded caramel kraft carton and recessed interior"
    flap("front",-10,stock,inside,flute)
    right,length = flap("right",-8,stock,inside,flute)
    flap("back",10,inside,stock,flute)
    flap("left",-20,inside,stock,flute)
    tape(right,length,tape_stock)
    decals()
    peel = r2.build_fruit(inside)
    bpy.context.view_layer.update()
    rig.with_coverage(sc,peel)
    if not draft:
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-open-source-box-v3.blend"))
    rig.render(sc,"ungraded")
    if draft:
        return
    sc.compositing_node_group = None
    sc.render.resolution_x = sc.render.resolution_y = 3000
    sc.render.use_border = sc.render.use_crop_to_border = True
    sc.render.border_min_x,sc.render.border_max_x = .145,.465
    sc.render.border_min_y,sc.render.border_max_y = .335,.683
    rig.PREFIX = "detail"
    rig.render(sc,"ungraded")


if __name__ == "__main__":
    main()
