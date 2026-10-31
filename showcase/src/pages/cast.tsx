import { useMemo, useState, type ReactNode } from "react";
import { Segmented, Switch } from "@tangi/design/react";
import { Page, Section } from "../ui";

// Exploration: the polished Figma fruit friends (showcase/src/cast) as a cast with legs, arms and different heights,
// in the spirit of Headspace's characters but our own. Nothing here ships in @tangi/design yet.
const RAW = import.meta.glob("../cast/*.svg", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const SVG = Object.fromEntries(Object.entries(RAW).map(([p, s]) => [p.split("/").pop()!.replace(".svg", ""), s]));

// Face colours stay as drawn so eyes and mouths stay crisp when the fruit goes lighter.
const KEEP = new Set(["#722F00", "#FFF9F5", "#4D2A00", "#FFFFFF"]);
const CREAM = [255, 248, 238];
const INK = [58, 34, 24];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (h: string, to: number[], k: number) => toHex(hex(h).map((v, i) => v + (to[i] - v) * k));
const hue = (h: string) => {
  const [r, g, b] = hex(h).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (!d) return 0;
  const x = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return x * 60;
};

type Palette = "original" | "touch" | "lighter" | "soft";
const tint = (c: string, p: Palette) => {
  if (p === "original") return c;
  if (p === "touch") return mix(c, CREAM, 0.14);
  if (p === "lighter") return mix(c, CREAM, 0.28);
  // Soft: lighter and a little greyer, chalky pastels.
  const rgb = hex(c);
  const grey = (rgb[0] + rgb[1] + rgb[2]) / 3;
  return mix(toHex(rgb.map((v) => v + (grey - v) * 0.25)), CREAM, 0.38);
};
const recolour = (svg: string, p: Palette) =>
  p === "original" ? svg : svg.replace(/(fill|stroke)="(#[0-9A-Fa-f]{6})"/g, (m, a, c) => (KEEP.has(c.toUpperCase()) ? m : `${a}="${tint(c, p)}"`));
const url = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Measured once in the browser: the body colour (largest filled shape) and a simpler drawing without the small dots
// (seeds, freckles, pores). Lines and the face stay: they're what makes each one who they are.
const analysed = new Map<string, { body: string; simple: string }>();
function analyse(name: string) {
  const hit = analysed.get(name);
  if (hit) return hit;
  const src = SVG[name] ?? "";
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-9999px;top:0;width:64px;height:64px;visibility:hidden";
  host.innerHTML = src;
  document.body.append(host);
  let body = { area: 0, color: "#FF9A1F" };
  const dots: Element[] = [];
  const shapes: [Element, string, number][] = [];
  host.querySelectorAll("path,circle,ellipse,rect").forEach((el) => {
    if (el.closest("mask,clipPath,defs")) return;
    const fill = (el.getAttribute("fill") ?? "").toUpperCase();
    if (!fill.startsWith("#") || KEEP.has(fill)) return;
    const b = (el as SVGGraphicsElement).getBBox();
    const area = b.width * b.height;
    if (area > body.area) body = { area, color: fill };
    if (!el.getAttribute("stroke") && area < 22) dots.push(el);
    else shapes.push([el, fill, area]);
  });
  dots.forEach((d) => d.remove());
  // The body is the most saturated of the big shapes (some fruit have a pale backing shape behind the body).
  const sat = (h: string) => {
    const c = hex(h);
    return (Math.max(...c) - Math.min(...c)) / 255;
  };
  for (const [, fill, area] of shapes) if (area > body.area * 0.55 && sat(fill) > sat(body.color)) body = { area: body.area, color: fill };
  // Flat: shading in the body's own colour family (darker rims, lighter cheeks) becomes the one body colour.
  const bh = hue(body.color);
  for (const [el, fill, area] of shapes) if (area > 22 && Math.abs(((hue(fill) - bh + 540) % 360) - 180) < 16) el.setAttribute("fill", body.color);
  const simple = host.innerHTML;
  host.remove();
  const out = { body: body.color, simple };
  analysed.set(name, out);
  return out;
}

type Legs = "sticks" | "tiptoe" | "noodle" | "knees" | "bird" | "boots" | "stubs" | "hop";
type Arms = "none" | "wave" | "up" | "hips" | "nubs" | "hold";
type Feet = "round" | "shoe" | "pointy" | "none";
type Style = { legs: Legs; arms: Arms; feet: Feet; sx: number; sy: number; lean: number };
type Who = { name: string; legs: number; size: number; arms?: boolean; stretch?: number; style: Style };

// Heights vary like a family photo. `style` is each one's own look when Variety is on.
const CAST: Who[] = [
  { name: "broccoli", legs: 52, size: 1.05, stretch: 1.25, style: { legs: "knees", arms: "up", feet: "shoe", sx: 0.95, sy: 1.3, lean: -3 } },
  { name: "blueberry", legs: 34, size: 1, arms: true, style: { legs: "noodle", arms: "wave", feet: "round", sx: 1.15, sy: 0.95, lean: 0 } },
  { name: "carrot", legs: 46, size: 0.95, stretch: 1.3, style: { legs: "tiptoe", arms: "hips", feet: "pointy", sx: 0.9, sy: 1.4, lean: 4 } },
  { name: "lemon", legs: 22, size: 1, style: { legs: "bird", arms: "nubs", feet: "none", sx: 1.2, sy: 0.9, lean: -2 } },
  { name: "tangerine", legs: 30, size: 1.05, arms: true, style: { legs: "boots", arms: "wave", feet: "shoe", sx: 1.05, sy: 1, lean: -4 } },
  { name: "avocado", legs: 40, size: 0.9, stretch: 1.2, style: { legs: "sticks", arms: "hold", feet: "shoe", sx: 0.95, sy: 1.25, lean: 0 } },
  { name: "peach", legs: 12, size: 0.9, style: { legs: "stubs", arms: "hold", feet: "round", sx: 1.1, sy: 0.9, lean: 0 } },
  { name: "pomegranate", legs: 26, size: 0.95, arms: true, style: { legs: "knees", arms: "up", feet: "round", sx: 1, sy: 1, lean: 3 } },
  { name: "strawberry", legs: 18, size: 0.85, style: { legs: "hop", arms: "wave", feet: "round", sx: 1, sy: 1.05, lean: 6 } },
  { name: "pumpkin", legs: 6, size: 1, style: { legs: "stubs", arms: "none", feet: "round", sx: 1.2, sy: 0.85, lean: 0 } },
  { name: "tomato", legs: 14, size: 0.85, arms: true, style: { legs: "noodle", arms: "hips", feet: "shoe", sx: 1, sy: 1, lean: -5 } },
  { name: "watermelon", legs: 8, size: 0.95, style: { legs: "sticks", arms: "nubs", feet: "shoe", sx: 1.15, sy: 0.9, lean: 2 } },
];
const UNIFORM: Style = { legs: "sticks", arms: "wave", feet: "shoe", sx: 1, sy: 1, lean: 0 };

type Look = { palette: Palette; legs: "none" | "even" | "mixed"; stretch: boolean; arms: boolean; variety: boolean; simple: boolean };

function Foot({ x, y, side, kind, c }: { x: number; y: number; side: -1 | 1; kind: Feet; c: string }) {
  if (kind === "none") return null;
  if (kind === "round") return <ellipse cx={x + side * 2} cy={y} rx="6.5" ry="3.6" fill={c} />;
  if (kind === "pointy") return <path d={`M${x - 3 * side} ${y + 3} L${x + 11 * side} ${y + 3} Q${x + 14 * side} ${y - 2} ${x + 9 * side} ${y - 1} L${x - 3 * side} ${y - 3} Z`} fill={c} />;
  return <rect x={side < 0 ? x - 10 : x - 4} y={y - 3} width="14" height="6" rx="3" fill={c} />;
}

function LegsArt({ s, lx, rx, hip, G, L, c, f }: { s: Style; lx: number; rx: number; hip: number; G: number; L: number; c: string; f: string }) {
  const end = G - 3;
  const feet = (kind: Feet = s.feet) => (
    <>
      <Foot x={lx} y={G - 1} side={-1} kind={kind} c={f} />
      <Foot x={rx} y={G - 1} side={1} kind={kind} c={f} />
    </>
  );
  const line = (d: string, w: number) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  switch (s.legs) {
    case "tiptoe":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 4)}
          {line(`M${rx} ${hip}V${end}`, 4)}
          {feet()}
        </g>
      );
    case "noodle":
      return (
        <g>
          {line(`M${lx} ${hip}C${lx - 8} ${hip + L * 0.35} ${lx + 8} ${hip + L * 0.65} ${lx} ${end}`, 7)}
          {line(`M${rx} ${hip}C${rx - 8} ${hip + L * 0.35} ${rx + 8} ${hip + L * 0.65} ${rx} ${end}`, 7)}
          {feet()}
        </g>
      );
    case "knees":
      return (
        <g>
          {line(`M${lx} ${hip}L${lx - 6} ${hip + L * 0.55}L${lx} ${end}`, 7)}
          {line(`M${rx} ${hip}L${rx + 6} ${hip + L * 0.55}L${rx} ${end}`, 7)}
          {feet()}
        </g>
      );
    case "bird":
      return (
        <g>
          {line(`M${lx} ${hip}V${G - 1}`, 3)}
          {line(`M${rx} ${hip}V${G - 1}`, 3)}
          {[lx, rx].map((x) => (
            <g key={x}>{line(`M${x - 5} ${G}L${x} ${G - 1.5}L${x + 5} ${G}M${x} ${G - 1.5}L${x} ${G + 0.5}`, 2.5)}</g>
          ))}
        </g>
      );
    case "boots":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 7)}
          {line(`M${rx} ${hip}V${end}`, 7)}
          <path d={`M${lx - 5} ${G - 14}h10v8h1a4 4 0 0 1 0 8h-11a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4z`} fill={f} transform={`translate(${-2} 0)`} />
          <path d={`M${rx + 5} ${G - 14}h-10v8h-1a4 4 0 0 0 0 8h11a4 4 0 0 0 4 -4v0a4 4 0 0 0 -4 -4z`} fill={f} transform={`translate(${2} 0)`} />
        </g>
      );
    case "stubs":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 12)}
          {line(`M${rx} ${hip}V${end}`, 12)}
          {feet()}
        </g>
      );
    case "hop":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 7)}
          {line(`M${rx} ${hip}L${rx + 7} ${hip + L * 0.6 + 4}L${rx + 16} ${hip + L * 0.35}`, 7)}
          <Foot x={lx} y={G - 1} side={-1} kind={s.feet} c={f} />
          <ellipse cx={rx + 18} cy={hip + L * 0.35} rx="4" ry="3.2" fill={f} />
        </g>
      );
    default:
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 8)}
          {line(`M${rx} ${hip}V${end}`, 8)}
          {feet()}
        </g>
      );
  }
}

