import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, Card, Check, Copy, Picker, SettingsGroup, SettingsRow, Slider, Tooltip, toast } from "@tangi/design/react";
import { Download04Icon, Icon } from "@tangi/design/icons";
import { TangiMoves } from "./mascot";
import castJson from "./cast.json";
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
export type Arms = "none" | "relaxed" | "wave" | "cheer" | "hips" | "point" | "hold";
export type Feet = "none" | "sneakers" | "hightops" | "boots" | "hikers" | "wellies" | "maryjanes" | "loafers" | "ballet";
export type Recipe = { name: string; legs: Legs; legLength: number; arms: Arms; feet: Feet; tilt: number };

const NAMES = ["tangerine", "lemon", "blueberry", "broccoli", "carrot", "avocado", "peach", "pomegranate", "strawberry", "pumpkin", "tomato", "watermelon"];

/** Who each friend is, and the pose and shoes that go with it. Bodies are never stretched: height comes from the legs.
 *  Kept in cast.json, which the builder's Save writes (dev server only). */
const CAST = castJson as { name: string; who: string; r: Recipe }[];
// Saving rewrites cast.json; the page already holds the saved look, so don't reload it.
if (import.meta.hot) import.meta.hot.accept("./cast.json", () => {});
const PRESETS: Record<string, Recipe> = Object.fromEntries(CAST.map((c) => [c.name, c.r]));

const CREAMY = "#FFF9F5";

type Shoe = { kind: Feet; f: string; light: string; d: string; sx?: number; sy?: number };

/** One shoe on the end of a leg at (x, y), its toe pointing out (`side`). It turns `angle` degrees to follow the leg, then
 *  lifts just enough that its sole still rests on the ground; a `free` shoe (a lifted foot) just turns. `f` is the shoe's
 *  colour (a deep shade of the friend), `light` a pale one for cuffs and straps, `d` the darkest for soles and rims;
 *  `sx` and `sy` widen or lower it (stubby legs). */
