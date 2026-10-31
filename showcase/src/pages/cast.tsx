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
const analysed = new Map<string, { body: string; simple: string; left: number; right: number }>();
function analyse(name: string) {
  const hit = analysed.get(name);
  if (hit) return hit;
  const src = SVG[name] ?? "";
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-9999px;top:0;width:64px;height:64px;visibility:hidden";
  host.innerHTML = src;
  document.body.append(host);
  let body = { area: 0, color: "#FF9A1F", left: 6, right: 58 };
  const dots: Element[] = [];
  const shapes: [Element, string, number][] = [];
  host.querySelectorAll("path,circle,ellipse,rect").forEach((el) => {
    if (el.closest("mask,clipPath,defs")) return;
    const fill = (el.getAttribute("fill") ?? "").toUpperCase();
    if (!fill.startsWith("#") || KEEP.has(fill)) return;
    const b = (el as SVGGraphicsElement).getBBox();
    const area = b.width * b.height;
    if (area > body.area) body = { area, color: fill, left: b.x, right: b.x + b.width };
    if (!el.getAttribute("stroke") && area < 22) dots.push(el);
    else shapes.push([el, fill, area]);
  });
  dots.forEach((d) => d.remove());
  // The body is the most saturated of the big shapes (some fruit have a pale backing shape behind the body).
  const sat = (h: string) => {
    const c = hex(h);
    return (Math.max(...c) - Math.min(...c)) / 255;
  };
  for (const [, fill, area] of shapes) if (area > body.area * 0.55 && sat(fill) > sat(body.color)) body = { ...body, color: fill };
  // Flat: shading in the body's own colour family (darker rims, lighter cheeks) becomes the one body colour.
  const bh = hue(body.color);
  for (const [el, fill, area] of shapes) if (area > 22 && Math.abs(((hue(fill) - bh + 540) % 360) - 180) < 16) el.setAttribute("fill", body.color);
  const simple = host.innerHTML;
  host.remove();
  const out = { body: body.color, simple, left: body.left, right: body.right };
  analysed.set(name, out);
  return out;
}

export type Legs = "none" | "sticks" | "noodle" | "knees" | "tiptoe" | "bird" | "boots" | "stubs" | "hop";
export type Arms = "none" | "relaxed" | "wave" | "cheer" | "hips" | "hold" | "point";
export type Feet = "none" | "round" | "shoe" | "pointy";
export type Recipe = { name: string; legs: Legs; legLength: number; arms: Arms; hands: boolean; feet: Feet; tilt: number };

const NAMES = ["tangerine", "lemon", "blueberry", "broccoli", "carrot", "avocado", "peach", "pomegranate", "strawberry", "pumpkin", "tomato", "watermelon"];

// Each friend's own look. Bodies are never stretched: height comes from the legs.
const PRESETS: Record<string, Recipe> = {
  broccoli: { name: "broccoli", legs: "knees", legLength: 50, arms: "cheer", hands: true, feet: "shoe", tilt: -2 },
  carrot: { name: "carrot", legs: "tiptoe", legLength: 48, arms: "hips", hands: false, feet: "pointy", tilt: 3 },
  blueberry: { name: "blueberry", legs: "noodle", legLength: 34, arms: "wave", hands: true, feet: "round", tilt: 0 },
  avocado: { name: "avocado", legs: "sticks", legLength: 42, arms: "relaxed", hands: false, feet: "shoe", tilt: 0 },
  tangerine: { name: "tangerine", legs: "boots", legLength: 30, arms: "wave", hands: true, feet: "shoe", tilt: -3 },
  pomegranate: { name: "pomegranate", legs: "knees", legLength: 26, arms: "point", hands: true, feet: "round", tilt: 2 },
  lemon: { name: "lemon", legs: "bird", legLength: 24, arms: "none", hands: false, feet: "none", tilt: -2 },
  strawberry: { name: "strawberry", legs: "hop", legLength: 18, arms: "wave", hands: true, feet: "round", tilt: 5 },
  pumpkin: { name: "pumpkin", legs: "stubs", legLength: 6, arms: "none", hands: false, feet: "round", tilt: 0 },
  peach: { name: "peach", legs: "stubs", legLength: 12, arms: "hold", hands: true, feet: "round", tilt: 0 },
  watermelon: { name: "watermelon", legs: "sticks", legLength: 10, arms: "relaxed", hands: true, feet: "shoe", tilt: 2 },
  tomato: { name: "tomato", legs: "noodle", legLength: 14, arms: "hips", hands: false, feet: "shoe", tilt: -4 },
};
const SAME: Omit<Recipe, "name" | "legLength"> = { legs: "sticks", arms: "relaxed", hands: false, feet: "shoe", tilt: 0 };