function ArmsArt({ kind, l, r, y, c }: { kind: Arms; l: number; r: number; y: number; c: string }) {
  const p = (d: string): ReactNode => <path d={d} fill="none" stroke={c} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />;
  switch (kind) {
    case "wave":
      return (
        <g>
          {p(`M${l} ${y}q-9 6 -8 17`)}
          {p(`M${r} ${y}q10 -6 9 -21`)}
        </g>
      );
    case "up":
      return (
        <g>
          {p(`M${l} ${y}q-11 -4 -11 -21`)}
          {p(`M${r} ${y}q11 -4 11 -21`)}
        </g>
      );
    case "hips":
      return (
        <g>
          {p(`M${l} ${y - 4}l-10 7l8 9`)}
          {p(`M${r} ${y - 4}l10 7l-8 9`)}
        </g>
      );
    case "nubs":
      return (
        <g>
          {p(`M${l} ${y}l-7 4`)}
          {p(`M${r} ${y}l7 4`)}
        </g>
      );
    case "hold":
      return (
        <g>
          {p(`M${l} ${y}q-6 12 6 17`)}
          {p(`M${r} ${y}q6 12 -6 17`)}
        </g>
      );
    default:
      return null;
  }
}

/** One character: the fruit as the body, legs and arms in a deeper shade of its own colour, a soft shadow. */
function Figure({ who, look, unit = 1 }: { who: Who; look: Look; unit?: number }) {
  const { body, simple } = analyse(who.name);
  const s: Style = look.variety ? who.style : { ...UNIFORM, arms: who.arms ? "wave" : "none", sy: look.stretch ? (who.stretch ?? 1) : 1 };
  const L = look.legs === "none" ? 0 : look.legs === "even" ? 22 : who.legs;
  const head = 64 * s.sy;
  const width = 64 * s.sx;
  const top = 26;
  const hip = top + head - 10;
  const G = top + head + L + 3;
  const H = G + 4;
  const k = Math.min(s.sx, 1.15);
  const [lx, rx] = [32 - 7 * k, 32 + 7 * k];
  const bodyC = tint(body, look.palette);
  const limb = mix(bodyC, INK, 0.16);
  const foot = mix(bodyC, INK, 0.62);
  const img = useMemo(() => url(recolour(look.simple ? simple : (SVG[who.name] ?? ""), look.palette)), [who.name, look.palette, look.simple, simple]);
  const w = 96 * who.size * unit;
  return (
    <svg viewBox={`-16 0 96 ${H}`} width={w} height={(w * H) / 96} style={{ overflow: "visible", display: "block" }} aria-label={who.name}>
      <ellipse cx="32" cy={G + 1} rx={22 * k} ry="3.2" fill="#3C2414" opacity="0.10" />
      {L > 0 && <LegsArt s={s} lx={lx} rx={rx} hip={hip} G={G} L={L} c={limb} f={foot} />}
      <g transform={`rotate(${s.lean} 32 ${hip})`}>
        {look.arms && <ArmsArt kind={s.arms} l={32 - width * 0.44} r={32 + width * 0.44} y={top + head * 0.6} c={limb} />}
        <image href={img} x={32 - width / 2} y={top} width={width} height={head} preserveAspectRatio="none" />
      </g>
    </svg>
  );
}