function Foot({ x, y, side, angle = 0, free, kind, f, light, d, sx = 1, sy = 1 }: Shoe & { x: number; y: number; side: -1 | 1; angle?: number; free?: boolean }) {
  if (kind === "none") return null;
  const a = (angle * Math.PI) / 180;
  // The sole's heel and toe, from the leg's end, after turning: the lower one goes back on the ground.
  const low = Math.max(...[-5, 12].map((px) => side * sx * px * Math.sin(a) + (2 + 2.4 * sy) * Math.cos(a)));
  const lift = free ? 0 : low - (2 + 2.4 * sy);
  const at = `translate(${x} ${y - lift}) rotate(${angle}) translate(0 2) scale(${side * sx} ${sy})`;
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

/** How wide each kind of leg is drawn; arms match thin legs. */
const LEG_WIDTH: Record<Legs, number> = { none: 0, sticks: 8, noodle: 7, knees: 7, tiptoe: 4, stubs: 12, hop: 7 };
const deg = (dx: number, dy: number) => (Math.atan2(dx, dy) * 180) / Math.PI;
/** Shoes on curved legs lean most of the way with the leg, not all of it, so they still look planted. */
const LEAN = 0.7;

/** Legs from the hips to the shoes. Each shoe follows the end of its leg, so a curved leg's shoe leans with it. */
function LegsArt({ r, lx, rx, hip, G, c, shoe }: { r: Recipe; lx: number; rx: number; hip: number; G: number; c: string; shoe: Shoe }) {
  const L = r.legLength;
  const end = G - 3;
  // Legs stop a little above the sole, inside the shoe, so their round ends never show under it (a leaning shoe lifts a little).
  const ankle = end - 3;
  const w = LEG_WIDTH[r.legs];
  const line = (d: string) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  // How far each shoe leans, in degrees (clockwise), from the direction the leg comes into it.
  const feet = (left: number, right: number, s: Partial<Shoe> = {}) => (
    <>
      <Foot x={lx} y={end} side={-1} angle={left} {...shoe} {...s} />
      <Foot x={rx} y={end} side={1} angle={right} {...shoe} {...s} />
    </>
  );
  switch (r.legs) {
    case "none":
      return null;
    case "noodle": {
      // Both legs wiggle the same way, so both shoes point the way they're going (decided Dec 6).
      const lean = LEAN * deg(8, ankle - hip - L * 0.65);
      return (
        <g>
          {line(`M${lx} ${hip}C${lx - 8} ${hip + L * 0.35} ${lx + 8} ${hip + L * 0.65} ${lx} ${ankle}`)}
          {line(`M${rx} ${hip}C${rx - 8} ${hip + L * 0.35} ${rx + 8} ${hip + L * 0.65} ${rx} ${ankle}`)}
          <Foot x={lx} y={end} side={-1} angle={lean} {...shoe} />
          <Foot x={rx} y={end} side={-1} angle={lean} {...shoe} />
        </g>
      );
    }
    case "knees": {
      const lean = LEAN * deg(9, ankle - hip - L * 0.5);
      return (
        <g>
          {line(`M${lx} ${hip}Q${lx - 9} ${hip + L * 0.5} ${lx} ${ankle}`)}
          {line(`M${rx} ${hip}Q${rx + 9} ${hip + L * 0.5} ${rx} ${ankle}`)}
          {feet(-lean, lean)}
        </g>
      );
    }
    case "hop": {
      // Knee up, toe down (decided Dec 6): the thigh comes out sideways to a knee just clear of the body, so the bend
      // shows, and the shin hangs from it with the shoe off the ground, toe dipping.
      const [kx, ky] = [rx + 17, hip + 11];
      // Short legs get a shorter shin, so the lifted shoe still clears the ground.
      const shin = Math.max(4, Math.min(L * 0.3 + 5, ankle - ky - 6));
      // The shin is straight and slants in a little; the shoe carries on along it exactly, so a boot's shaft is the leg's line.
      const [ex, ey] = [kx - shin * 0.25, ky + shin];
      return (
        <g>
          {line(`M${lx} ${hip}V${ankle}`)}
          {line(`M${rx} ${hip}Q${rx + 7} ${ky + 1} ${kx} ${ky}L${ex} ${ey}`)}
          <Foot x={lx} y={end} side={-1} {...shoe} />
          <Foot x={ex} y={ey} side={1} angle={deg(kx - ex, ey - ky)} free {...shoe} />
        </g>
      );
    }
    default:
      return (
        <g>
          {line(`M${lx} ${hip}V${ankle}`)}
          {line(`M${rx} ${hip}V${ankle}`)}
          {/* Stubby legs get wider, lower shoes, so the leg still shows above and around them. */}
          {r.legs === "stubs" ? feet(0, 0, { sx: 1.35, sy: 0.72 }) : feet(0, 0)}
        </g>
      );
  }
}

type Grip = "open" | "mitt" | "fist" | "point";
/** `front`: the hand is drawn over the fruit, because it holds something there. `over` (x, y, width, height): the part of
 *  the arm inside this box is drawn over the fruit too, for an arm that crosses in front of it. The arm still starts
 *  behind, at the shoulder, and the box's edge falls outside the fruit, so there's no seam. */
type ArmPath = { d: string; hand: [number, number]; from: [number, number]; grip: Grip; front?: "hand"; over?: [number, number, number, number] };

/** One arm reaching for something, in the drawing's own 64 × 64 units: start, two bends, then the wrist. */
type Reach = { p: [number, number, number, number, number, number, number, number]; grip: Grip; over?: [number, number, number, number] };
/** What each friend holds and how (decided Dec 6). Arms not listed hang relaxed. Hands under a plate, bowl or mushroom
 *  support it from below; a hand on a glass, ring or basket grips it; a whole arm crosses the body only to reach
 *  something in front of it (the basket, the sunglasses, Pumpkin's hands on its cheeks by its eyes). Hands on hips rest
 *  in front too, so the whole hand shows. */
const HOLD: Record<string, { left?: Reach; right?: Reach }> = {
  lemon: { left: { p: [6, 38, -3, 40, -6, 51, 2, 53], grip: "fist" } },
  blueberry: { left: { p: [6.5, 38, -5, 44, -3, 63.5, 6, 63], grip: "mitt" } },
  peach: { left: { p: [7, 38, -4, 43, -3, 65, 7, 64.5], grip: "mitt" } },
  tomato: { left: { p: [6, 38, -4, 42, -3, 63, 8, 62], grip: "fist" } },
  watermelon: {
    left: { p: [7, 38, -3, 42, -7, 57, 1, 59], grip: "fist" },
    right: { p: [58, 45, 70, 47, 67, 36, 57, 38], grip: "fist", over: [40, 28, 21.5, 13] },
  },
  strawberry: {
    left: { p: [6.5, 38, -4, 46, 5, 59, 19, 51], grip: "fist", over: [2.5, 49, 30, 20] },
    right: { p: [57.5, 38, 68, 46, 59, 59, 45, 51], grip: "fist", over: [31.5, 49, 30, 20] },
  },
  pumpkin: {
    left: { p: [7.5, 38, -6, 50, 4, 62, 9, 50], grip: "mitt", over: [1.5, 44, 28, 22] },
    right: { p: [56.5, 38, 70, 50, 60, 62, 55, 50], grip: "mitt", over: [34.5, 44, 28, 22] },
  },
};
const reach = ({ p, grip, over }: Reach, top: number): ArmPath => ({
  d: `M${p[0]} ${top + p[1]}C${p[2]} ${top + p[3]} ${p[4]} ${top + p[5]} ${p[6]} ${top + p[7]}`,
  hand: [p[6], top + p[7]],
  from: [p[4], top + p[5]],
  grip,
  front: "hand",
  over: over && [over[0], top + over[1], over[2], over[3]],
});

// Arms are smooth tubes that start behind the body (so the join never shows), one even thickness, round ends.
// Each path ends at the wrist; `from` is the last control point, so the hand follows the arm. Arms are always behind
// the body (decided Dec 6), so nothing hangs in the air in front of it.
function arms(kind: Arms, y: number, left: number, right: number, name = "", top = 0): ArmPath[] {
  // Shoulders sit just inside the body's own edges, so arms fit narrow (carrot) and wide (pumpkin) friends alike.
  const L = left + 5;
  const R = right - 5;
  const relaxedL: ArmPath = { d: `M${L} ${y}C${L - 7} ${y + 3} ${L - 9} ${y + 11} ${L - 7} ${y + 18}`, hand: [L - 7, y + 18], from: [L - 9, y + 11], grip: "mitt" };
  const relaxedR: ArmPath = { d: `M${R} ${y}C${R + 7} ${y + 3} ${R + 9} ${y + 11} ${R + 7} ${y + 18}`, hand: [R + 7, y + 18], from: [R + 9, y + 11], grip: "mitt" };
  switch (kind) {
    case "hold": {
      const h = HOLD[name] ?? {};
      return [h.left ? reach(h.left, top) : relaxedL, h.right ? reach(h.right, top) : relaxedR];
    }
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
        { d: `M${L} ${y - 4}C${L - 13} ${y - 6} ${L - 19} ${y + 6} ${L - 9} ${y + 11}S${L - 3} ${y + 13} ${L - 1} ${y + 12}`, hand: [L - 1, y + 12], from: [L - 3, y + 13], grip: "mitt", front: "hand" },
        { d: `M${R} ${y - 4}C${R + 13} ${y - 6} ${R + 19} ${y + 6} ${R + 9} ${y + 11}S${R + 3} ${y + 13} ${R + 1} ${y + 12}`, hand: [R + 1, y + 12], from: [R + 3, y + 13], grip: "mitt", front: "hand" },
      ];
    case "point":
      return [relaxedL, { d: `M${R} ${y}C${R + 8} ${y} ${R + 13} ${y - 2} ${R + 19} ${y - 5}`, hand: [R + 19, y - 5], from: [R + 13, y - 2], grip: "point" }];
    default:
      return [];
  }
}

