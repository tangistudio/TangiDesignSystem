import ast
import json
from math import cos, exp, pi, radians, sin, sqrt, tau
from pathlib import Path
import sys

import bpy
import bmesh
from mathutils import Matrix, Vector

HERE = Path(__file__).resolve().parent
RECIPE = HERE.parent / "soft-a/sunny.py"
SIZE = (6000, 5250)
W, D, H = .815, .766, 1.745
YAW = Matrix.Rotation(radians(-36), 4, "Z")
ARGS = set(sys.argv[sys.argv.index("--") + 1:])
PREFIX = "proof" if "proof" in ARGS else "native"
tree = ast.parse(RECIPE.read_text(), filename=str(RECIPE))
tree.body = [node for node in tree.body if isinstance(
    node, (ast.Import, ast.ImportFrom, ast.ClassDef, ast.FunctionDef))]
fruit_recipe = {"__file__": str(RECIPE)}
exec(compile(tree, str(RECIPE), "exec"), fruit_recipe)
Material, rgb, lamp = (fruit_recipe[k] for k in ("Material", "rgb", "lamp"))


def mesh(name, verts, faces, materials, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    for mat in materials:
        data.materials.append(mat)
    if smooth:
        for f in data.polygons:
            f.use_smooth = True
    return ob


def positioned(obj):
    obj.matrix_world = YAW
    return obj


def solidify(obj, thickness, bevel=0, offset=0):
    shell = obj.modifiers.new("Paper thickness", "SOLIDIFY")
    shell.thickness, shell.offset = thickness, offset
    if bevel:
        b = obj.modifiers.new("Soft cut edge", "BEVEL")
        b.width, b.segments = bevel, 3
        b.limit_method = "ANGLE"
    return obj


def paper(name, colors, rough, painted=False):
    m = Material(name, rough, .21)
    coarse = m.noise(6.5, 3, .63)
    grain = m.noise(180, 2.4, .66)
    scale = m.nodes.new("ShaderNodeVectorMath")
    scale.operation = "MULTIPLY"
    m.val(scale.inputs[0], m.xyz)
    scale.inputs[1].default_value = (340, 425, 83)
    fibers = m.noise(1, 2.5, .69, scale.outputs["Vector"])
    x, y, z = (split := m.nodes.new("ShaderNodeSeparateXYZ")).outputs
    m.val(split.inputs[0], m.xyz)
    rib = m.op("SINE", m.op("MULTIPLY", m.op("ADD", m.op("ADD", x, y),
                                              m.op("MULTIPLY", coarse, .009)), tau/.048), 0)
    weight = [(coarse,.49), (grain,.27), (fibers,.22), (rib,.020 if painted else .004)]
    if painted:
        attr = m.nodes.new("ShaderNodeAttribute")
        attr.attribute_name = "Corner wear"
        weight.append((attr.outputs["Fac"], .33))
        m.prop("Sheen Weight", .10)
    pigment = m.ramp(m.weighted(weight), [(.21,colors[0]),(.52,colors[1]),(.82,colors[2])])
    if painted:
        tint = m.nodes.new("ShaderNodeVectorMath")
        tint.operation = "MULTIPLY"
        m.val(tint.inputs[0], pigment)
        tint.inputs[1].default_value = (1.16, 1.10, 1.025)
        pigment = tint.outputs["Vector"]
    m.prop("Base Color", pigment)
    m.relief([(coarse,.19,.008), (rib,.14 if painted else .035,.0016),
              (grain,.23,.0017), (fibers,.37,.0011)])
    return m.mat


def shell(paint, kraft):
    ring_specs = [
        (W-.054,D-.054,.050,.004,.34),
        (W-.024,D-.024,.064,.012,.58),
        (W-.005,D-.005,.073,.035,.48),
        (W,D,.076,.069,.19),
        (W,D,.076,.105,0),
        (W,D,.070,H-.067,0),
        (W-.002,D-.002,.067,H-.022,.28),
        (W-.011,D-.011,.061,H-.004,.58),
        (W-.029,D-.029,.044,H+.001,.42),
        (W-.044,D-.044,.034,H-.008,.22),
        (W-.051,D-.051,.032,H-.025,0),
        (W-.051,D-.051,.033,.143,0),
        (W-.059,D-.059,.043,.120,0),
        (W-.082,D-.082,.054,.107,0),
    ]
    verts, wear, faces = [], [], []
    n = 68
    for wx, dy, r, z, edge in ring_specs:
        for cx, cy, k in ((wx-r,dy-r,0),(-wx+r,dy-r,1),(-wx+r,-dy+r,2),(wx-r,-dy+r,3)):
            for i in range(17):
                a = (k+i/16)*pi/2
                verts.append((cx+r*cos(a),cy+r*sin(a),z))
                wear.append(min(1, edge + .28*sin(pi*(i+.5)/17)**.6))
    for i in range(len(ring_specs)-1):
        for j in range(n):
            a, b = i*n+j, i*n+(j+1)%n
            faces.append((a,b,b+n,a+n))
    faces += [tuple(reversed(range(n))), tuple(range(len(verts)-n,len(verts)))]
    o = positioned(mesh("Open carton | apricot shell and recessed kraft interior",verts,faces,[paint,kraft],True))
    attr = o.data.attributes.new("Corner wear","FLOAT","POINT")
    attr.data.foreach_set("value",wear)
    for f in o.data.polygons:
        f.material_index = int(8*n <= f.index < len(faces)-2 or f.index == len(faces)-1)
        if f.index >= len(faces)-2:
            f.use_smooth = False
    return o


def flap_geometry(name, side, length, angle, exterior, liner, core):
    front_back = side in ("front", "back")
    sign = -1 if side in ("front", "left") else 1
    half = (W if front_back else D)-.052
    dim = D if front_back else W
    angle = radians(angle)
    steps, rows, trim = 540, 34, .060

    def limit(v):
        d = max(0, v-length+trim)
        return half-trim+sqrt(max(0,trim**2-d**2)) if d else half

    def surface(u,v,thickness=0):
        bend = (.032 if front_back else .042)*(v/length)**2
        reach = v*cos(angle) + bend*sin(angle)
        z = H-.013+v*sin(angle) - bend*cos(angle)
        z += .010*sin(pi*v/length)*cos(pi*u/(2*half))
        reach -= thickness*sin(angle)
        z += thickness*cos(angle)
        return (u, sign*(dim-.024+reach), z) if front_back else (sign*(dim-.024+reach),u,z)

    grid = [(limit(length*j/rows)*(-1+2*i/steps), length*j/rows)
            for j in range(rows+1) for i in range(steps+1)]
    faces = [(k,k+1,k+steps+2,k+steps+1) for j in range(rows) for i in range(steps)
             for k in [j*(steps+1)+i]]
    outside = -.021 if front_back else .021
    for t, material, suffix in ((outside,exterior,"painted outer liner"),(-outside,liner,"inner kraft liner")):
        ob = positioned(mesh(f"{name} | {suffix}", [surface(u,v,t) for u,v in grid],faces,[material],True))
        solidify(ob,.009,.002)
        attr = ob.data.attributes.new("Corner wear","FLOAT","POINT")
        wear = [.58*exp(-((length-v)/.022)**2)+.38*exp(-((limit(v)-abs(u))/.018)**2) for u,v in grid]
        attr.data.foreach_set("value",wear)
    flute_grid = []
    for u,v in grid:
        uu = u * (1-.004/half)
        vv = v * (1-.003/length)
        flute_grid.append(surface(uu,vv,.016*sin(tau*uu/.042)))
    medium = positioned(mesh(f"{name} | exposed corrugated flute medium",flute_grid,faces,[core],True))
    solidify(medium,.0031)
    return surface


def tape(front, material):
    half = .147
    nx, ny = 54, 74
    positions, faces = [], []
    for j in range(ny+1):
        t = j/ny
        for i in range(nx+1):
            u = -1 + 2*i/nx
            x = .252 + half*u + .010*sin(t*4)
            rag = (.010*sin(u*30)+.004*sin(u*71)+.004*cos(u*117))*(t**7)
            if t < .42:
                z = H-.496+t/.42*.470
                pos = (x,-D-.005-0.0015*cos(pi*u),z)
            elif t < .75:
                v = (t-.42)/.33*.229
                pos = front(x,v,-.033)
            else:
                q = (t-.75)/.25
                v = .229+.133*q+rag
                xx, yy, zz = front(x-.017*q*q,v,-.033)
                pos = (xx,yy-.076*q*q,zz+.087*q*q+.018*u*q*q)
            positions.append(pos)
            if j < ny and i < nx:
                k = j*(nx+1)+i
                faces.append((k,k+1,k+nx+2,k+nx+1))
    obj = positioned(mesh("Terracotta paper tape | peeled and curled ragged end",positions,faces,[material],True))
    solidify(obj,.0048,.0011)


def decals():
    outlines = json.loads((HERE/"sticker-outlines.json").read_text())
    specs = {
        "heart": ("front",-.348,1.055,.655,.625,-5),
        "star": ("right",-.488,1.045,.439,.449,9),
        "code": ("front",.289,.447,.640,.440,-3),
        "smile": ("right",.138,.815,.720,.800,5),
    }
    for name,(side,x,z,w,h,rotation) in specs.items():
        m = Material(f"Satin vinyl | {name}", .45,.27)
        m.prop("Coat Weight",.13)
        m.prop("Coat Roughness",.46)
        art = m.nodes.new("ShaderNodeTexImage")
        art.image = bpy.data.images.load(str(HERE/f"sticker-{name}.png"),check_existing=True)
        art.image.pack()
        m.prop("Base Color",art.outputs["Color"])
        m.relief([(m.noise(350,2.1,.53),.12,.00047)])
        a = radians(rotation)
        outline = outlines[name]
        # Rings keep the lifted leaf corner curved without deforming the lettering.
        ring_count = 13
        uv = [(.5,.54)]
        for i in range(1,ring_count+1):
            t = i/ring_count
            uv.extend((.5+(u-.5)*t,.54+(v-.54)*t) for u,v in outline)
        verts, faces = [], []
        for u,v in uv:
            xx, yy = (u-.5)*w,(.5-v)*h
            tx = x + cos(a)*xx - sin(a)*yy
            tz = z + sin(a)*xx + cos(a)*yy
            lift = .041*max(0,(u+1.3*(1-v)-1.66)/.54)**3 if name=="smile" else 0
            verts.append((tx,-D-.006-lift,tz) if side=="front" else (W+.006+lift,tx,tz))
        n = len(outline)
        for j in range(n):
            faces.append((0,1+j,1+(j+1)%n))
        for i in range(ring_count-1):
            for j in range(n):
                k,l = 1+i*n+j,1+i*n+(j+1)%n
                faces.append((k,l,l+n,k+n))
        obj = positioned(mesh(f"Die-cut vinyl | {name.upper()}",verts,faces,[m.mat],True))
        layer = obj.data.uv_layers.new(name="Artwork")
        for loop in obj.data.loops:
            u,v = uv[loop.vertex_index]
            layer.data[loop.index].uv = (u,1-v)
        solidify(obj,.0075,.0024)
    return specs


def setup():
    bpy.ops.wm.read_factory_settings(use_empty=False)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.refresh_devices()
    for device in prefs.devices:
        device.use = device.type == "METAL"
    sc.cycles.device = "GPU" if any(d.use for d in prefs.devices) else "CPU"
    sc.cycles.use_adaptive_sampling = sc.cycles.use_denoising = True
    sc.cycles.samples = 56 if PREFIX=="proof" else 112
    sc.cycles.adaptive_threshold = .015 if PREFIX=="proof" else .008
    sc.cycles.max_bounces, sc.cycles.diffuse_bounces = 6,3
    sc.cycles.dicing_rate, sc.cycles.max_subdivisions = 1.0,7
    sc.view_settings.view_transform, sc.view_settings.look = "AgX","None"
    sc.view_settings.exposure = .49
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*rgb("fff2e4"),1)
    bg.inputs["Strength"].default_value = .235
    target = (0,0,1.24)
    lamp("Warm upper-right afternoon sunlight","SUN",(4.8,-4.05,6.64),target,3,"fff1d9",18)
    lamp("Warm reflected fill","AREA",(-3.1,-3.9,.76),target,72,"ffdfc7",5.1)
    lamp("Window ambient","AREA",(1,3.8,6.04),target,57,"f6f1e7",5)
    data = bpy.data.cameras.new("Tangi orthographic | 12.5 degrees")
    camera = bpy.data.objects.new(data.name,data)
    bpy.context.collection.objects.link(camera)
    sc.camera = camera
    pitch = radians(12.5)
    camera.location = (0,-10*cos(pitch),10*sin(pitch))
    camera.rotation_euler = (-camera.location).to_track_quat("-Z","Y").to_euler()
    data.type = "ORTHO"
    data.ortho_scale = 3.74
    camera.location += camera.rotation_euler.to_matrix() @ Vector((-.26,1.17,0))
    sc.render.resolution_x, sc.render.resolution_y = SIZE
    sc.render.resolution_percentage = 27 if PREFIX=="proof" else 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.color_depth = "16"
    sc.render.image_settings.compression = 40
    sc.render.film_transparent = True
    return sc


