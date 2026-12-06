import { useMemo, useState, type ReactNode } from "react";
import { Segmented, Switch } from "@tangi/design/react";
import { Page, Section } from "../ui";

// Exploration: the fruit friends (the package's, as redrawn Nov 30) as a cast with legs, feet, arms and different
// heights, in the spirit of Headspace's characters but our own. Nothing here ships in @tangi/design yet.
const RAW = import.meta.glob("../../../assets/friends/*.svg", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
/** The friends' files by the fruit they are. */
const FILE: Record<string, string> = { tomato: "01-chef-tom", tangerine: "02-tangi", pomegranate: "03-pom", watermelon: "04-mel", strawberry: "05-berry", blueberry: "06-blu", lemon: "07-lemmy", pumpkin: "08-pumpkin", peach: "09-peachy", broccoli: "10-brock", avocado: "11-avo", carrot: "12-carrie" };
const BY_FILE = Object.fromEntries(Object.entries(RAW).map(([p, s]) => [p.split("/").pop()!.replace(".svg", ""), s]));
const SVG = Object.fromEntries(Object.entries(FILE).map(([n, f]) => [n, BY_FILE[f] ?? ""]));
/** Their names, as in the package. */
const NAME: Record<string, string> = { tomato: "Chef Tom", tangerine: "Tangi", pomegranate: "Pom", watermelon: "Mel", strawberry: "Berry", blueberry: "Blu", lemon: "Lemmy", pumpkin: "Pumpkin", peach: "Peachy", broccoli: "Brock", avocado: "Avo", carrot: "Carrie" };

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

export type Legs = "none" | "sticks" | "noodle" | "knees" | "tiptoe" | "stubs" | "hop";
export type Arms = "none" | "relaxed" | "wave" | "cheer" | "hips" | "hold" | "point";
export type Feet = "none" | "beans" | "sneakers" | "boots" | "bird" | "toes" | "socks" | "slippers" | "flippers" | "pointy";
export type Recipe = { name: string; legs: Legs; legLength: number; arms: Arms; hands: boolean; feet: Feet; tilt: number };

const NAMES = ["tangerine", "lemon", "blueberry", "broccoli", "carrot", "avocado", "peach", "pomegranate", "strawberry", "pumpkin", "tomato", "watermelon"];

// Each friend's own look. Bodies are never stretched: height comes from the legs.
const PRESETS: Record<string, Recipe> = {
  broccoli: { name: "broccoli", legs: "knees", legLength: 50, arms: "cheer", hands: true, feet: "sneakers", tilt: -2 },
  carrot: { name: "carrot", legs: "tiptoe", legLength: 48, arms: "hips", hands: false, feet: "pointy", tilt: 3 },
  blueberry: { name: "blueberry", legs: "noodle", legLength: 34, arms: "wave", hands: true, feet: "socks", tilt: 0 },
  avocado: { name: "avocado", legs: "sticks", legLength: 42, arms: "relaxed", hands: false, feet: "sneakers", tilt: 0 },
  tangerine: { name: "tangerine", legs: "sticks", legLength: 30, arms: "wave", hands: true, feet: "boots", tilt: -3 },
  pomegranate: { name: "pomegranate", legs: "knees", legLength: 26, arms: "point", hands: true, feet: "toes", tilt: 2 },
  lemon: { name: "lemon", legs: "tiptoe", legLength: 24, arms: "none", hands: false, feet: "bird", tilt: -2 },
  strawberry: { name: "strawberry", legs: "hop", legLength: 18, arms: "wave", hands: true, feet: "slippers", tilt: 5 },
  pumpkin: { name: "pumpkin", legs: "stubs", legLength: 6, arms: "none", hands: false, feet: "beans", tilt: 0 },
  peach: { name: "peach", legs: "stubs", legLength: 12, arms: "hold", hands: true, feet: "slippers", tilt: 0 },
  watermelon: { name: "watermelon", legs: "sticks", legLength: 10, arms: "relaxed", hands: true, feet: "flippers", tilt: 2 },
  tomato: { name: "tomato", legs: "noodle", legLength: 14, arms: "hips", hands: false, feet: "sneakers", tilt: -4 },
};
const SAME: Omit<Recipe, "name" | "legLength"> = { legs: "sticks", arms: "relaxed", hands: false, feet: "sneakers", tilt: 0 };

const CREAMY = "#FFF9F5";

/** One foot, drawn with its toes pointing out (`side`) and its sole on the ground at (x, y). `f` is the foot's deep
 *  shade, `c` the leg's, `light` a paler one for cuffs, soles and stripes. */
function Foot({ x, y, side, kind, f, c, light }: { x: number; y: number; side: -1 | 1; kind: Feet; f: string; c: string; light: string }) {
  if (kind === "none") return null;
  const at = `translate(${x} ${y}) scale(${side} 1)`;
  switch (kind) {
    case "beans":
      return <ellipse transform={at} cx="2.5" cy="-0.6" rx="7" ry="4" fill={f} />;
    case "sneakers":
      return (
        <g transform={at}>
          <path d="M-5 -2.6 Q-5 -7 -0.5 -7 H3 Q6.5 -7 8.6 -4 Q12 -3.4 12 -0.6 V0 Q12 2.4 9.6 2.4 H-3 Q-5 2.4 -5 0.4 Z" fill={f} />
          <rect x="-5" y="0" width="17" height="2.4" rx="1.2" fill={CREAMY} />
          <circle cx="2.6" cy="-4.6" r="0.9" fill={CREAMY} />
          <circle cx="5.2" cy="-3.8" r="0.9" fill={CREAMY} />
        </g>
      );
    case "boots":
      return (
        <g transform={at}>
          <path d="M-5 -16 H5 V-5.5 Q11.5 -5.5 11.5 -0.5 V0.2 Q11.5 2.4 9.2 2.4 H-3 Q-5 2.4 -5 0.4 Z" fill={f} />
          <rect x="-6" y="-17.5" width="12" height="4" rx="2" fill={light} />
        </g>
      );
    case "bird":
      return (
        <g transform={at} fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -1.5 L9 0.8 M0 -1.5 L7.5 -3.6 M0 -1.5 L3.5 1.2 M0 -1.5 L-4 0.8" />
        </g>
      );
    case "toes":
      return (
        <g transform={at} fill={f}>
          <ellipse cx="1.5" cy="-1" rx="6" ry="3.6" />
          <circle cx="5.4" cy="0.1" r="2.4" />
          <circle cx="8.6" cy="-0.6" r="2.1" />
          <circle cx="10.8" cy="-1.8" r="1.7" />
        </g>
      );
    case "socks":
      return (
        <g transform={at}>
          <rect x="-4.6" y="-12" width="9.2" height="10" rx="2" fill={CREAMY} />
          <rect x="-4.6" y="-10.2" width="9.2" height="1.8" fill={f} />
          <rect x="-4.6" y="-6.8" width="9.2" height="1.8" fill={f} />
          <ellipse cx="2.4" cy="-0.6" rx="7" ry="3.8" fill={CREAMY} />
        </g>
      );
    case "slippers":
      return (
        <g transform={at}>
          <path d="M-5.5 -1 Q-5.5 -6.5 1.5 -6.5 Q8 -6.5 11.5 -2 Q12.5 2.4 8.5 2.4 H-3 Q-5.5 2.4 -5.5 -1 Z" fill={light} />
          <circle cx="7" cy="-6" r="3" fill={CREAMY} />
        </g>
      );
    case "flippers":
      return (
        <g transform={at}>
          <path d="M-4 -3.4 Q2 -5 14 -5.4 Q16.5 -1.4 14 2.4 Q2 2.6 -4 2 Q-5.6 -0.8 -4 -3.4 Z" fill={f} />
          <path d="M5 -3.4 L13 -3.6 M5 0.6 L13 0.8" stroke={light} strokeWidth="1" strokeLinecap="round" />
        </g>
      );
    default:
      // Pointy: an elf's shoe with a curled tip.
      return <path transform={at} d="M-5 -1 Q-5 -6.5 1 -6.5 Q6 -6.5 8.4 -3.8 Q11 -1.6 13.6 -6.4 Q15.4 -1.6 11.4 1.2 Q8.8 2.6 4.4 2.6 H-3 Q-5 2.6 -5 -1 Z" fill={f} />;
  }
}

function LegsArt({ r, lx, rx, hip, G, c, f, light }: { r: Recipe; lx: number; rx: number; hip: number; G: number; c: string; f: string; light: string }) {
  const L = r.legLength;
  const end = G - 3;
  const line = (d: string, w: number, key?: string) => <path key={key} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const feet = (
    <>
      <Foot x={lx} y={G - 1} side={-1} kind={r.feet} f={f} c={c} light={light} />
      <Foot x={rx} y={G - 1} side={1} kind={r.feet} f={f} c={c} light={light} />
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
          <Foot x={lx} y={G - 1} side={-1} kind={r.feet} f={f} c={c} light={light} />
          <g transform={`rotate(-28 ${rx + 15} ${hip + L * 0.4})`}>
            <Foot x={rx + 15} y={hip + L * 0.4 + 2} side={1} kind={r.feet} f={f} c={c} light={light} />
          </g>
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

type Look = { simple: boolean };

/** One character: the fruit as drawn (never stretched), legs and arms in a deeper shade of its own colour. */
function Figure({ r, look, unit = 1, svgRef }: { r: Recipe; look: Look; unit?: number; svgRef?: React.Ref<SVGSVGElement> }) {
  const { body, simple, left, right } = analyse(r.name);
  const L = r.legs === "none" ? 0 : r.legLength;
  const top = 28;
  const hip = top + 54;
  const G = top + 64 + L + 3;
  const H = G + 5;
  const [lx, rx] = [25, 39];
  const limb = mix(body, INK, 0.16);
  const foot = mix(body, INK, 0.62);
  const light = mix(body, CREAM, 0.55);
  const img = useMemo(() => url(look.simple ? simple : (SVG[r.name] ?? "")), [r.name, look.simple, simple]);
  const w = 104 * unit;
  const shoulder = top + 38;
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`-20 0 104 ${H}`} width={w} height={(w * H) / 104} style={{ overflow: "visible", display: "block" }} aria-label={r.name}>
      <ellipse cx="32" cy={G + 1} rx="22" ry="3.2" fill="#3C2414" opacity="0.10" />
      <LegsArt r={{ ...r, legLength: L }} lx={lx} rx={rx} hip={hip} G={G} c={limb} f={foot} light={light} />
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
  ["beans", "Beans"],
  ["sneakers", "Sneakers"],
  ["boots", "Boots"],
  ["bird", "Bird"],
  ["toes", "Toes"],
  ["socks", "Socks"],
  ["slippers", "Slippers"],
  ["flippers", "Flippers"],
  ["pointy", "Pointy"],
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
  const thumbs = useMemo(() => Object.fromEntries(NAMES.map((n) => [n, url(SVG[n] ?? "")])), []);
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
                title={NAME[n]}
                aria-label={NAME[n]}
                aria-pressed={r.name === n}
                onClick={() => setR(PRESETS[n])}
                className={`rounded-xl p-1 transition-colors ${r.name === n ? "bg-app-selected" : "hover:bg-app-hover"}`}
              >
                <img src={thumbs[n]} alt="" width={44} height={44} className="mx-auto" />
              </button>
            ))}
          </div>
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

/** Every pair of feet on one friend, side by side, to compare. */
function FeetGallery({ look, name }: { look: Look; name: string }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {FEET.slice(1).map(([kind, label]) => (
        <div key={kind} className="bg-app-box rounded-card flex flex-col items-center gap-1 px-2 pt-3 pb-3">
          <Figure r={{ name, legs: "sticks", legLength: 14, arms: "none", hands: false, feet: kind, tilt: 0 }} look={look} unit={1.9} />
          <span className="text-ink-dull text-xs">{label}</span>
        </div>
      ))}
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
  const [look, setLook] = useState<Look>({ simple: false });
  const [same, setSame] = useState(false);
  return (
    <Page title="Cast" intro="Build a fruit friend: legs, feet and arms, in their own colours. Bodies are never stretched. Not in the package yet.">
      <Section title="Builder">
        <Builder look={look} setLook={setLook} />
      </Section>

      <Section title="Feet" intro="Every pair on Tangi, to compare.">
        <FeetGallery look={look} name="tangerine" />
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
