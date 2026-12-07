import { useMemo, useRef, useState, type ReactNode } from "react";
import { Switch } from "@tangi/design/react";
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

const url = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Measured once in the browser: the body colour (the largest, most saturated shape) and its left and right edges.
const analysed = new Map<string, { body: string; left: number; right: number }>();
function analyse(name: string) {
  const hit = analysed.get(name);
  if (hit) return hit;
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-9999px;top:0;width:64px;height:64px;visibility:hidden";
  host.innerHTML = SVG[name] ?? "";
  document.body.append(host);
  let body = { area: 0, color: "#FF9A1F", left: 6, right: 58 };
  const shapes: [string, number][] = [];
  host.querySelectorAll("path,circle,ellipse,rect").forEach((el) => {
    if (el.closest("mask,clipPath,defs")) return;
    const fill = (el.getAttribute("fill") ?? "").toUpperCase();
    if (!fill.startsWith("#") || KEEP.has(fill)) return;
    const b = (el as SVGGraphicsElement).getBBox();
    const area = b.width * b.height;
    if (area > body.area) body = { area, color: fill, left: b.x, right: b.x + b.width };
    shapes.push([fill, area]);
  });
  const sat = (h: string) => {
    const c = hex(h);
    return (Math.max(...c) - Math.min(...c)) / 255;
  };
  for (const [fill, area] of shapes) if (area > body.area * 0.55 && sat(fill) > sat(body.color)) body = { ...body, color: fill };
  host.remove();
  const out = { body: body.color, left: body.left, right: body.right };
  analysed.set(name, out);
  return out;
}

export type Legs = "none" | "sticks" | "noodle" | "knees" | "tiptoe" | "stubs" | "hop";
export type Arms = "none" | "relaxed" | "wave" | "cheer" | "hips" | "hold" | "point";
export type Feet = "none" | "sneakers" | "hightops" | "boots" | "hikers" | "wellies" | "maryjanes" | "loafers" | "ballet";
export type Recipe = { name: string; legs: Legs; legLength: number; arms: Arms; feet: Feet; tilt: number };

const NAMES = ["tangerine", "lemon", "blueberry", "broccoli", "carrot", "avocado", "peach", "pomegranate", "strawberry", "pumpkin", "tomato", "watermelon"];

/** Who each friend is, and the pose and shoes that go with it. Bodies are never stretched: height comes from the legs. */
const CAST: { name: string; who: string; r: Recipe }[] = [
  { name: "tangerine", who: "The host. Says hello first.", r: { name: "tangerine", legs: "sticks", legLength: 30, arms: "wave", feet: "boots", tilt: -3 } },
  { name: "tomato", who: "Cooks for everyone, talks with his hands.", r: { name: "tomato", legs: "noodle", legLength: 14, arms: "hips", feet: "loafers", tilt: -4 } },
  { name: "pomegranate", who: "Full of ideas, points at the next one.", r: { name: "pomegranate", legs: "knees", legLength: 26, arms: "point", feet: "hikers", tilt: 2 } },
  { name: "watermelon", who: "Calm and steady, never in a hurry.", r: { name: "watermelon", legs: "sticks", legLength: 10, arms: "relaxed", feet: "wellies", tilt: 2 } },
  { name: "strawberry", who: "Bouncy. Can't keep still.", r: { name: "strawberry", legs: "hop", legLength: 18, arms: "wave", feet: "maryjanes", tilt: 5 } },
  { name: "blueberry", who: "Small and curious, asks good questions.", r: { name: "blueberry", legs: "noodle", legLength: 34, arms: "hold", feet: "hightops", tilt: 0 } },
  { name: "lemon", who: "A little shy, warms up slowly.", r: { name: "lemon", legs: "tiptoe", legLength: 24, arms: "hold", feet: "ballet", tilt: -2 } },
  { name: "pumpkin", who: "Big and gentle, gives the best hugs.", r: { name: "pumpkin", legs: "stubs", legLength: 8, arms: "cheer", feet: "wellies", tilt: 0 } },
  { name: "peach", who: "Soft-spoken and kind.", r: { name: "peach", legs: "stubs", legLength: 12, arms: "relaxed", feet: "ballet", tilt: 0 } },
  { name: "broccoli", who: "The loudest cheer in the room.", r: { name: "broccoli", legs: "knees", legLength: 50, arms: "cheer", feet: "sneakers", tilt: -2 } },
  { name: "avocado", who: "Reads out loud beautifully.", r: { name: "avocado", legs: "sticks", legLength: 42, arms: "hold", feet: "loafers", tilt: 0 } },
  { name: "carrot", who: "Quick and sure of herself.", r: { name: "carrot", legs: "tiptoe", legLength: 48, arms: "hips", feet: "hightops", tilt: 3 } },
];
const PRESETS: Record<string, Recipe> = Object.fromEntries(CAST.map((c) => [c.name, c.r]));
const SAME: Omit<Recipe, "name" | "legLength"> = { legs: "sticks", arms: "relaxed", feet: "sneakers", tilt: 0 };