def build():
    sc = setup()
    apricot = paper("Apricot matte paint on corrugated paper",("e68747","ffa464","ffbb89"),.77,True)
    kraft = paper("Uncoated kraft inner liner",("88502d","aa7549","c29565"),.86)
    flute = paper("Exposed darker corrugated fibre",("875334","ad754a","c39161"),.86)
    tape_stock = paper("Terracotta paper tape",("a74d33","c56340","d4774e"),.72)
    shell(apricot,kraft)
    front = flap_geometry("Front long flap | outward 30 past vertical","front",.308,60,apricot,kraft,flute)
    flap_geometry("Back long flap | outward 30 past vertical","back",.408,60,apricot,kraft,flute)
    flap_geometry("Left short flap | dropped 45","left",.467,-45,apricot,kraft,flute)
    flap_geometry("Right short flap | dropped 45","right",.427,-45,apricot,kraft,flute)
    tape(front,tape_stock)
    decals()
    fruit_recipe["LEAF"], fruit_recipe["STEM"] = fruit_recipe["foliage"]()
    peel = fruit_recipe["make_fruit"]("Tangerine A | approved round 3",(-.062,.094,1.580),
                                    .701,.567,85,(5,-8,153),("f97911","fd7e15","ff841a"),
                                    (2,.708,.348,-.119,.20),neck=.034)
    micro = peel.modifiers.new("Approved adaptive peel microdisplacement","SUBSURF")
    micro.subdivision_type = "CATMULL_CLARK"
    micro.levels = 0
    micro.render_levels = 2
    micro.use_adaptive_subdivision = True
    micro.adaptive_pixel_size = 1.1
    # The fruit rests against the hidden packing insert rather than floating over the box floor.
    insert = [(x,y,1.035+z) for x,y,z in (
        (-.68,-.62,-.058),(.68,-.62,-.058),(.68,.62,-.058),(-.68,.62,-.058),
        (-.68,-.62,0),(.68,-.62,0),(.68,.62,0),(-.68,.62,0))]
    positioned(mesh("Recessed unprinted kraft fruit support",insert,
                    [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],[kraft]))
    bpy.context.view_layer.update()
    return sc, peel


