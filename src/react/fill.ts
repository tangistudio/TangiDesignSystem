// Builds a filled ("solid") version of any Hugeicons stroke icon.
// Closed shapes are filled; whatever sits inside a filled shape (lines, ticks, inner shapes) is cut out of the fill with a mask,
// so details stay visible; shapes nested inside a cut-out are filled again. Icons with no closed shapes have no filled version.
export type IconNode = readonly [string, Readonly<Record<string, unknown>>];
export type IconData = readonly IconNode[];

type Box = { x0: number; y0: number; x1: number; y1: number };
type Part = { node: IconNode; closed: boolean; solid: boolean; box: Box; depth: number };
export type FilledParts = {
  /** In the order to draw them in the mask: white = filled, black = cut out. */
  mask: { node: IconNode; as: "fill" | "hole" | "knockout" | "dot-in" | "dot-out" }[];
  /** Drawn on top as normal strokes (hole outlines and lines outside any fill). */
  strokes: IconNode[];
  fillable: boolean;
};

/** Bounding box (control points included, arcs padded by their radius) and whether every subpath closes. */
function pathInfo(d: string): { box: Box; closed: boolean } {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) ?? [];
  const box: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const add = (x: number, y: number) => {
    sub = { x0: Math.min(sub.x0, x), y0: Math.min(sub.y0, y), x1: Math.max(sub.x1, x), y1: Math.max(sub.y1, y) };
    box.x0 = Math.min(box.x0, x);
    box.y0 = Math.min(box.y0, y);
    box.x1 = Math.max(box.x1, x);
    box.y1 = Math.max(box.y1, y);
  };
  let i = 0;
  let cmd = "";
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let subpaths = 0;
  let closedSubpaths = 0;
  let open = false;
  // Extent of the current subpath: a tiny dash whose ends meet isn't a closed shape.
  let sub = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const num = () => Number(tokens[i++]);
  const endSubpath = (explicit: boolean) => {
    if (!open) return;
    subpaths++;
    const big = sub.x1 - sub.x0 > 1 || sub.y1 - sub.y0 > 1;
    if (explicit || (big && Math.abs(x - sx) < 0.35 && Math.abs(y - sy) < 0.35)) closedSubpaths++;
    open = false;
  };
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    switch (C) {
      case "M":
        endSubpath(false);
        x = ox + num();
        y = oy + num();
        sx = x;
        sy = y;
        sub = { x0: x, y0: y, x1: x, y1: y };
        add(x, y);
        open = true;
        cmd = rel ? "l" : "L";
        break;
      case "L":
      case "T":
        x = ox + num();
        y = oy + num();
        add(x, y);
        break;
      case "H":
        x = ox + num();
        add(x, y);
        break;
      case "V":
        y = oy + num();
        add(x, y);
        break;
      case "C":
        add(ox + num(), oy + num());
        add(ox + num(), oy + num());
        x = ox + num();
        y = oy + num();
        add(x, y);
        break;
      case "S":
      case "Q":
        add(ox + num(), oy + num());
        x = ox + num();
        y = oy + num();
        add(x, y);
        break;
      case "A": {
        const rx = Math.abs(num());
        const ry = Math.abs(num());
        i += 3;
        const nx = ox + num();
        const ny = oy + num();
        const mx = (x + nx) / 2;
        const my = (y + ny) / 2;
        add(nx, ny);
        add(mx - rx, my - ry);
        add(mx + rx, my + ry);
        x = nx;
        y = ny;
        break;
      }
      case "Z":
        x = sx;
        y = sy;
        endSubpath(true);
        break;
      default:
        i++;
    }
  }
  endSubpath(false);
  return { box, closed: subpaths > 0 && closedSubpaths === subpaths };
}

function nodeInfo([tag, a]: IconNode): { box: Box; closed: boolean } {
  const n = (k: string) => Number(a[k] ?? 0);
  if (tag === "circle") return { box: { x0: n("cx") - n("r"), y0: n("cy") - n("r"), x1: n("cx") + n("r"), y1: n("cy") + n("r") }, closed: true };
  if (tag === "ellipse") return { box: { x0: n("cx") - n("rx"), y0: n("cy") - n("ry"), x1: n("cx") + n("rx"), y1: n("cy") + n("ry") }, closed: true };
  if (tag === "rect") return { box: { x0: n("x"), y0: n("y"), x1: n("x") + n("width"), y1: n("y") + n("height") }, closed: true };
  if (tag === "path") return pathInfo(String(a.d ?? ""));
  return { box: { x0: 0, y0: 0, x1: 0, y1: 0 }, closed: false };
}

const area = (b: Box) => (b.x1 - b.x0) * (b.y1 - b.y0);
const inside = (inner: Box, outer: Box, slack = 0.4) =>
  inner.x0 >= outer.x0 - slack && inner.y0 >= outer.y0 - slack && inner.x1 <= outer.x1 + slack && inner.y1 <= outer.y1 + slack && area(inner) < area(outer) * 0.98;

const cache = new WeakMap<object, FilledParts>();

export function filledParts(data: IconData): FilledParts {
  const hit = cache.get(data);
  if (hit) return hit;
  const parts: Part[] = data.map((node) => {
    const { box, closed } = nodeInfo(node);
    const solid = node[1].fill === "currentColor" && !node[1].stroke;
    return { node, closed: closed && !solid, solid, box, depth: 0 };
  });
  const shapes = parts.filter((p) => p.closed && area(p.box) > 1.5);
  for (const p of parts) p.depth = shapes.filter((s) => s !== p && inside(p.box, s.box)).length;
  // The shape a part sits in: the smallest closed shape containing it.
  const container = (p: Part) => shapes.filter((s) => s !== p && inside(p.box, s.box)).sort((a, b) => area(a.box) - area(b.box))[0];
  const isFilled = (s: Part) => s.depth % 2 === 0;

  const mask: FilledParts["mask"] = [];
  const strokes: IconNode[] = [];
  for (const s of [...shapes].sort((a, b) => a.depth - b.depth)) {
    if (isFilled(s)) mask.push({ node: s.node, as: "fill" });
    else {
      mask.push({ node: s.node, as: "hole" });
      strokes.push(s.node);
    }
  }
  for (const p of parts) {
    if (shapes.includes(p)) continue;
    const c = container(p);
    const inFill = !!c && isFilled(c);
    if (p.solid) mask.push({ node: p.node, as: inFill ? "dot-in" : "dot-out" });
    else if (inFill) mask.push({ node: p.node, as: "knockout" });
    else strokes.push(p.node);
  }
  const result = { mask, strokes, fillable: shapes.some(isFilled) };
  cache.set(data, result);
  return result;
}

/** How many icons in a set get a real filled version. */
export function fillStats(icons: Record<string, unknown>) {
  let fillable = 0;
  let total = 0;
  for (const v of Object.values(icons)) {
    if (!Array.isArray(v)) continue;
    total++;
    if (filledParts(v as IconData).fillable) fillable++;
  }
  return { total, fillable };
}