const CREAMY = "#FFF9F5";

/** One shoe, drawn with its toe pointing out (`side`) and its sole on the ground at (x, y). `f` is the shoe's colour (a
 *  deep shade of the friend), `light` a pale one for cuffs and straps, `d` the darkest for soles and rims. */
function Foot({ x, y, side, kind, f, light, d }: { x: number; y: number; side: -1 | 1; kind: Feet; f: string; light: string; d: string }) {
  if (kind === "none") return null;
  const at = `translate(${x} ${y}) scale(${side} 1)`;
  const shine = (path: string, w = 0.9) => <path d={path} fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth={w} strokeLinecap="round" />;
  switch (kind) {
    case "sneakers":
      return (
        <g transform={at}>
          <path d="M-5 -2.6 Q-5 -7 -0.5 -7 H3 Q6.5 -7 8.6 -4 Q12 -3.4 12 -0.6 V0 Q12 2.4 9.6 2.4 H-3 Q-5 2.4 -5 0.4 Z" fill={f} />
          <rect x="-5" y="0" width="17" height="2.4" rx="1.2" fill={CREAMY} />
          <circle cx="2.6" cy="-4.6" r="0.9" fill={CREAMY} />
          <circle cx="5.2" cy="-3.8" r="0.9" fill={CREAMY} />
        </g>
      );
    case "hightops":
      return (
        <g transform={at}>
          <path d="M-5 -11 Q-5 -12.6 -3.4 -12.6 H3.4 Q5 -12.6 5 -11 V-5.8 Q11.6 -5.4 12 -1 V0.4 H-5 Z" fill={f} />
          <path d="M7.4 -4.9 Q11.4 -4.2 12 -0.8 H7.6 Z" fill={CREAMY} />
          <rect x="-5.6" y="-0.4" width="18.2" height="2.8" rx="1.4" fill={CREAMY} />
          <circle cx="-2.2" cy="-8.4" r="1.7" fill={CREAMY} />
          <path d="M0.4 -10.2 H3.6 M0.4 -7.8 H3.6 M1.6 -5.4 L4.8 -4.9" stroke={CREAMY} strokeWidth="0.9" strokeLinecap="round" />
        </g>
      );
    case "boots":
      return (
        <g transform={at}>
          <path d="M-5 -16 H5 V-5.5 Q11.5 -5.5 11.5 -0.5 V0.2 Q11.5 2.4 9.2 2.4 H-3 Q-5 2.4 -5 0.4 Z" fill={f} />
          <rect x="-6" y="-17.5" width="12" height="4" rx="2" fill={light} />
          <rect x="-5" y="0.9" width="16.5" height="1.5" rx="0.75" fill={d} />
          {shine("M8 -3.8 Q10.2 -3.2 10.6 -1.6")}
        </g>
      );
    case "hikers":
      return (
        <g transform={at}>
          <path d="M-5 -11.6 H5 V-6.2 Q12 -5.8 12 -1.4 V0.4 H-5 Z" fill={f} />
          <rect x="-6" y="-13.4" width="12" height="3.4" rx="1.7" fill={light} />
          <path d="M6.6 -5.4 Q11.4 -4.8 12 -1 H6.8 Z" fill={light} opacity="0.55" />
          <path d="M-0.6 -9.6 L3.4 -8.8 M-0.6 -7.2 L3.4 -6.4" stroke={CREAMY} strokeWidth="0.9" strokeLinecap="round" />
          <circle cx="-0.6" cy="-9.6" r="0.6" fill={d} />
          <circle cx="-0.6" cy="-7.2" r="0.6" fill={d} />
          <path d="M-5.8 0 H12.8 V1.6 Q12.8 3 11.4 3 H-4.4 Q-5.8 3 -5.8 1.6 Z" fill={d} />
        </g>
      );
    case "wellies":
      return (
        <g transform={at}>
          <path d="M-5.2 -17.4 H5.2 L4.8 -6 Q11.8 -5.6 11.8 -0.6 V0.2 Q11.8 2.4 9.6 2.4 H-3.2 Q-5.4 2.4 -5.2 0 Z" fill={f} />
          <rect x="-6" y="-19" width="12" height="2.8" rx="1.4" fill={d} />
          <rect x="-5.2" y="0.9" width="17" height="1.5" rx="0.75" fill={d} />
          {shine("M-2.6 -14.6 V-4.6", 1.3)}
          {shine("M7.6 -3.8 Q10 -3.2 10.6 -1.4")}
        </g>
      );
    case "maryjanes":
      return (
        <g transform={at}>
          <path d="M-5 -1.4 Q-5 -5.6 -1 -5.6 Q4 -5.8 8 -4.2 Q12 -2.8 12 0 Q12 2.4 9.6 2.4 H-3 Q-5 2.4 -5 -1.4 Z" fill={f} />
          <path d="M-4 -4.8 Q0.6 -8.4 5.4 -4.6" fill="none" stroke={f} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="4.9" cy="-4.9" r="0.95" fill={CREAMY} />
          <rect x="-5" y="1.2" width="17" height="1.2" rx="0.6" fill={d} />
          {shine("M6.8 -3.4 Q9.6 -2.8 10.8 -0.9")}
        </g>
      );
    case "loafers":
      return (
        <g transform={at}>
          <path d="M-5 -2 Q-5 -6 0 -6 H3.5 Q8.5 -6 11 -3 Q12.6 -1 12 0.8 Q11.6 2.4 9.6 2.4 H-3 Q-5 2.4 -5 -2 Z" fill={f} />
          <path d="M0.6 -5.6 Q4.2 -3 7.8 -4.6" fill="none" stroke={light} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M3.4 -4.3 H5" stroke={d} strokeWidth="0.7" strokeLinecap="round" />
          <path d="M6.4 -5.4 Q10.6 -4.4 11.2 -1.6" fill="none" stroke={light} strokeWidth="0.6" strokeDasharray="0.9 0.8" />
          <rect x="-5" y="1.1" width="17.2" height="1.3" rx="0.65" fill={d} />
        </g>
      );
    default:
      // Ballet flats: very low, with a little bow on the toe.
      return (
        <g transform={at}>
          <path d="M-5 -0.6 Q-5 -4 -1 -4 Q6 -4.2 10.4 -2.2 Q12.4 -1 12 0.8 Q11.6 2.4 9.4 2.4 H-3 Q-5 2.4 -5 -0.6 Z" fill={f} />
          <path d="M-3.6 -3.7 Q2 -1.6 6.6 -3.2" fill="none" stroke={d} strokeWidth="0.7" strokeLinecap="round" />
          <g transform="translate(8.4 -3.1)" fill={light}>
            <ellipse cx="-1.4" cy="0" rx="1.6" ry="1" transform="rotate(-22 -1.4 0)" />
            <ellipse cx="1.4" cy="0" rx="1.6" ry="1" transform="rotate(22 1.4 0)" />
            <circle r="0.7" fill={d} />
          </g>
        </g>
      );
  }
}