/** A hand in the Voice icon's style: soft fingers you can count, a thumb, and thin creases in a deeper shade instead of
 *  an outline. An open hand shows its palm (a touch lighter, with a palm line); the others show the back of the hand
 *  (the arm's colour, with knuckle lines), so front and back read clearly. Drawn with the wrist at (0, 0) and the fingers along +y, the thumb on +x; turned to follow the arm, with
 *  the thumb towards the body (or up, when the arm is level). */
function Hand({ a, c, palm, crease, mid, size }: { a: ArmPath; c: string; palm: string; crease: string; mid: number; size: number }) {
  const [hx, hy] = a.hand;
  const phi = (Math.atan2(hy - a.from[1], hx - a.from[0]) * 180) / Math.PI - 90;
  const [tx, ty] = [Math.cos((phi * Math.PI) / 180), Math.sin((phi * Math.PI) / 180)];
  const flip = Math.abs(tx) < 0.35 ? ty > 0 : tx * (mid - hx) < 0;
  const tone = a.grip === "open" ? palm : c;
  const f = (x1: number, y1: number, x2: number, y2: number, w = 1.8) => <line key={`${x1}${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone} strokeWidth={w} strokeLinecap="round" />;
  const line = (d: string) => <path key={d} d={d} fill="none" stroke={crease} strokeWidth="0.5" strokeLinecap="round" />;
  const shapes: Record<Grip, ReactNode> = {
    open: (
      <>
        <ellipse cx="0" cy="3.2" rx="3.2" ry="3.1" fill={tone} />
        {f(-2.1, 4.8, -3.5, 8.1, 1.7)}
        {f(-0.75, 5.2, -1.1, 9, 1.75)}
        {f(0.8, 5.2, 1.05, 8.9, 1.75)}
        {f(2.1, 4.8, 3.1, 7.9, 1.65)}
        {f(2.6, 2.6, 5.2, 2.9, 1.85)}
        {line("M-1.7 5 Q0 5.7 1.8 5")}
        {line("M1.9 1.6 Q0.4 2.8 0.6 4.4")}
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
  return <g transform={`translate(${hx} ${hy}) rotate(${phi}) scale(${flip ? -size : size} ${size})`}>{shapes[a.grip]}</g>;
}

/** Arms in two layers: `back` (behind the fruit) and `front` (the hands and arms that hold something on it). */
function ArmsArt({ kind, name, top, layer, y, c, palm, crease, left, right, w }: { kind: Arms; name: string; top: number; layer: "back" | "front"; y: number; c: string; palm: string; crease: string; left: number; right: number; w: number }) {
  const front = layer === "front";
  const id = `arm${useId().replace(/[^\w-]/g, "")}`;
  const tube = (a: ArmPath, clip?: string) => <path d={a.d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" clipPath={clip} />;
  return (
    <g>
      {arms(kind, y, left, right, name, top).map((a, i) => (
        <g key={i}>
          {!front && tube(a)}
          {front && a.over && (
            <>
              <clipPath id={`${id}${i}`}>
                <rect x={a.over[0]} y={a.over[1]} width={a.over[2]} height={a.over[3]} />
              </clipPath>
              {tube(a, `url(#${id}${i})`)}
            </>
          )}
          {!!a.front === front && <Hand a={a} c={c} palm={palm} crease={crease} mid={(left + right) / 2} size={(0.95 * (w + 1)) / 6.5} />}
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
  const armProps = { kind: r.arms, name: r.name, top, y: shoulder, c: limb, palm: mix(limb, CREAM, 0.22), crease, left, right, w: r.legs === "tiptoe" ? LEG_WIDTH.tiptoe : 5.5 };
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`-20 0 104 ${H}`} width={w} height={(w * H) / 104} style={{ overflow: "visible", display: "block" }} aria-label={NAME[r.name]}>
      <ellipse cx="32" cy={G + 1} rx="22" ry="3.2" fill="#3C2414" opacity="0.10" />
      <LegsArt r={{ ...r, legLength: L }} lx={lx} rx={rx} hip={hip} G={G} c={limb} shoe={{ kind: r.feet, f: foot, light, d: dark }} />
      <g transform={`rotate(${r.tilt} 32 ${hip})`}>
        <ArmsArt layer="back" {...armProps} />
        <image href={img} x="0" y={top} width="64" height="64" />
        <ArmsArt layer="front" {...armProps} />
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
  ["point", "Point"],
  ["hold", "Holding its thing"],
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

