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
    m = Material(name, .435, .29)
    m.prop("Subsurface Weight", .025)
    m.prop("Subsurface Scale", .060)
    warp = m.noise(59, 2.1, output="Color")
    vec = m.nodes.new("ShaderNodeVectorMath")
    vec.operation = "SCALE"
    m.val(vec.inputs[0], warp)
    vec.inputs["Scale"].default_value = .0065
    comb = m.nodes.new("ShaderNodeVectorMath")
    comb.operation = "ADD"
    m.val(comb.inputs[0], m.xyz)
    m.val(comb.inputs[1], vec.outputs[0])
    cells = m.nodes.new("ShaderNodeTexVoronoi")
    cells.inputs["Scale"].default_value = 111
    m.val(cells.inputs["Vector"], comb.outputs[0])
    pores = m.ramp(cells.outputs["Distance"], [(.055, .10), (.35, .85), (.61, 1.0)])
    mottling = m.noise(6.6, 3.4, .62)
    bumps = m.noise(70, 2.7)
    dust = m.noise(265, 1.8)
    hue = m.weighted([(mottling, .64), (bumps, .18), (pores, .12), (dust, .06)])
    m.prop("Base Color", m.ramp(hue, list(zip((.22, .58, .89), tones))))
    m.prop("Roughness", m.ramp(mottling, [(.19, .38), (.83, .54)]))
    m.relief([(bumps, .32, .0050), (pores, .40, .0041), (dust, .26, .0023)])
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
    m = Material("Matte olive-green citrus leaf", .665, .24)
    m.prop("Subsurface Weight", .044)
    m.prop("Subsurface Scale", .025)
    veins = m.nodes.new("ShaderNodeAttribute")
    veins.attribute_name = "Leaf veins"
    vein = veins.outputs["Fac"]
    pigment = m.noise(13, 3.1)
    grain = m.noise(116, 2.6)
    fine = m.noise(250, 2.2)
    tint = m.weighted([(pigment, .60), (grain, .23), (vein, .35), (fine, .12)])
    m.prop("Base Color", m.ramp(tint, [(.15, "415532"), (.51, "6b804e"), (.91, "abb37a")]))
    m.relief([(grain, .43, .0042), (vein, .26, .0039), (fine, .24, .0019)])
    leaf = m.mat
    m = Material("Olive stem", .72, .20)
    fine = m.noise(172, 2.8)
    coarser = m.noise(29, 3)
    m.prop("Base Color", m.ramp(m.weighted([(fine, .59), (coarser, .41)]),
                               [(.18, "60603b"), (.55, "8c8b55"), (.87, "a8a67a")]))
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
    verts, vals, faces = [], [], []
    n, m = 86, 46
    for i in range(n+1):
        u = i/n
        edge = max(.005, sin(pi*u**.87)**.91)
        for j in range(m+1):
            v = 2*j/m-1
            edge_wave = .004*sin(35*u+2*v+seed)+.013*sin(13*u+v)
            q = .5*width*v*edge*(1+edge_wave)
            curl = .115*length*sin(pi*u)*sin(seed)
            spine = .012+.095*sin(pi*u)**1.12 + drop*u**1.24
            drape = q*(roll+.45*sin(pi*(u-.23))) - abs(v)**1.65*.20*width*edge
            drape += edge*v*v*(.0020*sin(23*u+2*v)+.0011*cos(42*u-4*v))
            midrib = exp(-(q/.0072)**2)*edge*(1-.44*u)
            branch = exp(-abs(sin(pi*(7.3*u-1.39*abs(v)**.77+.19*v)))*15)*edge
            z = spine+drape+midrib*.006+branch*.0017*(1-abs(v)**3)
            verts.append(p+d*(.084+length*u)+side*(q+curl)+Vector((0,0,z)))
            vals.append(min(1.0, .93*midrib+.26*branch*(1-abs(v)**3)))
            if i<n and j<m:
                k = i*(m+1)+j
                faces.append((k,k+m+1,k+m+2,k+1))
    root_lift = leaf_clearance(verts, m+1, peel_surface)
    tube("Thin curved petiole", [
        p+d*u+Vector((0,0,.013*sin(u/.075*1.75)+root_lift*(u/.09)**1.5))
        for u in (0,.020,.045,.075,.09)
    ], [.014,.013,.010,.008,.006], frame, STEM)
    leaf = mesh("Sage leaf with midrib and secondary veins", verts, faces, LEAF, frame)
    attr = leaf.data.attributes.new("Leaf veins", "FLOAT", "POINT")
    attr.data.foreach_set("value", vals)
    shell = leaf.modifiers.new("Leaf edge thickness", "SOLIDIFY")
    shell.thickness = .007
    shell.offset = 0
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
    steps = [pi*(1-i/215) for i in range(216)]

    def point(t, a):
        s, c = sin(t), cos(t)
        r = rx*s**.92
        r *= 1-neck*.8*c + s**.54*(.015*cos(3*a-1.2*t+phase) + .009*sin(5*a+.65*t-phase)
                                  + .004*cos(7*a+2.7*t+phase) + .009*cos(a-.7+phase))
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
    fruit_surface = surface(name+" textured peel", steps, point, peel(name, colors), frame, n=256)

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
    cp = bpy.context.preferences.addons["cycles"].preferences
    cp.compute_device_type = "METAL"
    cp.refresh_devices()
    if any(d.type == "METAL" for d in cp.devices):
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
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = .24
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
    beauty = WORK / f"{prefix}tangerine-{kind}.png"
    if not beauty.exists():
        scene.render.filepath = str(beauty)
        bpy.ops.render.render(write_still=True)

    bpy.context.view_layer.update()
    floor_z = min((fruit.matrix_world @ v.co).z for v in fruit.data.vertices) - .0008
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
    if not shadow.exists():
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


zest = ("bc4614","e66e22","f38e36")
apricot = ("c05218","ec7725","f59a3e")
coral = ("b74015","df641c","ed8932")
reset()
make_bowl()
make_fruit("Back left",(-1.06,.63,1.38),.491,.393,67,(12,-14,5),coral,neck=.025)
make_fruit("Back right",(.51,.51,1.955),.659,.527,36,(3,-11,46),zest,
           (-35,.70,.329,-.222,.33),neck=.047)
make_fruit("Left fruit",(-.70,-.045,1.805),.659,.518,25,(10,-6,10),apricot,
           (207,.70,.318,-.235,-.42),neck=.032)
make_fruit("Front fruit",(.21,-.73,1.555),.571,.452,208,(13,-10,-10),zest,
           (216,.54,.261,-.268,-.56),neck=.040)
make_fruit("Right fruit",(1.083,-.22,1.567),.484,.399,77,(4,12,-19),apricot,neck=.020)
frame_camera(bpy.context.scene,4000,3500)
bowl_scale = bpy.context.scene.camera.data.ortho_scale
print("Approved bowl ortho scale:", bowl_scale, flush=True)

poses = {
    "a": (.701,.548,85,(6,-8,4),(2,.73,.324,-.110,.20)),
    "b": (.680,.532,88,(10,9,-4),(189,.78,.324,-.296,-.22)),
    "c": (.714,.553,92,(5,0,2),(-54,.77,.313,-.518,.45)),
}
for kind in [a for a in ARGS if a != "proof"]:
    reset()
    rx,rz,seed,angles,leaf = poses[kind]
    fruit = make_fruit(f"Tangerine {kind.upper()}",(0,0,1.24),rx,rz,seed,angles,zest,leaf,neck=.052)
    render(kind,fruit,bowl_scale)