function Foot({ x, y, side, kind, c }: { x: number; y: number; side: -1 | 1; kind: Feet; c: string }) {
  if (kind === "none") return null;
  if (kind === "round") return <ellipse cx={x + side * 2} cy={y} rx="6.5" ry="3.6" fill={c} />;
  if (kind === "pointy") return <path d={`M${x - 3 * side} ${y + 3} L${x + 11 * side} ${y + 3} Q${x + 14 * side} ${y - 2} ${x + 9 * side} ${y - 1} L${x - 3 * side} ${y - 3} Z`} fill={c} />;
  return <rect x={side < 0 ? x - 10 : x - 4} y={y - 3} width="14" height="6" rx="3" fill={c} />;
}

function LegsArt({ r, lx, rx, hip, G, c, f }: { r: Recipe; lx: number; rx: number; hip: number; G: number; c: string; f: string }) {
  const L = r.legLength;
  const end = G - 3;
  const line = (d: string, w: number, key?: string) => <path key={key} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const feet = (
    <>
      <Foot x={lx} y={G - 1} side={-1} kind={r.feet} c={f} />
      <Foot x={rx} y={G - 1} side={1} kind={r.feet} c={f} />
    </>
  );
  switch (r.legs) {
    case "none":
      return null;
    case "tiptoe":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 4)}
          {line(`M${rx} ${hip}V${end}`, 4)}
          {feet}
        </g>
      );
    case "noodle":
      return (
        <g>
          {line(`M${lx} ${hip}C${lx - 8} ${hip + L * 0.35} ${lx + 8} ${hip + L * 0.65} ${lx} ${end}`, 7)}
          {line(`M${rx} ${hip}C${rx - 8} ${hip + L * 0.35} ${rx + 8} ${hip + L * 0.65} ${rx} ${end}`, 7)}
          {feet}
        </g>
      );
    case "knees":
      return (
        <g>
          {line(`M${lx} ${hip}Q${lx - 9} ${hip + L * 0.5} ${lx} ${end}`, 7)}
          {line(`M${rx} ${hip}Q${rx + 9} ${hip + L * 0.5} ${rx} ${end}`, 7)}
          {feet}
        </g>
      );
    case "bird":
      return (
        <g>
          {line(`M${lx} ${hip}V${G - 1}`, 3)}
          {line(`M${rx} ${hip}V${G - 1}`, 3)}
          {[lx, rx].map((x) => line(`M${x - 5} ${G}L${x} ${G - 1.5}L${x + 5} ${G}M${x} ${G - 1.5}L${x} ${G + 0.5}`, 2.5, String(x)))}
        </g>
      );
    case "boots":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 7)}
          {line(`M${rx} ${hip}V${end}`, 7)}
          <path d={`M${lx - 7} ${G - 14}h10v8h1a4 4 0 0 1 0 8h-11a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4z`} fill={f} />
          <path d={`M${rx + 7} ${G - 14}h-10v8h-1a4 4 0 0 0 0 8h11a4 4 0 0 0 4 -4v0a4 4 0 0 0 -4 -4z`} fill={f} />
        </g>
      );
    case "stubs":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 12)}
          {line(`M${rx} ${hip}V${end}`, 12)}
          {feet}
        </g>
      );
    case "hop":
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 7)}
          {line(`M${rx} ${hip}Q${rx + 6} ${hip + L * 0.7 + 4} ${rx + 15} ${hip + L * 0.4}`, 7)}
          <Foot x={lx} y={G - 1} side={-1} kind={r.feet} c={f} />
          {r.feet !== "none" && <ellipse cx={rx + 17} cy={hip + L * 0.4 - 1} rx="4.5" ry="3.4" fill={f} />}
        </g>
      );
    default:
      return (
        <g>
          {line(`M${lx} ${hip}V${end}`, 8)}
          {line(`M${rx} ${hip}V${end}`, 8)}
          {feet}
        </g>
      );
  }
}

