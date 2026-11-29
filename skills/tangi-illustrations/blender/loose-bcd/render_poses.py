import ast
from pathlib import Path
import random
import sys

import bpy


HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / "bowls-r3"))
from refine_check import PEEL, tune_leaves, tune_peel


def load_approved():
    source = ROOT / "soft-a/sunny.py"
    tree = ast.parse(source.read_text(), filename=str(source))
    # Keep the approved scene helpers and configuration, not the A-only entry point.
    stop = next(i for i, node in enumerate(tree.body)
                if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call)
                and isinstance(node.value.func, ast.Name) and node.value.func.id == "print")
    tree.body = tree.body[:stop]
    ns = {"__file__": str(source), "__name__": "approved_tangerine"}
    exec(compile(tree, str(source), "exec"), ns)
    return ns


POSES = {
    # Body radii, seed, stem tilt, and leaf azimuth/length/width/drop/roll.
    "b": (.665, .555, 186, (7, 9, -3), (188, .840, .364, -.302, -.46)),
    "c": (.735, .606, 247, (4, -1, 3), (-54, .905, .375, -.945, -.19)),
    "d": (.706, .579, 331, (5, 8, -4), (178, .736, .359, -.037, -.46)),
}
PEEL.update({
    "Tangerine B": (.91, 56, .16, .80, .83, .95, .55, 1.058),
    "Tangerine C": (.88, 52, .22, .70, .74, .91, .55, .952),
    "Tangerine D": (.94, 55, .14, .85, .87, .96, .55, 1.000),
})


def floor_height(fruit):
    bpy.context.view_layer.update()
    return min((fruit.matrix_world @ v.co).z for v in fruit.data.vertices)


def seed_pores(fruit, seed):
    graph = fruit.data.materials[0].node_tree
    cells = next(n for n in graph.nodes if n.type == "TEX_VORONOI")
    link = cells.inputs["Vector"].links[0]
    upstream = link.from_socket
    graph.links.remove(link)
    shift = graph.nodes.new("ShaderNodeVectorMath")
    shift.label = f"Independent pore seed {seed}"
    shift.operation = "ADD"
    rng = random.Random(seed)
    shift.inputs[1].default_value = tuple(rng.uniform(-2, 2) for _ in range(3))
    graph.links.new(upstream, shift.inputs[0])
    graph.links.new(shift.outputs[0], cells.inputs["Vector"])


def main():
    approved = load_approved()
    selected = [k for k in POSES if k in approved["ARGS"]] or list(POSES)
    approved["WORK"] = HERE / ("proof" if approved["PROOF"] else "native")
    approved["WORK"].mkdir(exist_ok=True)
    reset, build = approved["reset"], approved["make_fruit"]
    reset()
    baseline = build("Pose A ground datum", (0, 0, 1.24), .701, .567,
                     85, (5, -8, 4), approved["zest"], neck=.034)
    ground = floor_height(baseline)
    for kind in selected:
        reset()
        tune_leaves(approved["LEAF"], approved["rgb"])
        rx, rz, seed, angles, leaf = POSES[kind]
        name = f"Tangerine {kind.upper()}"
        fruit = build(name, (0, 0, 1.24), rx, rz, seed, angles,
                      approved["zest"], leaf, neck=.034)
        fruit.parent.location.z += ground - floor_height(fruit)
        tune_peel(fruit, name, approved["rgb"])
        seed_pores(fruit, seed)
        approved["render"](kind, fruit, approved["bowl_scale"])


if __name__ == "__main__":
    main()
