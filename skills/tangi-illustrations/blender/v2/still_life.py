from math import cos, sin, pi, tau, exp, radians
from pathlib import Path
import random
import sys

import bpy
from mathutils import Euler, Vector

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
    m = Material(name, .48, .26)
    m.prop("Subsurface Weight", .023)
    m.prop("Subsurface Scale", .047)
    warp = m.noise(59, 2.1, output="Color")
    vec = m.nodes.new("ShaderNodeVectorMath")
    vec.operation = "SCALE"
    m.val(vec.inputs[0], warp)
    vec.inputs["Scale"].default_value = .0094
    comb = m.nodes.new("ShaderNodeVectorMath")
    comb.operation = "ADD"
    m.val(comb.inputs[0], m.xyz)
    m.val(comb.inputs[1], vec.outputs[0])
    cells = m.nodes.new("ShaderNodeTexVoronoi")
    cells.inputs["Scale"].default_value = 93
    m.val(cells.inputs["Vector"], comb.outputs[0])
    pores = m.ramp(cells.outputs["Distance"], [(.068, .16), (.37, .81), (.62, 1.0)])
    mottling = m.noise(4.7, 3.3, .63)
    bumps = m.noise(51, 2.9)
    dust = m.noise(250, 2.0)
    hue = m.weighted([(mottling, .42), (bumps, .29), (pores, .15), (dust, .14)])
    m.prop("Base Color", m.ramp(hue, list(zip((.25, .56, .85), tones))))
    m.prop("Roughness", m.ramp(bumps, [(.18, .40), (.84, .577)]))
    m.relief([(bumps, .62, .0096), (pores, .47, .0048), (dust, .37, .0033)])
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
    m = Material("Chalky sage-green leaf", .76, .21)
    veins = m.nodes.new("ShaderNodeAttribute")
    veins.attribute_name = "Leaf veins"
    vein = veins.outputs["Fac"]
    pigment = m.noise(15, 3.1)
    grain = m.noise(109, 2.8)
    fine = m.noise(250, 2.2)
    tint = m.weighted([(pigment, .58), (grain, .28), (vein, .43), (fine, .13)])
    m.prop("Base Color", m.ramp(tint, [(.15, "667451"), (.52, "939b71"), (.92, "bdba8a")]))
    m.relief([(grain, .63, .0057), (vein, .27, .0035), (fine, .25, .0020)])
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


def make_leaf(frame, root, deg, length, width, drop, roll, seed):
    p = Vector(root)
    d = Vector((cos(radians(deg)),sin(radians(deg)),0))
    side = Vector((-d.y,d.x,0))
    tube("Thin curved petiole", [p + d*u + Vector((0,0,.013*sin(u/.075*1.75)))
         for u in (0,.020,.045,.075,.09)], [.014,.013,.010,.008,.006], frame, STEM)
    verts, vals, faces = [], [], []
    n, m = 86, 46
    for i in range(n+1):
        u = i/n
        edge = max(.005, sin(pi*u**.81)**.87)
        for j in range(m+1):
            v = 2*j/m-1
            edge_wave = .010*sin(39*u+2*v+seed)+.015*sin(13*u+v)
            q = .5*width*v*edge*(1+edge_wave)
            curl = .085*length*sin(pi*u)*sin(seed)
            spine = .010+.067*sin(pi*u)**1.04 + drop*u**1.18
            drape = q*(roll+.33*sin(pi*(u-.20))) - v*v*.17*width*edge
            drape += edge*v*v*(.0024*sin(31*u+2*v)+.0008*cos(57*u-4*v))
            midrib = exp(-(q/.0072)**2)*edge*(1-.44*u)
            branch = exp(-abs(sin(pi*(7.3*u-1.39*abs(v)**.77+.19*v)))*15)*edge
            z = spine+drape+midrib*.006+branch*.0017*(1-abs(v)**3)
            verts.append(p+d*(.084+length*u)+side*(q+curl)+Vector((0,0,z)))
            vals.append(min(1.0, .99*midrib+.36*branch*(1-abs(v)**3)))
            if i<n and j<m:
                k = i*(m+1)+j
                faces.append((k,k+m+1,k+m+2,k+1))
    leaf = mesh("Sage leaf with midrib and secondary veins", verts, faces, LEAF, frame)
    attr = leaf.data.attributes.new("Leaf veins", "FLOAT", "POINT")
    attr.data.foreach_set("value", vals)
    shell = leaf.modifiers.new("Leaf edge thickness", "SOLIDIFY")
    shell.thickness = .006
    shell.offset = 0