// Arms are smooth tubes that start behind the body (so the join never shows), one even thickness, round ends.
// Each path ends at the hand. `front` ones (holding something) are drawn over the body.
function arms(kind: Arms, y: number, left: number, right: number): { d: string; hand: [number, number]; front?: boolean }[] {
  // Shoulders sit just inside the body's own edges, so arms fit narrow (carrot) and wide (pumpkin) friends alike.
  const L = left + 5;
  const R = right - 5;
  const relaxedL = { d: `M${L} ${y}C${L - 7} ${y + 3} ${L - 9} ${y + 11} ${L - 7} ${y + 19}`, hand: [L - 7, y + 19] as [number, number] };
  const relaxedR = { d: `M${R} ${y}C${R + 7} ${y + 3} ${R + 9} ${y + 11} ${R + 7} ${y + 19}`, hand: [R + 7, y + 19] as [number, number] };
  switch (kind) {
    case "relaxed":
      return [relaxedL, relaxedR];
    case "wave":
      return [relaxedL, { d: `M${R} ${y}C${R + 9} ${y - 1} ${R + 13} ${y - 10} ${R + 11} ${y - 21}`, hand: [R + 11, y - 21] }];
    case "cheer":
      return [
        { d: `M${L} ${y}C${L - 9} ${y - 2} ${L - 13} ${y - 11} ${L - 11} ${y - 22}`, hand: [L - 11, y - 22] },
        { d: `M${R} ${y}C${R + 9} ${y - 2} ${R + 13} ${y - 11} ${R + 11} ${y - 22}`, hand: [R + 11, y - 22] },
      ];
    case "hips":
      return [
        { d: `M${L} ${y - 4}C${L - 13} ${y - 6} ${L - 19} ${y + 6} ${L - 9} ${y + 11}S${L} ${y + 13} ${L + 2} ${y + 12}`, hand: [L + 2, y + 12] },
        { d: `M${R} ${y - 4}C${R + 13} ${y - 6} ${R + 19} ${y + 6} ${R + 9} ${y + 11}S${R} ${y + 13} ${R - 2} ${y + 12}`, hand: [R - 2, y + 12] },
      ];
    case "hold":
      // Comes round from the sides and meets in front, like holding something to the tummy.
      return [
        { d: `M${L - 6} ${y + 2}C${L - 10} ${y + 12} ${L - 2} ${y + 20} ${L + 12} ${y + 19}`, hand: [L + 12, y + 19], front: true },
        { d: `M${R + 6} ${y + 2}C${R + 10} ${y + 12} ${R + 2} ${y + 20} ${R - 12} ${y + 19}`, hand: [R - 12, y + 19], front: true },
      ];
    case "point":
      return [relaxedL, { d: `M${R} ${y}C${R + 8} ${y} ${R + 14} ${y - 2} ${R + 21} ${y - 6}`, hand: [R + 21, y - 6] }];
    default:
      return [];
  }
}

function ArmsArt({ kind, y, hands, c, front, left, right }: { kind: Arms; y: number; hands: boolean; c: string; front: boolean; left: number; right: number }) {
  return (
    <g>
      {arms(kind, y, left, right)
        .filter((a) => !!a.front === front)
        .map((a, i) => (
          <g key={i}>
            <path d={a.d} fill="none" stroke={c} strokeWidth="5.5" strokeLinecap="round" />
            {hands && <circle cx={a.hand[0]} cy={a.hand[1]} r="4.2" fill={c} />}
          </g>
        ))}
    </g>
  );
}

type Look = { palette: Palette; simple: boolean };