function LegsArt({ r, lx, rx, hip, G, c, f, light, d }: { r: Recipe; lx: number; rx: number; hip: number; G: number; c: string; f: string; light: string; d: string }) {
  const L = r.legLength;
  const end = G - 3;
  const line = (d: string, w: number, key?: string) => <path key={key} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  const feet = (
    <>
      <Foot x={lx} y={G - 1} side={-1} kind={r.feet} f={f} light={light} d={d} />
      <Foot x={rx} y={G - 1} side={1} kind={r.feet} f={f} light={light} d={d} />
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
          <Foot x={lx} y={G - 1} side={-1} kind={r.feet} f={f} light={light} d={d} />
          <g transform={`rotate(-28 ${rx + 15} ${hip + L * 0.4})`}>
            <Foot x={rx + 15} y={hip + L * 0.4 + 2} side={1} kind={r.feet} f={f} light={light} d={d} />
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

type Grip = "open" | "mitt" | "fist" | "point";
type ArmPath = { d: string; hand: [number, number]; from: [number, number]; grip: Grip; front?: boolean };

// Arms are smooth tubes that start behind the body (so the join never shows), one even thickness, round ends.
// Each path ends at the wrist; `from` is the last control point, so the hand follows the arm. `front` ones (holding
// something) are drawn over the body.
function arms(kind: Arms, y: number, left: number, right: number): ArmPath[] {
  // Shoulders sit just inside the body's own edges, so arms fit narrow (carrot) and wide (pumpkin) friends alike.
  const L = left + 5;
  const R = right - 5;
  const relaxedL: ArmPath = { d: `M${L} ${y}C${L - 7} ${y + 3} ${L - 9} ${y + 11} ${L - 7} ${y + 18}`, hand: [L - 7, y + 18], from: [L - 9, y + 11], grip: "mitt" };
  const relaxedR: ArmPath = { d: `M${R} ${y}C${R + 7} ${y + 3} ${R + 9} ${y + 11} ${R + 7} ${y + 18}`, hand: [R + 7, y + 18], from: [R + 9, y + 11], grip: "mitt" };
  switch (kind) {
    case "relaxed":
      return [relaxedL, relaxedR];
    case "wave":
      return [relaxedL, { d: `M${R} ${y}C${R + 9} ${y - 1} ${R + 13} ${y - 9} ${R + 11} ${y - 19}`, hand: [R + 11, y - 19], from: [R + 13, y - 9], grip: "open" }];
    case "cheer":
      return [
        { d: `M${L} ${y}C${L - 9} ${y - 2} ${L - 13} ${y - 10} ${L - 11} ${y - 20}`, hand: [L - 11, y - 20], from: [L - 13, y - 10], grip: "open" },
        { d: `M${R} ${y}C${R + 9} ${y - 2} ${R + 13} ${y - 10} ${R + 11} ${y - 20}`, hand: [R + 11, y - 20], from: [R + 13, y - 10], grip: "open" },
      ];
    case "hips":
      return [
        { d: `M${L} ${y - 4}C${L - 13} ${y - 6} ${L - 19} ${y + 6} ${L - 9} ${y + 11}S${L - 3} ${y + 13} ${L - 1} ${y + 12}`, hand: [L - 1, y + 12], from: [L - 3, y + 13], grip: "fist" },
        { d: `M${R} ${y - 4}C${R + 13} ${y - 6} ${R + 19} ${y + 6} ${R + 9} ${y + 11}S${R + 3} ${y + 13} ${R + 1} ${y + 12}`, hand: [R + 1, y + 12], from: [R + 3, y + 13], grip: "fist" },
      ];
    case "hold":
      // Comes round from the sides and meets in front, like holding something to the tummy (the Voice icon's mic).
      return [
        { d: `M${L - 6} ${y + 2}C${L - 10} ${y + 12} ${L - 3} ${y + 19} ${L + 9} ${y + 18}`, hand: [L + 9, y + 18], from: [L - 3, y + 19], grip: "fist", front: true },
        { d: `M${R + 6} ${y + 2}C${R + 10} ${y + 12} ${R + 3} ${y + 19} ${R - 9} ${y + 18}`, hand: [R - 9, y + 18], from: [R + 3, y + 19], grip: "fist", front: true },
      ];
    case "point":
      return [relaxedL, { d: `M${R} ${y}C${R + 8} ${y} ${R + 13} ${y - 2} ${R + 19} ${y - 5}`, hand: [R + 19, y - 5], from: [R + 13, y - 2], grip: "point" }];
    default:
      return [];
  }
}

/** A hand in the Voice icon's style: soft fingers you can count, a thumb, and thin creases in a deeper shade instead of
 *  an outline. Drawn with the wrist at (0, 0) and the fingers along +y, the thumb on +x; turned to follow the arm, with
 *  the thumb towards the body (or up, when the arm is level). */
function Hand({ a, c, crease, mid }: { a: ArmPath; c: string; crease: string; mid: number }) {
  const [hx, hy] = a.hand;
  const phi = (Math.atan2(hy - a.from[1], hx - a.from[0]) * 180) / Math.PI - 90;
  const [tx, ty] = [Math.cos((phi * Math.PI) / 180), Math.sin((phi * Math.PI) / 180)];
  const flip = Math.abs(tx) < 0.35 ? ty > 0 : tx * (mid - hx) < 0;
  const f = (x1: number, y1: number, x2: number, y2: number, w = 1.8) => <line key={`${x1}${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const line = (d: string) => <path key={d} d={d} fill="none" stroke={crease} strokeWidth="0.5" strokeLinecap="round" />;
  const shapes: Record<Grip, ReactNode> = {
    open: (
      <>
        <ellipse cx="0" cy="3.2" rx="3.2" ry="3.1" fill={c} />
        {f(-2.1, 4.8, -3.5, 8.1, 1.7)}
        {f(-0.75, 5.2, -1.1, 9, 1.75)}
        {f(0.8, 5.2, 1.05, 8.9, 1.75)}
        {f(2.1, 4.8, 3.1, 7.9, 1.65)}
        {f(2.6, 2.6, 5.2, 2.9, 1.85)}
        {line("M-1.7 5 Q0 5.7 1.8 5")}
      </>
    ),
    mitt: (
      <>
        <ellipse cx="0" cy="3" rx="3.1" ry="3.1" fill={c} />
        {f(-2.05, 4.4, -2.2, 7, 1.6)}
        {f(-0.7, 4.8, -0.75, 7.6, 1.7)}
        {f(0.7, 4.8, 0.75, 7.5, 1.7)}
        {f(2, 4.4, 2.1, 6.7, 1.55)}
        {f(2.5, 2.2, 3.9, 4.3, 1.8)}
        {line("M-1.38 5.3 V7.3")}
        {line("M0 5.5 V7.6")}
        {line("M1.38 5.3 V7.1")}
        {line("M2.1 3.1 Q2.9 3.9 3 4.6")}
      </>
    ),
    fist: (
      <>
        <ellipse cx="0" cy="2.7" rx="3.2" ry="2.8" fill={c} />
        {f(-2.2, 3.4, -2.2, 5.6, 1.7)}
        {f(-0.73, 3.6, -0.73, 6.1, 1.75)}
        {f(0.73, 3.6, 0.73, 6, 1.75)}
        {f(2.15, 3.4, 2.15, 5.4, 1.65)}
        {f(1.5, 2.5, 4.4, 1.7, 1.9)}
        {line("M-1.46 4 V6")}
        {line("M0 4.1 V6.4")}
        {line("M1.46 4 V6")}
        {line("M1.2 3.5 Q3 3.4 4.3 2.7")}
      </>
    ),
    point: (
      <>
        <ellipse cx="0" cy="2.7" rx="3.2" ry="2.8" fill={c} />
        {f(-2.2, 3.4, -2.2, 5.4, 1.7)}
        {f(-0.73, 3.6, -0.73, 5.8, 1.75)}
        {f(0.75, 3.6, 0.75, 5.9, 1.75)}
        {f(2.15, 3.2, 2.2, 9.4, 1.75)}
        {f(2.8, 1.8, 4.6, 3.6, 1.8)}
        {line("M-1.46 4 V5.8")}
        {line("M0 4.1 V6")}
        {line("M1.46 4 V6.2")}
      </>
    ),
  };
  return <g transform={`translate(${hx} ${hy}) rotate(${phi}) scale(${flip ? -0.95 : 0.95} 0.95)`}>{shapes[a.grip]}</g>;
}

function ArmsArt({ kind, y, c, crease, front, left, right }: { kind: Arms; y: number; c: string; crease: string; front: boolean; left: number; right: number }) {
  return (
    <g>
      {arms(kind, y, left, right)
        .filter((a) => !!a.front === front)
        .map((a, i) => (
          <g key={i}>
            <path d={a.d} fill="none" stroke={c} strokeWidth="5.5" strokeLinecap="round" />
            <Hand a={a} c={c} crease={crease} mid={(left + right) / 2} />
          </g>
        ))}
    </g>
  );
}

/** One character: the fruit as drawn (never stretched), legs and arms in a deeper shade of its own colour. */
function Figure({ r, unit = 1, svgRef }: { r: Recipe; unit?: number; svgRef?: React.Ref<SVGSVGElement> }) {
  const { body, left, right } = analyse(r.name);
  const L = r.legs === "none" ? 0 : r.legLength;
  const top = 28;
  const hip = top + 54;
  const G = top + 64 + L + 3;
  const H = G + 5;
  const [lx, rx] = [25, 39];
  const limb = mix(body, INK, 0.16);
  const crease = mix(body, INK, 0.5);
  const foot = mix(body, INK, 0.62);
  const dark = mix(body, INK, 0.82);
  const light = mix(body, CREAM, 0.55);
  const img = useMemo(() => url(SVG[r.name] ?? ""), [r.name]);
  const w = 104 * unit;
  const shoulder = top + 38;
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`-20 0 104 ${H}`} width={w} height={(w * H) / 104} style={{ overflow: "visible", display: "block" }} aria-label={NAME[r.name]}>
      <ellipse cx="32" cy={G + 1} rx="22" ry="3.2" fill="#3C2414" opacity="0.10" />
      <LegsArt r={{ ...r, legLength: L }} lx={lx} rx={rx} hip={hip} G={G} c={limb} f={foot} light={light} d={dark} />
      <g transform={`rotate(${r.tilt} 32 ${hip})`}>
        <ArmsArt kind={r.arms} y={shoulder} c={limb} crease={crease} front={false} left={left} right={right} />
        <image href={img} x="0" y={top} width="64" height="64" />
        <ArmsArt kind={r.arms} y={shoulder} c={limb} crease={crease} front left={left} right={right} />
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
  ["sneakers", "Sneakers"],
  ["hightops", "High-tops"],
  ["boots", "Boots"],
  ["hikers", "Hikers"],
  ["wellies", "Wellies"],
  ["maryjanes", "Mary Janes"],
  ["loafers", "Loafers"],
  ["ballet", "Ballet flats"],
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

function Builder({ r, setR }: { r: Recipe; setR: (f: (r: Recipe) => Recipe) => void }) {
  const set = (p: Partial<Recipe>) => setR((x) => ({ ...x, ...p }));
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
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
        <Figure r={r} unit={2.4} svgRef={setSvg} />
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
                onClick={() => setR(() => PRESETS[n])}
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
        <Row label="Shoes">
          <Chips value={r.feet} options={FEET} onChange={(feet) => set({ feet })} />
        </Row>
        <Row label="Arms">
          <Chips value={r.arms} options={ARMS} onChange={(arms) => set({ arms })} />
        </Row>
        <Row label="Tilt">
          <input type="range" min={-8} max={8} value={r.tilt} onChange={(e) => set({ tilt: +e.target.value })} aria-label="Tilt" className="accent-[var(--tangi-accent)]" />
        </Row>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="tg-button tg-button--secondary tg-button--md" onClick={() => setR(() => PRESETS[r.name])}>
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

/** Each friend as who they are: their pose and shoes, a line about them. Click one to change it in the builder. */
function Characters({ onPick }: { onPick: (r: Recipe) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {CAST.map((c) => (
        <button key={c.name} type="button" onClick={() => onPick(c.r)} className="ds-card ds-card--open text-left">
          <div className="ds-card__stage flex h-56 items-end justify-center pb-3">
            <Figure r={c.r} unit={1.25} />
          </div>
          <div className="ds-card__body text-sm">
            <div className="font-medium">{NAME[c.name]}</div>
            <div className="text-ink-dull mt-1 text-xs">{c.who}</div>
          </div>
        </button>
      ))}
    </div>
  );
}

/** Every pair of shoes on one friend, side by side, to compare. */
function FeetGallery({ name }: { name: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {FEET.slice(1).map(([kind, label]) => (
        <div key={kind} className="bg-app-box rounded-card flex flex-col items-center gap-1 px-2 pt-3 pb-3">
          <Figure r={{ name, legs: "sticks", legLength: 14, arms: "none", feet: kind, tilt: 0 }} unit={1.9} />
          <span className="text-ink-dull text-xs">{label}</span>
        </div>
      ))}
    </div>
  );
}

// Back row taller, front row small and stubby, overlapping like a group photo.
const BACK = ["broccoli", "carrot", "blueberry", "avocado", "tangerine", "pomegranate", "lemon"];
const FRONT = ["strawberry", "pumpkin", "peach", "watermelon", "tomato"];

function Lineup({ same }: { same: boolean }) {
  const recipe = (n: string): Recipe => (same ? { ...SAME, name: n, legLength: 24 } : PRESETS[n]);
  return (
    <div className="flex flex-col items-center" style={{ paddingTop: 12 }}>
      <div className="flex items-end">
        {BACK.map((n, i) => (
          <div key={n} style={{ marginLeft: i ? -52 : 0, zIndex: i % 2 ? 2 : 1 }}>
            <Figure r={recipe(n)} unit={1.5} />
          </div>
        ))}
      </div>
      <div className="flex items-end" style={{ marginTop: -70, zIndex: 3, gap: 0 }}>
        {FRONT.map((n) => (
          <div key={n} style={{ marginLeft: -16 }}>
            <Figure r={recipe(n)} unit={1.4} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Cast() {
  const [r, setR] = useState<Recipe>(PRESETS.tangerine);
  const [same, setSame] = useState(false);
  const builder = useRef<HTMLDivElement>(null);
  const pick = (x: Recipe) => (setR(() => x), builder.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  return (
    <Page title="Cast" intro="Twelve fruit friends, each with their own pose and shoes. Bodies are never stretched. Not in the package yet.">
      <Section title="Characters" intro="Click one to change it below.">
        <Characters onPick={pick} />
      </Section>

      <div ref={builder}>
        <Section title="Builder">
          <Builder r={r} setR={(f) => setR(f)} />
        </Section>
      </div>

      <Section title="Shoes" intro="Every pair on Tangi, to compare.">
        <FeetGallery name="tangerine" />
      </Section>

      <Section title="Together">
        <label className="text-ink-dull mb-3 flex items-center gap-2 text-sm">
          <Switch checked={same} onChange={(e) => setSame(e.target.checked)} /> Everyone the same
        </label>
        <div className="bg-app-box rounded-card overflow-hidden px-6 pt-4 pb-8">
          <Lineup same={same} />
        </div>
      </Section>
    </Page>
  );
}
