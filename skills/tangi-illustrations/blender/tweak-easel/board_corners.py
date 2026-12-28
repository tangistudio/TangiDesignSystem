import bpy, json, numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
sc = bpy.context.scene; cam = sc.camera
o = bpy.data.objects["Easel | drawing board front"]; me = o.data
MX0, MY0, W, H = sc["tangi_fixed_frame"]; rx, ry = sc.render.resolution_x, sc.render.resolution_y
U, P = [], []
for li, l in enumerate(me.loops):
    uv = me.uv_layers[0].data[li].uv; U.append([uv.x, uv.y, 1]); P.append(list(o.matrix_world @ me.vertices[l.vertex_index].co))
A = np.linalg.lstsq(np.array(U), np.array(P), rcond=None)[0]     # uv -> world, the board is a plane
out = []
for u, v in ((0, 0), (1, 0), (1, 1), (0, 1)):
    w = Vector((np.array([u, v, 1]) @ A).tolist()); p = world_to_camera_view(sc, cam, w)
    out.append([u, v, p.x * rx - MX0, (1 - p.y) * ry - MY0])
json.dump(out, open("/tmp/fit/board_uv.json", "w")); print("BOARD", out)