def render(sc, name):
    sc.render.filepath = str(HERE/f"{PREFIX}-{name}.png")
    bpy.ops.render.render(write_still=True)


def with_coverage(sc, peel):
    view = bpy.context.view_layer
    aov = view.aovs.add()
    aov.name, aov.type = "Peel", "VALUE"
    mat = peel.active_material
    mark = mat.node_tree.nodes.new("ShaderNodeOutputAOV")
    mark.aov_name = "Peel"
    mark.inputs["Value"].default_value = 1
    group = bpy.data.node_groups.new("Peel-only grade coverage", "CompositorNodeTree")
    sc.compositing_node_group = group
    layers = group.nodes.new("CompositorNodeRLayers")
    layers.layer = view.name
    file = group.nodes.new("CompositorNodeOutputFile")
    file.directory, file.file_name = str(HERE), f"{PREFIX}-peel-mask"
    file.format.file_format = "OPEN_EXR_MULTILAYER"
    file.format.color_depth = "16"
    file.file_output_items.clear()
    file.file_output_items.new("RGBA", "Peel")
    group.links.new(layers.outputs["Peel"], file.inputs["Peel"])
    return group


def main():
    sc,peel = build()
    with_coverage(sc,peel)
    if PREFIX=="native":
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/"tangi-open-source-box.blend"))
    render(sc,"ungraded")
    sc.compositing_node_group = None
    if "beauty-only" in ARGS:
        return
    for obj in sc.objects:
        if obj.type=="MESH":
            obj.visible_camera = False
    bpy.ops.mesh.primitive_plane_add(size=200)
    catcher = bpy.context.object
    catcher.name = "Matte desk shadow catcher"
    catcher.is_shadow_catcher = True
    floor = Material("Neutral shadow catcher",.9,.22)
    floor.prop("Base Color",(.45,.45,.45,1))
    catcher.data.materials.append(floor.mat)
    sc.render.use_border = True
    sc.render.use_crop_to_border = False
    sc.render.border_min_y, sc.render.border_max_y = .008,.55
    render(sc,"catcher")


if __name__=="__main__":
    main()