// Back row taller, front row small and stubby, overlapping like a group photo.
const BACK = ["broccoli", "carrot", "blueberry", "avocado", "tangerine", "pomegranate", "lemon"];
const FRONT = ["strawberry", "pumpkin", "peach", "watermelon", "tomato"];
const by = (n: string) => CAST.find((c) => c.name === n)!;

function Lineup({ look }: { look: Look }) {
  return (
    <div className="flex flex-col items-center" style={{ paddingTop: 12 }}>
      <div className="flex items-end">
        {BACK.map((n, i) => (
          <div key={n} style={{ marginLeft: i ? -46 : 0, zIndex: i % 2 ? 2 : 1 }}>
            <Figure who={by(n)} look={look} unit={1.6} />
          </div>
        ))}
      </div>
      <div className="flex items-end" style={{ marginTop: -70, zIndex: 3, gap: 0 }}>
        {FRONT.map((n) => (
          <Figure key={n} who={by(n)} look={look} unit={1.45} />
        ))}
      </div>
    </div>
  );
}

const BEFORE_AFTER: [string, Look][] = [
  ["As drawn", { palette: "original", legs: "none", stretch: false, arms: false, variety: false, simple: false }],
  ["A bit lighter, legs", { palette: "touch", legs: "mixed", stretch: false, arms: true, variety: false, simple: false }],
  ["Soft, varied, simpler", { palette: "soft", legs: "mixed", stretch: true, arms: true, variety: true, simple: true }],
];