/** One character: the fruit as drawn (never stretched), legs and arms in a deeper shade of its own colour. */
function Figure({ r, look, unit = 1, svgRef }: { r: Recipe; look: Look; unit?: number; svgRef?: React.Ref<SVGSVGElement> }) {
  const { body, simple, left, right } = analyse(r.name);
  const L = r.legs === "none" ? 0 : r.legLength;
  const top = 28;
  const hip = top + 54;
  const G = top + 64 + L + 3;
  const H = G + 5;
  const [lx, rx] = [25, 39];
  const bodyC = tint(body, look.palette);
  const limb = mix(bodyC, INK, 0.16);
  const foot = mix(bodyC, INK, 0.62);
  const img = useMemo(() => url(recolour(look.simple ? simple : (SVG[r.name] ?? ""), look.palette)), [r.name, look.palette, look.simple, simple]);
  const w = 104 * unit;
  const shoulder = top + 38;
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`-20 0 104 ${H}`} width={w} height={(w * H) / 104} style={{ overflow: "visible", display: "block" }} aria-label={r.name}>
      <ellipse cx="32" cy={G + 1} rx="22" ry="3.2" fill="#3C2414" opacity="0.10" />
      <LegsArt r={{ ...r, legLength: L }} lx={lx} rx={rx} hip={hip} G={G} c={limb} f={foot} />
      <g transform={`rotate(${r.tilt} 32 ${hip})`}>
        <ArmsArt kind={r.arms} y={shoulder} hands={r.hands} c={limb} front={false} left={left} right={right} />
        <image href={img} x="0" y={top} width="64" height="64" />
        <ArmsArt kind={r.arms} y={shoulder} hands={r.hands} c={limb} front left={left} right={right} />
      </g>
    </svg>
  );
}

const LEGS: [Legs, string][] = [
  ["none", "None"],
  ["sticks", "Sticks"],
  ["noodle", "Noodle"],
  ["knees", "Bowed"],
  ["tiptoe", "Thin"],
  ["bird", "Bird"],
  ["boots", "Boots"],
  ["stubs", "Stubby"],
  ["hop", "Hop"],
];
const ARMS: [Arms, string][] = [
  ["none", "None"],
  ["relaxed", "Relaxed"],
  ["wave", "Wave"],
  ["cheer", "Cheer"],
  ["hips", "Hands on hips"],
  ["hold", "Holding"],
  ["point", "Point"],
];
const FEET: [Feet, string][] = [
  ["none", "None"],
  ["round", "Round"],
  ["shoe", "Shoes"],
  ["pointy", "Pointy"],
];
const PALETTES: [Palette, string][] = [
  ["original", "As drawn"],
  ["touch", "A bit lighter"],
  ["lighter", "Lighter"],
  ["soft", "Soft"],
];

