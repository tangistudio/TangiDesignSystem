// Builds a filled ("solid") version of any Hugeicons stroke icon.
// Closed shapes are filled. Lines inside a filled shape are cut out of it; closed shapes inside it become holes the size of
// the shape plus its stroke, so small details stay readable. Shapes inside a hole are filled again.
// Lines outside every filled shape (an alarm clock's feet, a mic stand) stay as they are.
// Icons that don't work this way get a hand-made rule in fill-overrides.ts.
import { overrideFor } from "./fill-overrides.js";
/** Builds the filled version exactly as a hand-picked rule says. */
function fromOverride(data, o) {
    const nodes = [...data, ...(o.add ?? [])];
    const used = new Set([...o.fill, ...(o.knock ?? []), ...(o.hole ?? [])]);
    return {
        mask: [
            ...o.fill.map((i) => ({ node: nodes[i], as: "fill" })),
            ...(o.hole ?? []).map((i) => ({ node: nodes[i], as: "hole" })),
            ...(o.knock ?? []).map((i) => ({ node: nodes[i], as: "knockout" })),
        ],
        strokes: nodes.filter((n, i) => !used.has(i) && n[1].stroke !== "none"),
        fillable: true,
        picked: { nodes, hidden: [...(o.knock ?? []), ...(o.hole ?? [])] },
    };
}
/** The hand-picked rule for an icon, if it has one. */
export { overrideFor as pickedFill } from "./fill-overrides.js";
// ---------- geometry: SVG path → polylines ----------
function cubic(p0, p1, p2, p3, out) {
    for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const u = 1 - t;
        out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
}
function quad(p0, p1, p2, out) {
    for (let i = 1; i <= 8; i++) {
        const t = i / 8;
        const u = 1 - t;
        out.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
}
/** Endpoint arc → points (SVG spec F.6.5). */
function arc(p0, rx, ry, rot, large, sweep, p1, out) {
    if (!rx || !ry)
        return void out.push(p1);
    const phi = (rot * Math.PI) / 180;
    const [cos, sin] = [Math.cos(phi), Math.sin(phi)];
    const dx = (p0[0] - p1[0]) / 2;
    const dy = (p0[1] - p1[1]) / 2;
    const x1 = cos * dx + sin * dy;
    const y1 = -sin * dx + cos * dy;
    const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
    if (lambda > 1) {
        rx *= Math.sqrt(lambda);
        ry *= Math.sqrt(lambda);
    }
    const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
    const k = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
    const cx1 = (k * rx * y1) / ry;
    const cy1 = (-k * ry * x1) / rx;
    const cx = cos * cx1 - sin * cy1 + (p0[0] + p1[0]) / 2;
    const cy = sin * cx1 + cos * cy1 + (p0[1] + p1[1]) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
    let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
    if (!sweep && dt > 0)
        dt -= 2 * Math.PI;
    if (sweep && dt < 0)
        dt += 2 * Math.PI;
    for (let i = 1; i <= 12; i++) {
        const t = t1 + (dt * i) / 12;
        out.push([cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos]);
    }
}
function pathShape(d) {
    const tok = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/g) ?? [];
    const subpaths = [];
    let closedAll = true;
    let cur = [];
    let explicit = false;
    let i = 0;
    let cmd = "";
    let p = [0, 0];
    let start = [0, 0];
    let ctrl = null;
    const n = () => Number(tok[i++]);
    const end = () => {
        if (cur.length < 2)
            return void (cur = []);
        const xs = cur.map((q) => q[0]);
        const ys = cur.map((q) => q[1]);
        const big = Math.max(...xs) - Math.min(...xs) > 1 || Math.max(...ys) - Math.min(...ys) > 1;
        const meets = Math.hypot(p[0] - start[0], p[1] - start[1]) < 0.35;
        if (!(explicit || (big && meets)))
            closedAll = false;
        subpaths.push(cur);
        cur = [];
        explicit = false;
    };
    while (i < tok.length) {
        if (/[a-zA-Z]/.test(tok[i]))
            cmd = tok[i++];
        const rel = cmd !== cmd.toUpperCase();
        const C = cmd.toUpperCase();
        const o = rel ? p : [0, 0];
        const at = (x, y) => [o[0] + x, o[1] + y];
        let next;
        switch (C) {
            case "M":
                end();
                p = at(n(), n());
                start = p;
                cur = [p];
                cmd = rel ? "l" : "L";
                ctrl = null;
                continue;
            case "L":
                next = at(n(), n());
                cur.push(next);
                ctrl = null;
                break;
            case "H":
                next = [(rel ? p[0] : 0) + n(), p[1]];
                cur.push(next);
                ctrl = null;
                break;
            case "V":
                next = [p[0], (rel ? p[1] : 0) + n()];
                cur.push(next);
                ctrl = null;
                break;
            case "C": {
                const c1 = at(n(), n());
                const c2 = at(n(), n());
                next = at(n(), n());
                cubic(p, c1, c2, next, cur);
                ctrl = c2;
                break;
            }
            case "S": {
                const c1 = ctrl ? [2 * p[0] - ctrl[0], 2 * p[1] - ctrl[1]] : p;
                const c2 = at(n(), n());
                next = at(n(), n());
                cubic(p, c1, c2, next, cur);
                ctrl = c2;
                break;
            }
            case "Q": {
                const c = at(n(), n());
                next = at(n(), n());
                quad(p, c, next, cur);
                ctrl = c;
                break;
            }
            case "T": {
                const c = ctrl ? [2 * p[0] - ctrl[0], 2 * p[1] - ctrl[1]] : p;
                next = at(n(), n());
                quad(p, c, next, cur);
                ctrl = c;
                break;
            }
            case "A": {
                const [rx, ry, rot, large, sweep] = [n(), n(), n(), n(), n()];
                next = at(n(), n());
                arc(p, Math.abs(rx), Math.abs(ry), rot, large, sweep, next, cur);
                ctrl = null;
                break;
            }
            case "Z":
                p = start;
                explicit = true;
                end();
                ctrl = null;
                continue;
            default:
                i++;
                continue;
        }
        p = next;
    }
    end();
    return { subpaths, closed: subpaths.length > 0 && closedAll };
}
function ellipse(cx, cy, rx, ry) {
    return Array.from({ length: 24 }, (_, k) => [cx + rx * Math.cos((k / 24) * 2 * Math.PI), cy + ry * Math.sin((k / 24) * 2 * Math.PI)]);
}
function nodeShape([tag, a]) {
    const n = (k) => Number(a[k] ?? 0);
    if (tag === "circle")
        return { subpaths: [ellipse(n("cx"), n("cy"), n("r"), n("r"))], closed: true };
    if (tag === "ellipse")
        return { subpaths: [ellipse(n("cx"), n("cy"), n("rx"), n("ry"))], closed: true };
    if (tag === "rect") {
        const [x, y, w, h] = [n("x"), n("y"), n("width"), n("height")];
        return { subpaths: [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]], closed: true };
    }
    if (tag === "path")
        return pathShape(String(a.d ?? ""));
    return { subpaths: [], closed: false };
}
const boxOf = (pts) => pts.reduce((b, [x, y]) => ({ x0: Math.min(b.x0, x), y0: Math.min(b.y0, y), x1: Math.max(b.x1, x), y1: Math.max(b.y1, y) }), { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
function polyArea(subpaths) {
    let a = 0;
    for (const s of subpaths)
        for (let i = 0; i < s.length; i++) {
            const [x0, y0] = s[i];
            const [x1, y1] = s[(i + 1) % s.length];
            a += x0 * y1 - x1 * y0;
        }
    return Math.abs(a / 2);
}
/** Even-odd point-in-shape; open subpaths are treated as closed (that's how SVG fills them). */
function insideShape([x, y], shape) {
    let inside = false;
    for (const s of shape.subpaths)
        for (let i = 0, j = s.length - 1; i < s.length; j = i++) {
            const [xi, yi] = s[i];
            const [xj, yj] = s[j];
            if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
                inside = !inside;
        }
    return inside;
}
function nearOutline([x, y], shape, d) {
    for (const s of shape.subpaths)
        for (let i = 1; i < s.length; i++) {
            const [ax, ay] = s[i - 1];
            const [bx, by] = s[i];
            const len = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
            const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len));
            if (Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < d)
                return true;
        }
    return false;
}
/** Points every ~1 unit along a polyline, so straight lines are judged along their length, not just their ends. */
function densify(subpaths) {
    const out = [];
    for (const s of subpaths) {
        out.push(s[0]);
        for (let i = 1; i < s.length; i++) {
            const steps = Math.max(1, Math.ceil(Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])));
            for (let k = 1; k <= steps; k++)
                out.push([s[i - 1][0] + ((s[i][0] - s[i - 1][0]) * k) / steps, s[i - 1][1] + ((s[i][1] - s[i - 1][1]) * k) / steps]);
        }
    }
    return out;
}
/** Share of a part's points that lie inside (or on the outline of) another part's area. */
function coverage(inner, outer) {
    const b = outer.box;
    if (inner.box.x0 < b.x0 - 0.8 || inner.box.y0 < b.y0 - 0.8 || inner.box.x1 > b.x1 + 0.8 || inner.box.y1 > b.y1 + 0.8)
        return 0;
    return inner.points.filter((pt) => insideShape(pt, outer.shape) || nearOutline(pt, outer.shape, 0.75)).length / inner.points.length;
}
// ---------- classification ----------
const cache = new WeakMap();
export function filledParts(data) {
    const hit = cache.get(data);
    if (hit)
        return hit;
    const override = overrideFor(data);
    if (override) {
        const result = override.none ? { mask: [], strokes: [...data], fillable: false, plain: true } : fromOverride(data, override);
        cache.set(data, result);
        return result;
    }
    const parts = data.map((node, index) => {
        const shape = nodeShape(node);
        const points = densify(shape.subpaths);
        const solid = node[1].fill === "currentColor" && !node[1].stroke;
        return { node, index, shape, points, box: boxOf(points), area: polyArea(shape.subpaths), filled: shape.closed && !solid, solid };
    });
    const shapes = parts.filter((p) => p.filled && p.area > 1.5 && p.points.length > 2);
    const containers = (p, min) => shapes.filter((s) => s !== p && s.area > p.area && coverage(p, s) >= min);
    const depth = new Map();
    for (const s of shapes)
        depth.set(s, containers(s, 0.9).length);
    const isFilled = (s) => depth.get(s) % 2 === 0;
    // The shape a part sits in: the smallest one that covers it.
    const container = (p, min) => containers(p, min).sort((a, b) => a.area - b.area)[0];
    const mask = [];
    const strokes = [];
    for (const s of [...shapes].sort((a, b) => depth.get(a) - depth.get(b)))
        mask.push({ node: s.node, as: isFilled(s) ? "fill" : "hole" });
    for (const p of parts) {
        if (shapes.includes(p))
            continue;
        const c = container(p, 0.8);
        const inFill = !!c && isFilled(c);
        if (p.solid)
            mask.push({ node: p.node, as: inFill ? "dot-in" : "dot-out" });
        else if (inFill)
            mask.push({ node: p.node, as: "knockout" });
        else
            strokes.push(p.node);
    }
    const result = { mask, strokes, fillable: shapes.some(isFilled) };
    cache.set(data, result);
    return result;
}
/** How many icons in a set get a real filled version. */
export function fillStats(icons) {
    let fillable = 0;
    let total = 0;
    for (const v of Object.values(icons)) {
        if (!Array.isArray(v))
            continue;
        total++;
        if (filledParts(v).fillable)
            fillable++;
    }
    return { total, fillable };
}