def make_fruit(name, xyz, rx, rz, seed, angles, colors, leaf_data=None):
    frame = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(frame)
    frame.location = xyz
    frame.rotation_euler = Euler(tuple(map(radians, angles)))
    phase = random.Random(seed).uniform(0,tau)
    steps = [pi*(1-i/215) for i in range(216)]

    def point(t, a):
        s, c = sin(t), cos(t)
        r = rx*s**.89
        r *= 1 + s**.48*(.018*cos(3*a-1.2*t+phase) + .012*sin(5*a+.65*t-phase)
                         + .006*cos(7*a+2.7*t+phase) + .008*cos(a-.7+phase))
        dimple = .148*exp(-(t/.252)**2)
        heel = .062*exp(-((pi-t)/.28)**2)
        z = rz*(c-dimple+heel)
        z += rx*.020*sin(2*a+phase)*s*s + rx*.009*cos(3*a-2*t+phase)*s
        crown = exp(-((t-.185)/.144)**2)*min(1,s*8)
        z += rx*crown*(.010*sin(7*a+phase)+.006*sin(11*a-phase)+.0025*cos(17*a))
        x = r*cos(a)+.021*rx*s*c*sin(phase)
        y = r*sin(a)*.975+.016*rx*s*c*cos(phase)
        return x,y,z
    surface(name+" textured peel", steps, point, peel(name, colors), frame, n=256)

    h = rz*(.257 if leaf_data else .192)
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
        make_leaf(frame, (.010,.005,z+h*.68), *leaf_data, phase)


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


def render(kind):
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
    scene.view_settings.exposure = .32
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (*rgb("fff2e4"),1)
    bg.inputs["Strength"].default_value = .29
    z = 1.24 if kind == L else 0
    target = (0,0,z)
    lamp("Warm upper-right afternoon sunlight", "SUN", (4.9,-3.35,z+5.2), target, 3.15,"fff2db",13)
    lamp("Warm reflected fill", "AREA", (-3.2,-3.9,z-.39), target, 92, "ffead4",5.3)
    lamp("Window ambient", "AREA", (.3,2.5,z+4.4), target, 66, "f6f4e9",4.5)
    w, h = (4000,3500) if kind == L else (4000,3680)
    frame_camera(scene,w,h)
    scene.render.resolution_x, scene.render.resolution_y = w,h
    scene.render.resolution_percentage = 25 if PROOF else 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.compression = 34
    scene.render.film_transparent = True
    scene.render.filepath = str(WORK / (("proof-" if PROOF else "render-") + kind + ".png"))
    bpy.ops.render.render(write_still=True)


for kind in [a for a in ARGS if a != "proof"]:
    bpy.ops.wm.read_factory_settings(use_empty=False)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    LEAF, STEM = foliage()
    zest = ("d25216","f77e24","ffa947")
    apricot = ("d65b1b","fb852c","ffaf54")
    coral = ("d04b17","f57526","ffa14b")
    if kind == L:
        make_bowl()
        make_fruit("Back left",(-1.06,.63,1.37),.491,.375,67,(12,-14,5),coral)
        make_fruit("Back right",(.52,.48,1.976),.663,.495,36,(-2,-11,19),apricot,
                   (-6,.68,.294,-.185,.42))
        make_fruit("Left fruit",(-.72,-.05,1.829),.663,.511,25,(13,8,-9),zest,
                   (196,.68,.305,-.24,-.47))
        make_fruit("Front fruit",(.19,-.75,1.572),.585,.437,208,(16,-7,-12),apricot,
                   (218,.534,.245,-.267,-.41))
        make_fruit("Right fruit",(1.079,-.22,1.575),.481,.374,77,(4,12,-19),coral)
    else:
        make_fruit("Loose tangerine",(0,0,0),.715,.553,85,(15,-4,7),zest,
                   (218,.711,.338,-.276,-.34))
    render(kind)