/** Change a friend, then Save writes the new look into cast.json, so the cards and the group photo use it too. Refresh
 *  the page to drop changes you haven't saved. */
function Builder({ r, setR, saved, onSaved }: { r: Recipe; setR: (f: (r: Recipe) => Recipe) => void; saved: Record<string, Recipe>; onSaved: (r: Recipe) => void }) {
  const set = (p: Partial<Recipe>) => setR((x) => ({ ...x, ...p }));
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  const [copied, setCopied] = useState(false);
  const changed = JSON.stringify(r) !== JSON.stringify(saved[r.name]);
  const save = async () => {
    const res = await fetch("/__cast-save", { method: "POST", body: JSON.stringify({ name: r.name, r }) }).catch(() => null);
    if (!res?.ok) return toast("Couldn't save. Saving works while the showcase runs with pnpm dev.", { kind: "error" });
    onSaved(r);
    toast(`Saved. ${NAME[r.name]}'s card and the group photo show it now.`, { kind: "success" });
  };
  const download = () => {
    if (!svg) return;
    const a = document.createElement("a");
    a.href = url(new XMLSerializer().serializeToString(svg));
    a.download = `tangi-${r.name}.svg`;
    a.click();
  };
  const copy = () => void navigator.clipboard?.writeText(JSON.stringify(r)).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)));
  const heads = useMemo(() => Object.fromEntries(NAMES.map((n) => [n, url(SVG[n] ?? "")])), []);
  const opts = <T extends string>(list: [T, string][]) => list.map(([value, label]) => ({ value, label }));
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="flex min-h-[460px] flex-col items-center justify-center">
        <Figure r={r} unit={2.4} svgRef={setSvg} />
      </Card>
      <div className="flex flex-col gap-4">
        <SettingsGroup>
          <SettingsRow label="Who" stacked>
            <div className="grid grid-cols-6 gap-1">
              {NAMES.map((n) => (
                <Tooltip key={n} label={NAME[n]}>
                  <button
                    type="button"
                    aria-label={NAME[n]}
                    aria-pressed={r.name === n}
                    onClick={() => setR(() => saved[n])}
                    className={`grid w-full place-items-center rounded-xl p-1 transition-colors ${r.name === n ? "bg-app-selected" : "hover:bg-app-hover"}`}
                  >
                    <img src={heads[n]} alt="" width={40} height={40} />
                  </button>
                </Tooltip>
              ))}
            </div>
          </SettingsRow>
          <SettingsRow label="Legs">
            <Picker label="Legs" value={r.legs} options={opts(LEGS)} onChange={(legs) => set({ legs })} align="end" />
          </SettingsRow>
          {r.legs !== "none" && (
            <SettingsRow label="Leg length">
              <Slider min={4} max={60} value={r.legLength} onChange={(e) => set({ legLength: +e.target.value })} aria-label="Leg length" style={{ width: 128 }} />
            </SettingsRow>
          )}
          <SettingsRow label="Shoes">
            <Picker label="Shoes" value={r.feet} options={opts(FEET)} onChange={(feet) => set({ feet })} align="end" />
          </SettingsRow>
          <SettingsRow label="Arms">
            <Picker label="Arms" value={r.arms} options={opts(ARMS.filter(([a]) => a !== "hold" || HOLD[r.name]))} onChange={(arms) => set({ arms })} align="end" />
          </SettingsRow>
          <SettingsRow label="Tilt">
            <Slider min={-8} max={8} value={r.tilt} onChange={(e) => set({ tilt: +e.target.value })} aria-label="Tilt" style={{ width: 128 }} />
          </SettingsRow>
        </SettingsGroup>
        <div className="mt-auto flex items-center justify-end gap-2">
          <Tooltip label={copied ? "Copied" : "Copy recipe"}>
            <Button size="icon-lg" aria-label="Copy recipe" onClick={copy}>
              {copied ? <Check /> : <Copy />}
            </Button>
          </Tooltip>
          <Tooltip label="Download SVG">
            <Button size="icon-lg" aria-label="Download SVG" onClick={download}>
              <Icon icon={Download04Icon} />
            </Button>
          </Tooltip>
          <Button variant="primary" onClick={save} disabled={!changed}>
            {changed ? "Save" : "Saved"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** The tallest friend's height at `unit`. The drawing keeps room above the body for raised arms, so the stage takes a
 *  little off it: the tallest friend (Brock, Carrie) gets the same room above as below (decided Dec 6). */
const tallest = (saved: Record<string, Recipe>, unit: number) => Math.max(...CAST.map((c) => (100 + saved[c.name].legLength) * unit));

/** Each friend as who they are: their pose and shoes. Click one to change it in the builder. */
function Characters({ saved, onPick }: { saved: Record<string, Recipe>; onPick: (r: Recipe) => void }) {
  const unit = 1.1;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {CAST.map((c) => (
        <button key={c.name} type="button" onClick={() => onPick(saved[c.name])} className="ds-card ds-card--open text-left">
          <div className="ds-card__stage flex items-end justify-center py-3" style={{ height: tallest(saved, unit) - 5 }}>
            {/* The drawing's empty room for raised arms, trimmed so it doesn't push the friend down. */}
            <div style={{ marginTop: -29 }}>
              <Figure r={saved[c.name]} unit={unit} />
            </div>
          </div>
          <div className="ds-card__body text-sm font-medium">{NAME[c.name]}</div>
        </button>
      ))}
    </div>
  );
}

