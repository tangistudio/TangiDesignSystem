from math import cos, sin, pi, tau, exp, radians
from pathlib import Path
import random
import sys

import bpy
from mathutils import Euler, Vector
from mathutils.bvhtree import BVHTree

WORK = Path(__file__).parent
L = "bowl"
ARGS = sys.argv[sys.argv.index("--") + 1 :]
PROOF = "proof" in ARGS


def rgb(code):
    vals = [int(code[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in vals)


class Material:
    def __init__(self, name, roughness, spec):
        self.mat = bpy.data.materials.new(name)
        self.mat.use_nodes = True
        self.nodes = self.mat.node_tree.nodes
        self.links = self.mat.node_tree.links
        self.bsdf = self.nodes.get("Principled BSDF")
        self.bsdf.inputs["Roughness"].default_value = roughness
        self.bsdf.inputs["Specular IOR Level"].default_value = spec
        self.xyz = self.nodes.new("ShaderNodeTexCoord").outputs["Object"]

    def val(self, inp, value):
        if isinstance(value, (int, float, tuple)):
            inp.default_value = value
        else:
            self.links.new(value, inp)

    def prop(self, name, value):
        self.val(self.bsdf.inputs[name], value)

    def noise(self, scale, detail=2.0, roughness=.64, coords=None, output="Fac"):
        node = self.nodes.new("ShaderNodeTexNoise")
        self.val(node.inputs["Vector"], self.xyz if coords is None else coords)
        node.inputs["Scale"].default_value = scale
        node.inputs["Detail"].default_value = detail
        node.inputs["Roughness"].default_value = roughness
        return node.outputs[output]

    def op(self, operation, a, b):
        node = self.nodes.new("ShaderNodeMath")
        node.operation = operation
        self.val(node.inputs[0], a)
        self.val(node.inputs[1], b)
        return node.outputs[0]

    def weighted(self, pairs):
        out = self.op("MULTIPLY", *pairs[0])
        for a, b in pairs[1:]:
            out = self.op("ADD", out, self.op("MULTIPLY", a, b))
        return out

    def ramp(self, source, stops):
        node = self.nodes.new("ShaderNodeValToRGB")
        node.color_ramp.interpolation = "EASE"
        for i, (key, val) in enumerate(stops):
            elem = node.color_ramp.elements[i] if i < 2 else node.color_ramp.elements.new(key)
            elem.position = key
            elem.color = (*rgb(val), 1) if isinstance(val, str) else (val, val, val, 1)
        self.val(node.inputs[0], source)
        return node.outputs[0]

    def relief(self, stack):
        prev = None
        for height, strength, distance in stack:
            node = self.nodes.new("ShaderNodeBump")
            self.val(node.inputs["Height"], height)
            node.inputs["Strength"].default_value = strength
            node.inputs["Distance"].default_value = distance
            if prev is not None:
                self.val(node.inputs["Normal"], prev)
            prev = node.outputs["Normal"]
        self.prop("Normal", prev)


def peel(name, tones):
    m = Material(name, .55, .28)
    m.prop("Sheen Weight", .24)
    m.prop("Sheen Roughness", .69)
    m.prop("Sheen Tint", (*rgb("ffc17d"),1))
    m.prop("Subsurface Weight", .084)
    m.prop("Subsurface Scale", .057)
    m.prop("Subsurface Radius", (1.0, .39, .16))
    warp = m.noise(26, 2.1, .61, output="Color")
    vec = m.nodes.new("ShaderNodeVectorMath")
    vec.operation = "SCALE"
    m.val(vec.inputs[0], warp)
    vec.inputs["Scale"].default_value = .027
    comb = m.nodes.new("ShaderNodeVectorMath")
    comb.operation = "ADD"
    m.val(comb.inputs[0], m.xyz)
    m.val(comb.inputs[1], vec.outputs[0])
    cells = m.nodes.new("ShaderNodeTexVoronoi")
    cells.inputs["Scale"].default_value = 53
    m.val(cells.inputs["Vector"], comb.outputs[0])
    sized = m.op("SUBTRACT", m.weighted([(cells.outputs["Distance"],1),(m.noise(18,1.8),.30)]), .03)
    roundness = m.ramp(sized, [(.115, .02), (.314, .77), (.503, 1.0)])
    random_cell = m.nodes.new("ShaderNodeSeparateColor")
    m.val(random_cell.inputs[0], cells.outputs["Color"])
    keep = m.ramp(random_cell.outputs["Red"], [(.09, 0), (.11, 1)])
    dent = m.op("MULTIPLY", m.op("SUBTRACT", 1, roundness), keep)
    pores = m.op("SUBTRACT", 1, dent)
    grain = m.noise(87, 2.2)
    dust = m.noise(246, 1.8)
    cloud = m.noise(3.8, 2, .54)
    coords = m.nodes.new("ShaderNodeSeparateXYZ")
    m.val(coords.inputs[0],m.xyz)
    x = m.op("ADD",.50,m.op("MULTIPLY",coords.outputs["X"],.72))
    z = m.op("ADD",.50,m.op("MULTIPLY",coords.outputs["Z"],.89))
    warm = m.ramp(z,[(0,.15),(.44,.62),(.77,.85),(1,.35)])
    upper_right = m.op("MULTIPLY", x, warm)
    factor = m.op("ADD", .13, m.weighted([(cloud,.31),(upper_right,.27),(warm,.16),(pores,.13)]))
    m.prop("Base Color", m.ramp(factor, [(.11,"e76512"),(.30,"f57613"),(.61,"fd8017"),(.89,"ff911d")]))
    rough = m.weighted([(pores,.74),(grain,.26)])
    m.prop("Roughness", m.ramp(rough, [(.1,.67),(.86,.538)]))
    velvet = m.noise(415, 1.15, .48)
    m.relief([(grain, .272, .0038), (dust, .204, .0016), (velvet, .085, .00052)])
    # Keep the round 2 broad relief and silhouette height; scale only the dimples.
    depth = .0135
    ratio = .0157 / depth
    contour = m.op("ADD", .88 - .07*ratio, m.weighted([(dent,-.81),(cloud,.12*ratio),(grain,.07*ratio)]))
    disp = m.nodes.new("ShaderNodeDisplacement")
    disp.space = "OBJECT"
    m.val(disp.inputs["Height"],contour)
    disp.inputs["Midlevel"].default_value = .88
    disp.inputs["Scale"].default_value = depth
    m.links.new(disp.outputs[0],m.nodes.get("Material Output").inputs["Displacement"])
    m.mat.displacement_method = "DISPLACEMENT"
    m.mat.max_vertex_displacement = .014
    return m.mat


def ceramic():
    m = Material("Unglazed-looking warm ivory", .74, .21)
    grain = m.noise(108, 2.4)
    dust = m.noise(235, 2.1)
    fog = m.noise(4, 3.1)
    tint = m.weighted([(fog, .65), (grain, .23), (dust, .12)])
    m.prop("Base Color", m.ramp(tint, [(.21, "dfc9ad"), (.50, "efe1cb"), (.79, "fbefdc")]))
    m.relief([(grain, .35, .0041), (dust, .24, .0026)])
    return m.mat


def foliage():
    m = Material("Soft matte sage clay", .72, .225)
    m.prop("Subsurface Weight", .095)
    m.prop("Subsurface Scale", .036)
    m.prop("Subsurface Radius", (1.0, .84, .44))
    veins = m.nodes.new("ShaderNodeAttribute")
    veins.attribute_name = "Leaf veins"
    vein = veins.outputs["Fac"]
    rim_node = m.nodes.new("ShaderNodeAttribute")
    rim_node.attribute_name = "Leaf rim"
    rim = rim_node.outputs["Fac"]
    pigment = m.noise(13, 3.1)
    grain = m.noise(116, 2.6)
    fine = m.noise(250, 2.2)
    tint = m.op("ADD", .066, m.weighted([(pigment, .3655), (grain, .2295), (vein, -.20), (fine, .153), (rim,.36)]))
    m.prop("Base Color", m.ramp(tint, [(.13, "657743"), (.46, "809653"), (.86, "a9b876")]))
    m.relief([(grain, .289, .0036), (fine, .1615, .0018)])
    leaf = m.mat
    m = Material("Olive stem", .72, .20)
    fine = m.noise(172, 2.8)
    coarser = m.noise(29, 3)
    m.prop("Base Color", m.ramp(m.weighted([(fine, .59), (coarser, .41)]),
                               [(.18, "727548"), (.55, "9b9d65"), (.87, "beb988")]))
    m.relief([(fine, .48, .0031)])
    return leaf, m.mat


def mesh(name, verts, faces, mat, parent=None):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    if parent:
        ob.parent = parent
    data.materials.append(mat)
    data.polygons.foreach_set("use_smooth", [True] * len(data.polygons))
    return ob


def surface(name, contour, shape, mat, parent=None, n=224):
    rings = contour[1:-1]
    coords = [shape(contour[0], 0)]
    coords += [shape(row, tau*i/n) for row in rings for i in range(n)]
    coords.append(shape(contour[-1], 0))
    last = 1+(len(rings)-1)*n
    faces = [(0, 1+(i+1)%n, 1+i) for i in range(n)]
    faces += [(k+i, k+(i+1)%n, k+n+(i+1)%n, k+n+i)
              for k in range(1, last, n) for i in range(n)]
    faces += [(last+i, last+(i+1)%n, len(coords)-1) for i in range(n)]
    return mesh(name, coords, faces, mat, parent)


def make_bowl():
    curves = [
        ((0, .02), (.27,.02), (.55,.015), (.79,.089)),
        ((.79,.089),(1.27,.22),(1.60,.79),(1.693,1.25)),
        ((1.693,1.25),(1.724,1.40),(1.736,1.49),(1.740,1.536)),
        ((1.740,1.536),(1.746,1.569),(1.728,1.589),(1.705,1.586)),
        ((1.705,1.586),(1.683,1.585),(1.675,1.564),(1.669,1.536)),
        ((1.669,1.536),(1.635,1.11),(1.441,.704),(1.150,.463)),
        ((1.150,.463),(.82,.198),(.45,.151),(0,.154)),
    ]
    outline = []
    for a, b, c, d in curves:
        for i in range(32):
            t = i/32
            u = 1-t
            outline.append(tuple(u*u*u*a[j] + 3*u*u*t*b[j] + 3*u*t*t*c[j]+t*t*t*d[j] for j in range(2)))
    outline.append(curves[-1][-1])

    def point(row, theta):
        r, z = row
        z += .009*(r/1.74)**2 * (.66*sin(2*theta+.4)+.34*sin(5*theta+1.2))
        r *= 1+.0037*(sin(3*theta+.27)+.33*sin(5*theta-1.8))
        return r*cos(theta), .985*r*sin(theta), z

    surface("Plain ceramic bowl", outline, point, ceramic(), n=264)


def tube(name, points, radii, parent, mat):
    points = list(map(Vector, points))
    verts, faces = [], []
    n = 36
    for i, (center, radius) in enumerate(zip(points, radii)):
        tangent = (points[min(i+1, len(points)-1)]-points[max(0,i-1)]).normalized()
        a = tangent.cross(Vector((0,1,0))).normalized()
        b = tangent.cross(a)
        for j in range(n):
            t = tau*j/n
            rr = radius*(1+.054*sin(5*t+i*.29)+.025*cos(3*t))
            verts.append(center+rr*(a*cos(t)+b*sin(t)))
    faces.append(tuple(reversed(range(n))))
    faces += [(k+j,k+(j+1)%n,k+n+(j+1)%n,k+n+j)
              for k in range(0,len(verts)-n,n) for j in range(n)]
    faces.append(tuple(range(len(verts)-n,len(verts))))
    return mesh(name, verts, faces, mat, parent)


def leaf_clearance(verts, row_size, peel_surface):
    lifts = []
    for start in range(0, len(verts), row_size):
        lift = 0.0
        for vert in verts[start:start+row_size]:
            point, normal, _, _ = peel_surface.ray_cast((vert.x, vert.y, 2), (0, 0, -1))
            if point is not None:
                gap = .007 / max(.30, normal.z)
                lift = max(lift, point.z+gap-vert.z)
        lifts.append(lift)
    # Dilate before averaging so the rounded lift never drops below the required clearance.
    radius = 6
    spread = [max(lifts[max(0,i-radius):i+radius+1]) for i in range(len(lifts))]
    weights = [radius+1-abs(k) for k in range(-radius,radius+1)]
    smoothed = [
        sum(w*spread[min(len(lifts)-1,max(0,i+k))] for k,w in zip(range(-radius,radius+1),weights))
        / sum(weights)
        for i in range(len(lifts))
    ]
    for i, vert in enumerate(verts):
        vert.z += smoothed[i//row_size]
    print(f"Leaf lift: peak={max(smoothed):.4f}, at petiole={smoothed[0]:.4f}", flush=True)
    return smoothed[0]


def make_leaf(frame, root, deg, length, width, drop, roll, seed, peel_surface):
    p = Vector(root)
    d = Vector((cos(radians(deg)),sin(radians(deg)),0))
    side = Vector((-d.y,d.x,0))
    verts, vals, faces, loft, rims, grooves = [], [], [], [], [], []
    n, m = 144, 84
    for i in range(n+1):
        u = i/n
        edge = max(.005, sin(pi*u**.87)**.77)
        for j in range(m+1):
            v = -cos(pi*j/m)
            edge_wave = .006*sin(31*u+2*v+seed)+.026*sin(14*u+v)
            q = .5*width*v*edge*(1+edge_wave)
            curl = .115*length*sin(pi*u)*sin(seed)
            spine = .012+.080*sin(pi*u)**1.12+drop*u**1.24+.012*sin(2*pi*u)*sin(pi*u)
            drape = q*(roll+.50*sin(pi*(u-.24))) - abs(v)**1.7*.20*width*edge
            drape += edge*v*v*(.0050*sin(15*u+2*v)+.0011*cos(34*u-4*v))
            midrib = exp(-(q/.0104)**2)*edge*(1-.44*u)
            branch = exp(-(sin(pi*(7.3*u-1.45*abs(v)**.80+.19*v))/.23)**2)*edge
            branch *= (1-abs(v)**6)*min(1,abs(v)*5)
            z = spine+drape
            verts.append(p+d*(.084+length*u)+side*(q+curl)+Vector((0,0,z)))
            vals.append(min(1.0, midrib+.34*branch))
            rims.append(abs(v)**2.4)
            grooves.append(.018*midrib+.0038*branch)
            loft.append(.043*edge*max(0, 1-v*v)**.5 if 0<i<n and 0<j<m else 0)
            if i<n and j<m:
                k = i*(m+1)+j
                faces.append((k,k+m+1,k+m+2,k+1))
    bottom = [v-Vector((0,0,t)) for v,t in zip(verts,loft)]
    root_lift = leaf_clearance(bottom, m+1, peel_surface)
    tube("Thin curved petiole", [
        p+d*u+Vector((0,0,.013*sin(u/.075*1.75)+root_lift*(u/.09)**1.5))
        for u in (0,.020,.045,.075,.09)
    ], [.014,.013,.010,.008,.006], frame, STEM)
    top = [v+Vector((0,0,2*t-min(g,t*.75))) for v,t,g in zip(bottom,loft,grooves)]
    back = {}
    for i, t in enumerate(loft):
        if t:
            back[i] = len(top)
            top.append(bottom[i])
            vals.append(vals[i]*.32)
            rims.append(rims[i])
    underside = [tuple(back.get(i,i) for i in reversed(face)) for face in faces]
    leaf = mesh("Rounded sage leaf with a gentle midrib", top, faces+underside, LEAF, frame)
    attr = leaf.data.attributes.new("Leaf veins", "FLOAT", "POINT")
    attr.data.foreach_set("value", vals)
    margin = leaf.data.attributes.new("Leaf rim", "FLOAT", "POINT")
    margin.data.foreach_set("value",rims)
    bpy.context.view_layer.update()
    evaluated = leaf.evaluated_get(bpy.context.evaluated_depsgraph_get())
    minimum = min(
        (v.co-point).dot(normal)
        for v in evaluated.data.vertices
        for point, normal, _, _ in (peel_surface.find_nearest(v.co),)
    )
    if minimum <= 0:
        raise ValueError(f"{frame.name} leaf shell penetrates peel by {-minimum:.5f}")
    print(f"{frame.name} leaf shell clearance: {minimum:.5f}", flush=True)


def make_fruit(name, xyz, rx, rz, seed, angles, colors, leaf_data=None, neck=.04):
    frame = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(frame)
    frame.location = xyz
    frame.rotation_euler = Euler(tuple(map(radians, angles)))
    phase = random.Random(seed).uniform(0,tau)
    steps = [pi*(1-i/83) for i in range(84)]

    def point(t, a):
        s, c = sin(t), cos(t)
        r = rx*s**.92
        r *= 1-neck*.8*c + s**.54*(.015*cos(3*a-1.2*t+phase) + .009*sin(5*a+.65*t-phase)
                                  + .004*cos(7*a+2.7*t+phase) + .009*cos(a-.7+phase))
        r *= 1+.0018*s*s*(sin(4.5*t+2*a+.7)+.40*cos(3.7*t-5*a))
        dimple = .128*exp(-(t/.240)**2)
        heel = .070*exp(-((pi-t)/.295)**2)
        stem_neck = neck*exp(-((t-.19)/.35)**2)
        z = rz*(c-dimple+heel+stem_neck)
        z += rx*.013*sin(2*a+phase)*s*s + rx*.008*cos(3*a-2*t+phase)*s
        crown = exp(-((t-.185)/.144)**2)*min(1,s*8)
        z += rx*crown*(.009*sin(7*a+phase)+.0045*sin(11*a-phase)+.0020*cos(17*a))
        x = r*cos(a)+.021*rx*s*c*sin(phase)
        y = r*sin(a)*.975+.016*rx*s*c*cos(phase)
        return x,y,z
    fruit_surface = surface(name+" textured peel", steps, point, peel(name, colors), frame, n=112)

    h = rz*(.273 if leaf_data else .185)
    z = point(0,0)[2]
    tube("Short olive stem", [(0,0,z-.018),(0,0,z+.003),(.004,.002,z+.020),
         (.008,.005,z+h*.51),(.012,.008,z+h*.85),(.016,.010,z+h*.95),
         (.017,.011,z+h)], [.042,.042,.035,.027,.026,.030,.025], frame, STEM)
    rng = random.Random(seed)
    for i in range(5):
        a = tau*i/5+phase+rng.uniform(-.12,.12)
        spur = Vector((cos(a),sin(a),0))
        base = Vector((0,0,z+.011))
        tube("Tiny calyx lobe", [base+r*spur+Vector((0,0,dz)) for r,dz in
             ((.022,0),(.039,.001),(.052,.004),(.061+rng.uniform(0,.007),.007))],
             [.013,.012,.008,.003], frame, STEM)
    if leaf_data:
        data = fruit_surface.data
        tree = BVHTree.FromPolygons([v.co for v in data.vertices], [f.vertices[:] for f in data.polygons])
        make_leaf(frame, (.010,.005,z+h*.68), *leaf_data, phase, tree)
    return fruit_surface


def lamp(name, kind, location, point, power, hue, size):
    data = bpy.data.lights.new(name, kind)
    data.energy = power
    data.color = rgb(hue)
    if kind == "SUN":
        data.angle = radians(size)
    else:
        data.shape = "DISK"
        data.size = size
    ob = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(ob)
    ob.location = location
    ob.rotation_euler = (Vector(point)-ob.location).to_track_quat("-Z","Y").to_euler()


def frame_camera(scene, w, h):
    data = bpy.data.cameras.new("Nearly frontal still life camera")
    camera = bpy.data.objects.new("Nearly frontal still life camera", data)
    bpy.context.collection.objects.link(camera)
    scene.camera = camera
    elevation = radians(12.5)
    camera.location = (0,-10*cos(elevation),10*sin(elevation))
    camera.rotation_euler = (-camera.location).to_track_quat("-Z", "Y").to_euler()
    rot = camera.rotation_euler.to_matrix()
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    xs, ys = [], []
    for ob in scene.objects:
        if ob.type == "MESH":
            item = ob.evaluated_get(dg)
            projection = rot.transposed() @ item.matrix_world.to_3x3()
            pos = rot.transposed() @ item.matrix_world.translation
            for v in item.data.vertices:
                q = projection @ v.co + pos
                xs.append(q.x)
                ys.append(q.y)
    x0,x1,y0,y1 = min(xs),max(xs),min(ys),max(ys)
    camera.location += rot @ Vector(((x0+x1)/2, (y0+y1)/2, 0))
    data.type = "ORTHO"
    data.ortho_scale = max(x1-x0, (y1-y0)*w/h)/.85


def render(kind, fruit, bowl_scale):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.dicing_rate = 1.0
    scene.cycles.max_subdivisions = 7
    micro = fruit.modifiers.new("Adaptive peel microdisplacement", "SUBSURF")
    micro.subdivision_type = "CATMULL_CLARK"
    micro.levels = 0
    micro.render_levels = 2
    micro.use_adaptive_subdivision = True
    micro.adaptive_pixel_size = 1.1
    cp = bpy.context.preferences.addons["cycles"].preferences
    cp.compute_device_type = "METAL"
    cp.refresh_devices()
    if "cpu" not in ARGS and any(d.type == "METAL" for d in cp.devices):
        for d in cp.devices:
            d.use = d.type == "METAL"
        scene.cycles.device = "GPU"
    scene.cycles.samples = 26 if PROOF else 96
    scene.cycles.adaptive_threshold = .021 if PROOF else .009
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.cycles.diffuse_bounces = 3
    scene.cycles.max_bounces = 6
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = .49
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (*rgb("fff2e4"),1)
    bg.inputs["Strength"].default_value = .235
    z = 1.24
    target = (0,0,z)
    lamp("Warm upper-right afternoon sunlight", "SUN", (4.8,-4.05,z+5.4), target, 3.00,"fff1d9",18)
    lamp("Warm reflected fill", "AREA", (-3.1,-3.9,z-.48), target, 72, "ffdfc7",5.1)
    lamp("Window ambient", "AREA", (1.0,3.8,z+4.8), target, 57, "f6f1e7",5)
    w, h = 6000, 5250
    frame_camera(scene,w,h)
    scene.camera.data.ortho_scale = bowl_scale
    scene.camera.location = Vector((0, 0, z)) + scene.camera.rotation_euler.to_matrix() @ Vector((0,0,10))
    scene.render.resolution_x, scene.render.resolution_y = w,h
    scene.render.resolution_percentage = 25 if PROOF else 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "16"
    scene.render.image_settings.compression = 34
    scene.render.film_transparent = True
    prefix = "proof-" if PROOF else ""
    if "verify-bump-only" in ARGS and PROOF:
        fruit.data.materials[0].displacement_method = "BUMP"
        prefix = "proof-bump-only-"
    beauty = WORK / f"{prefix}tangerine-{kind}-ungraded.png"
    if not beauty.exists():
        scene.render.filepath = str(beauty)
        bpy.ops.render.render(write_still=True)

    if "beauty-only" in ARGS:
        return
    bpy.context.view_layer.update()
    floor_z = min((fruit.matrix_world @ v.co).z for v in fruit.data.vertices) - .0025
    bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,floor_z))
    catcher = bpy.context.object
    catcher.name = "Transparent shadow catcher"
    catcher.is_shadow_catcher = True
    floor = Material("Neutral shadow-catcher surface", .9, .22)
    floor.prop("Base Color", (.45,.45,.45,1))
    catcher.data.materials.append(floor.mat)
    for obj in fruit.parent.children:
        obj.visible_camera = False
    shadow = WORK / f"{prefix}tangerine-{kind}-shadow.png"
    if not shadow.exists() and "beauty-only" not in ARGS:
        # Keep the full output canvas, but sample only the region the cast shadow can reach.
        scene.render.use_border = True
        scene.render.use_crop_to_border = False
        scene.render.border_min_x, scene.render.border_max_x = .005, .772
        scene.render.border_min_y, scene.render.border_max_y = .206, .526
        scene.render.filepath = str(shadow)
        bpy.ops.render.render(write_still=True)


def reset():
    global LEAF, STEM
    bpy.ops.wm.read_factory_settings(use_empty=False)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    LEAF, STEM = foliage()


zest = ("f97911","fd7e15","ff841a")
apricot = ("c05218","ec7725","f59a3e")
coral = ("b74015","df641c","ed8932")
bowl_scale = 4.096851825714111
print("Approved bowl ortho scale:", bowl_scale, flush=True)

reset()
fruit = make_fruit("Tangerine A",(0,0,1.24),.701,.567,85,(5,-8,4),
                   zest,(2,.708,.348,-.119,.20),neck=.034)
render("a",fruit,bowl_scale)