export function Cast() {
  const [palette, setPalette] = useState<Palette>("touch");
  const [legs, setLegs] = useState<Look["legs"]>("mixed");
  const [stretch, setStretch] = useState(true);
  const [arms, setArms] = useState(true);
  const [variety, setVariety] = useState(true);
  const [simple, setSimple] = useState(false);
  const look: Look = { palette, legs, stretch, arms, variety, simple };
  return (
    <Page title="Cast" intro="Exploring the fruit friends as a cast: lighter colours, legs and different heights. Not in the package yet.">
      <div className="bg-app/90 sticky top-0 z-10 -mx-2 mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 px-2 py-2 backdrop-blur">
        <Segmented
          label="Colour"
          value={palette}
          onChange={setPalette}
          options={[
            { value: "original", label: "As drawn" },
            { value: "touch", label: "A bit lighter" },
            { value: "lighter", label: "Lighter" },
            { value: "soft", label: "Soft" },
          ]}
        />
        <Segmented
          label="Legs"
          value={legs}
          onChange={setLegs}
          options={[
            { value: "none", label: "No legs" },
            { value: "even", label: "Same legs" },
            { value: "mixed", label: "Mixed heights" },
          ]}
        />
        <label className="text-ink-dull flex items-center gap-2 text-sm">
          <Switch checked={variety} onChange={(e) => setVariety(e.target.checked)} /> Variety
        </label>
        <label className="text-ink-dull flex items-center gap-2 text-sm">
          <Switch checked={simple} onChange={(e) => setSimple(e.target.checked)} /> Simpler
        </label>
        <label className="text-ink-dull flex items-center gap-2 text-sm">
          <Switch checked={arms} onChange={(e) => setArms(e.target.checked)} /> Arms
        </label>
        {!variety && (
          <label className="text-ink-dull flex items-center gap-2 text-sm">
            <Switch checked={stretch} onChange={(e) => setStretch(e.target.checked)} /> Taller bodies
          </label>
        )}
      </div>

      <Section title="Together">
        <div className="bg-app-box rounded-card overflow-hidden px-6 pt-4 pb-8">
          <Lineup look={look} />
        </div>
      </Section>

      <Section title="One by one">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {CAST.map((w) => (
            <figure key={w.name} className="bg-app-box rounded-card m-0 flex flex-col items-center justify-end gap-2 px-2 pt-4 pb-3" style={{ minHeight: 300 }}>
              <Figure who={w} look={look} unit={1.2} />
              <figcaption className="text-ink-dull text-xs capitalize">{w.name}</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Before and after">
        <div className="grid gap-4 sm:grid-cols-3">
          {BEFORE_AFTER.map(([t, l]) => (
            <figure key={t} className="bg-app-box rounded-card m-0 flex flex-col items-center gap-2 p-4">
              <div className="flex items-end" style={{ minHeight: 260 }}>
                {["carrot", "tangerine", "pumpkin"].map((n) => (
                  <Figure key={n} who={by(n)} look={l} unit={0.95} />
                ))}
              </div>
              <figcaption className="text-ink-dull text-xs">{t}</figcaption>
            </figure>
          ))}
        </div>
      </Section>
    </Page>
  );
}