function Chips<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup">
      {options.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`tg-button tg-button--sm ${value === v ? "tg-button--primary" : "tg-button--secondary"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2">
    <div className="text-ink-dull text-xs font-semibold uppercase">{label}</div>
    {children}
  </div>
);

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

function Builder({ look, setLook }: { look: Look; setLook: (l: Look) => void }) {
  const [r, setR] = useState<Recipe>(PRESETS.tangerine);
  const set = (p: Partial<Recipe>) => setR((x) => ({ ...x, ...p }));
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const shuffle = () =>
    setR((x) => ({
      name: x.name,
      legs: pick(LEGS.slice(1))[0],
      legLength: 8 + Math.round(Math.random() * 44),
      arms: pick(ARMS)[0],
      hands: Math.random() > 0.4,
      feet: pick(FEET.slice(1))[0],
      tilt: Math.round(Math.random() * 10 - 5),
    }));
  const download = () => {
    if (!svg) return;
    const a = document.createElement("a");
    a.href = url(new XMLSerializer().serializeToString(svg));
    a.download = `tangi-${r.name}.svg`;
    a.click();
  };
  const thumbs = useMemo(() => Object.fromEntries(NAMES.map((n) => [n, url(recolour(SVG[n] ?? "", look.palette))])), [look.palette]);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
      <div className="bg-app-box rounded-card flex min-h-[460px] flex-col items-center justify-center p-6">
        <Figure r={r} look={look} unit={2.4} svgRef={setSvg} />
      </div>
      <div className="bg-app-box rounded-card flex flex-col gap-5 p-5">
        <Row label="Who">
          <div className="grid grid-cols-6 gap-1.5">
            {NAMES.map((n) => (
              <button
                key={n}
                type="button"
                title={n}
                aria-label={n}
                aria-pressed={r.name === n}
                onClick={() => setR(PRESETS[n])}
                className={`rounded-xl p-1 transition-colors ${r.name === n ? "bg-row-selected" : "hover:bg-row-hover"}`}
              >
                <img src={thumbs[n]} alt="" width={44} height={44} className="mx-auto" />
              </button>
            ))}
          </div>
        </Row>
        <Row label="Colour">
          <Chips value={look.palette} options={PALETTES} onChange={(palette) => setLook({ ...look, palette })} />
        </Row>
        <Row label="Legs">
          <Chips value={r.legs} options={LEGS} onChange={(legs) => set({ legs })} />
          {r.legs !== "none" && (
            <input type="range" min={4} max={60} value={r.legLength} onChange={(e) => set({ legLength: +e.target.value })} aria-label="Leg length" className="accent-[var(--tangi-accent)]" />
          )}
        </Row>
        <Row label="Feet">
          <Chips value={r.feet} options={FEET} onChange={(feet) => set({ feet })} />
        </Row>
        <Row label="Arms">
          <Chips value={r.arms} options={ARMS} onChange={(arms) => set({ arms })} />
          {r.arms !== "none" && (
            <label className="text-ink-dull flex items-center gap-2 text-sm">
              <Switch checked={r.hands} onChange={(e) => set({ hands: e.target.checked })} /> Round hands
            </label>
          )}
        </Row>
        <Row label="Tilt">
          <input type="range" min={-8} max={8} value={r.tilt} onChange={(e) => set({ tilt: +e.target.value })} aria-label="Tilt" className="accent-[var(--tangi-accent)]" />
        </Row>
        <label className="text-ink-dull flex items-center gap-2 text-sm">
          <Switch checked={look.simple} onChange={(e) => setLook({ ...look, simple: e.target.checked })} /> Simpler (no dots, flat shading)
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="tg-button tg-button--secondary tg-button--md" onClick={shuffle}>
            Shuffle
          </button>
          <button type="button" className="tg-button tg-button--secondary tg-button--md" onClick={() => setR(PRESETS[r.name])}>
            Reset
          </button>
          <button type="button" className="tg-button tg-button--secondary tg-button--md" onClick={download}>
            Download SVG
          </button>
          <button type="button" className="tg-button tg-button--ghost tg-button--md" onClick={() => navigator.clipboard?.writeText(JSON.stringify(r))}>
            Copy recipe
          </button>
        </div>
      </div>
    </div>
  );
}

// Back row taller, front row small and stubby, overlapping like a group photo.
const BACK = ["broccoli", "carrot", "blueberry", "avocado", "tangerine", "pomegranate", "lemon"];
const FRONT = ["strawberry", "pumpkin", "peach", "watermelon", "tomato"];

function Lineup({ look, same }: { look: Look; same: boolean }) {
  const recipe = (n: string): Recipe => (same ? { ...SAME, name: n, legLength: 24 } : PRESETS[n]);
  return (
    <div className="flex flex-col items-center" style={{ paddingTop: 12 }}>
      <div className="flex items-end">
        {BACK.map((n, i) => (
          <div key={n} style={{ marginLeft: i ? -52 : 0, zIndex: i % 2 ? 2 : 1 }}>
            <Figure r={recipe(n)} look={look} unit={1.5} />
          </div>
        ))}
      </div>
      <div className="flex items-end" style={{ marginTop: -70, zIndex: 3, gap: 0 }}>
        {FRONT.map((n) => (
          <div key={n} style={{ marginLeft: -16 }}>
            <Figure r={recipe(n)} look={look} unit={1.4} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Cast() {
  const [look, setLook] = useState<Look>({ palette: "touch", simple: false });
  const [same, setSame] = useState(false);
  return (
    <Page title="Cast" intro="Build a fruit friend: legs, feet, arms and colour. Bodies are never stretched. Not in the package yet.">
      <Section title="Builder">
        <Builder look={look} setLook={setLook} />
      </Section>

      <Section title="Together">
        <label className="text-ink-dull mb-3 flex items-center gap-2 text-sm">
          <Switch checked={same} onChange={(e) => setSame(e.target.checked)} /> Everyone the same
        </label>
        <div className="bg-app-box rounded-card overflow-hidden px-6 pt-4 pb-8">
          <Lineup look={look} same={same} />
        </div>
      </Section>
    </Page>
  );
}