// A group photo: the taller six stand at the back, the shorter six in front of them, each in a gap between two.
const BACK = ["pomegranate", "avocado", "tangerine", "broccoli", "blueberry", "carrot"];
const FRONT = ["strawberry", "lemon", "pumpkin", "peach", "watermelon", "tomato"];

function Lineup({ saved }: { saved: Record<string, Recipe> }) {
  const unit = 1.25;
  const step = 104 * unit - 34;
  const back = Math.max(...BACK.map((n) => (100 + saved[n].legLength) * unit));
  const front = Math.max(...FRONT.map((n) => (100 + saved[n].legLength) * unit));
  return (
    <div className="flex flex-col items-center">
      <div className="flex items-end" style={{ height: back }}>
        {BACK.map((n, i) => (
          <div key={n} style={{ marginLeft: i ? -34 : 0 }}>
            <Figure r={saved[n]} unit={unit} />
          </div>
        ))}
      </div>
      <div className="flex items-end" style={{ height: front, marginTop: 44 - front, marginLeft: step }}>
        {FRONT.map((n, i) => (
          <div key={n} style={{ marginLeft: i ? -34 : 0 }}>
            <Figure r={saved[n]} unit={unit} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Cast() {
  const [saved, setSaved] = useState(PRESETS);
  const [r, setR] = useState<Recipe>(PRESETS.tangerine);
  const builder = useRef<HTMLDivElement>(null);
  const pick = (x: Recipe) => (setR(() => x), builder.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  return (
    <Page title="Tangi & Friends">
      <Section title="Characters" intro="Click one to change it below.">
        <Characters saved={saved} onPick={pick} />
      </Section>

      <TangiMoves />

      <div ref={builder}>
        <Section title="Builder">
          <Builder r={r} setR={(f) => setR(f)} saved={saved} onSaved={(x) => setSaved((m) => ({ ...m, [x.name]: x }))} />
        </Section>
      </div>

      <Section title="Together">
        <div className="bg-app-box rounded-card overflow-hidden px-6 pt-6 pb-8">
          <Lineup saved={saved} />
        </div>
      </Section>
    </Page>
  );
}
