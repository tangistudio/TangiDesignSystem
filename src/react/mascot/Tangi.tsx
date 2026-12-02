import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { TANGI_SVG } from "./tangiArt.js";
import { VoiceBars, type VoiceLink } from "./VoiceBars.js";

/** One frame of Tangi's moves. Offsets are in drawing units where Tangi is about 400 tall. */
export type Pose = {
  x?: number;
  y?: number;
  /** Squash and stretch, anchored at Tangi's feet. */
  sx?: number;
  sy?: number;
  rot?: number;
  /** Where the eyes look, -1 to 1. */
  lookX?: number;
  lookY?: number;
  /** 0 open, 1 closed. */
  blink?: number;
  /** The leaf's turn, in degrees. */
  leaf?: number;
  /** Brows up, 0 to 1. */
  brow?: number;
  mouth?: number;
  smile?: number;
};
/** @deprecated Tangi comes at any size now: pass `height`. This was the old fixed size and is still the default. */
export const TANGI_SIZE = 120;
/** Moves a drawing of Tangi. Poses are applied directly, so animation loops don't re-render React. */
export type Rig = { apply: (p: Pose) => void; el: SVGSVGElement | null };

/** Tangi's drawing on its own (square, `height` wide, for VoiceBars' little one), moved through the ref. */
export const TangiRig = forwardRef<Rig, { height: number }>(function TangiRig({ height }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement | null>(null);
  const parts = useRef<{ leaf?: SVGGElement; brows?: SVGGElement; eyes: SVGGElement[]; pupils: SVGGElement[] }>({ eyes: [], pupils: [] });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.innerHTML = TANGI_SVG;
    svg.current = el.querySelector("svg");
    const q = (c: string) => [...el.querySelectorAll<SVGGElement>(`.${c}`)];
    parts.current = { leaf: q("leaf")[0], brows: q("brows")[0], eyes: q("eye"), pupils: q("pupil") };
    svg.current?.setAttribute("width", String(height));
    svg.current?.setAttribute("height", String(height));
  }, [height]);
  useImperativeHandle(ref, () => ({
    get el() {
      return svg.current;
    },
    apply(p: Pose) {
      const { leaf, brows, eyes, pupils } = parts.current;
      const u = height / 400;
      if (svg.current) {
        svg.current.style.transformOrigin = "50% 100%";
        svg.current.style.transform = `translate(${(p.x ?? 0) * u}px, ${(p.y ?? 0) * u}px) rotate(${p.rot ?? 0}deg) scale(${p.sx ?? 1}, ${p.sy ?? 1})`;
      }
      // The stem meets the body at (32.4, 11.6).
      leaf?.setAttribute("transform", `rotate(${p.leaf ?? 0} 32.4 11.6)`);
      brows?.setAttribute("transform", `translate(0 ${-(p.brow ?? 0) * 2.2})`);
      const lx = (p.lookX ?? 0) * 1.3;
      const ly = (p.lookY ?? 0) * 1.1;
      for (const pu of pupils) pu.setAttribute("transform", `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`);
      const k = 1 - (p.blink ?? 0) * 0.92;
      // Each eye closes toward its own middle.
      eyes.forEach((e, i) => {
        const cy = i === 0 ? 33.73 : 35.32;
        e.setAttribute("transform", `translate(0 ${cy}) scale(1 ${k.toFixed(3)}) translate(0 ${-cy})`);
      });
    },
  }));
  return <div ref={box} aria-hidden style={{ width: height, height, lineHeight: 0 }} />;
});

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (u: number) => u * u * (3 - 2 * u);
const bell = (u: number) => Math.sin(clamp(u) * Math.PI);
const damp = (from: number, to: number, s: number, dt: number) => from + (to - from) * (1 - Math.exp(-dt / s));
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function blinker() {
  const b = { next: 1.4, t0: -9 };
  return (t: number) => {
    if (t > b.next) {
      b.t0 = t;
      b.next = t + 2.5 + Math.random() * 3.5;
    }
    const d = t - b.t0;
    return d < 0.16 ? Math.sin((d / 0.16) * Math.PI) : 0;
  };
}

type Moment = { name: "leaf" | "brow" | "tilt" | "glance" | "nod"; start: number; dur: number; sign: number; gx: number; gy: number };
const MOMENTS: [Moment["name"], number][] = [
  ["leaf", 1.6],
  ["brow", 1.2],
  ["tilt", 2.2],
  ["glance", 2.4],
  ["nod", 1.1],
];

/**
 * Tangi, the mascot: one tangerine. At rest it breathes, blinks and looks straight at you; now and then one small move
 * (a leaf flick, a brow, a tilt, a glance, a nod), never a hop. Its eyes follow the pointer (`followPointer={false}` to
 * stop that). `away` hides it while it's down in the voice bars (see TangiHop); coming back it drops in softly. It's
 * hidden from screen readers and keeps still with reduced motion.
 */
export function Tangi({ height = TANGI_SIZE, away = false, followPointer = true, className }: { height?: number; away?: boolean; followPointer?: boolean; className?: string }) {
  const rig = useRef<Rig>(null);
  const root = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, at: -99 });

  useEffect(() => {
    if (!followPointer) return;
    const on = (e: PointerEvent) => (pointer.current = { x: e.clientX, y: e.clientY, at: performance.now() / 1000 });
    window.addEventListener("pointermove", on);
    return () => window.removeEventListener("pointermove", on);
  }, [followPointer]);

  useEffect(() => {
    if (reduced()) {
      rig.current?.apply({ lookX: 0, lookY: 0.08, smile: 0.45 });
      return;
    }
    const blink = blinker();
    const f = { lx: 0, ly: 0.08, rot: 0, leaf: 0, brow: 0, y: 0 };
    let moment: Moment | null = null;
    let rest = 3 + Math.random() * 3;
    let last: Moment["name"] | null = null;
    let prev = performance.now() / 1000;
    let raf = 0;
    const loop = (ms: number) => {
      const t = ms / 1000;
      const dt = Math.min(0.05, Math.max(0.001, t - prev));
      prev = t;
      if (moment && t > moment.start + moment.dur) {
        moment = null;
        rest = t + 5 + Math.random() * 4;
      }
      if (!moment && t > rest) {
        const pool = MOMENTS.filter(([n]) => n !== last);
        const [name, dur] = pool[Math.floor(Math.random() * pool.length)];
        last = name;
        moment = { name, start: t, dur, sign: Math.random() < 0.5 ? -1 : 1, gx: (Math.random() * 2 - 1) * 0.8, gy: Math.random() * 0.6 - 0.35 };
      }
      const u = moment ? (t - moment.start) / moment.dur : 0;
      const is = (n: Moment["name"]) => moment?.name === n;
      // Straight at you, unless glancing away for a moment or the pointer is moving nearby.
      let lx = 0;
      let ly = 0.08;
      if (is("glance") && bell(u) > 0.2) {
        lx = moment!.gx;
        ly = moment!.gy;
      }
      const p = pointer.current;
      if (t - p.at < 2.5 && root.current) {
        const r = root.current.getBoundingClientRect();
        const dx = p.x - (r.left + r.width / 2);
        const dy = p.y - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        lx = dx / d;
        ly = dy / d;
      }
      f.lx = damp(f.lx, lx, 0.1, dt);
      f.ly = damp(f.ly, ly, 0.1, dt);
      f.rot = damp(f.rot, is("tilt") ? bell(u) * 4 * moment!.sign : 0, 0.12, dt);
      f.brow = damp(f.brow, is("brow") ? bell(u) * 0.8 : 0, 0.09, dt);
      f.leaf = is("leaf") ? moment!.sign * 10 * Math.exp(-3 * u) * Math.sin(u * 22) : damp(f.leaf, 0, 0.04, dt);
      f.y = is("nod") ? Math.abs(Math.sin(u * Math.PI * 2)) * 6 * (1 - u * 0.5) * bell(Math.min(1, u * 1.15)) : damp(f.y, 0, 0.1, dt);
      const breath = Math.sin(t * 1.2) * 0.7;
      rig.current?.apply({ y: breath + f.y, sy: 1 + breath * 0.004, rot: f.rot, lookX: f.lx, lookY: f.ly, blink: blink(t), leaf: f.leaf, brow: f.brow, mouth: 0, smile: 0.45 });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Back from the bars: it drops in from a little above.
  const [back, setBack] = useState(false);
  const wasAway = useRef(away);
  useEffect(() => {
    if (wasAway.current && !away) setBack(true);
    wasAway.current = away;
  }, [away]);

  return (
    <div
      ref={root}
      aria-hidden
      className={[back ? "tg-tangi--back" : "", className ?? ""].join(" ").trim() || undefined}
      onAnimationEnd={() => setBack(false)}
      style={{ position: "relative", width: height, height, visibility: away ? "hidden" : "visible" }}
    >
      <TangiRig ref={rig} height={height} />
    </div>
  );
}

const T_CROUCH = 0.16;
const T_AIR = 0.8;
/** How high it hops before it drops (px), and how much of the jump the hop up takes. */
const HOP = 28;
const HOP_PART = 0.28;
/** Over this part of the fall Tangi melts into the bars' little one. */
const MELT_FROM = 0.45;
const MELT_TO = 0.78;
/** VoiceBars' little Tangi: 20 px wide, about 19 px round, in the middle of its 80 px row. */
const BAR_W = 20;
const ROUND = 19;
const ROW_MID = 40;
/** How far up the drawing its body's middle sits (from the bottom), and how wide its body is, as shares of its size. */
const BODY_MID = 0.43;
const BODY_W = 0.9;
const SILENT = () => ({ level: 0, spectrum: (n: number) => new Array(n).fill(0) });
const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

/** Tangi jumping from `from` (where it sat) down into the voice bars drawn in `to`, when recording starts. It crouches,
 *  rises a little and drops, and on the way down melts into the bars' own little Tangi, landing exactly where that one
 *  sits. `onLanded` fires at touchdown so the bars can come in. Hide the Tangi at `from` meanwhile (`away`). Pass the same
 *  `height` as that Tangi. */
export function TangiHop({ from, to, height = TANGI_SIZE, onLanded }: { from: RefObject<HTMLElement | null>; to: RefObject<HTMLElement | null>; height?: number; onLanded: () => void }) {
  const fly = useRef<HTMLDivElement>(null);
  const mini = useRef<HTMLDivElement>(null);
  const rig = useRef<Rig>(null);
  const miniLink = useRef<VoiceLink>({ x: 0, y: 0, level: 0, ready: false });
  const width = height;
  const landed = useRef(onLanded);
  landed.current = onLanded;
  const [done, setDone] = useState(false);

  useEffect(() => {
    const o = from.current?.getBoundingClientRect();
    if (!o || !to.current || reduced()) {
      landed.current();
      setDone(true);
      return;
    }
    const cx0 = o.left + o.width / 2;
    const bottom0 = o.top + o.height;
    const end = ROUND / (width * BODY_W);
    const t0 = performance.now();
    let told = false;
    let raf = 0;
    const loop = (ms: number) => {
      const t = (ms - t0) / 1000;
      const el = fly.current;
      const mn = mini.current;
      const b = to.current?.getBoundingClientRect();
      if (!el || !mn || !b) return;
      // The page re-centres as recording starts, so the bars move: aim at where they are now.
      const cx1 = b.left + b.width / 2;
      const cy1 = b.top + ROW_MID;
      let cx = cx0;
      let s = 1;
      let sx = 1;
      let sy = 1;
      let melt = 0;
      let cy = bottom0 - BODY_MID * height;
      if (t < T_CROUCH) {
        const c = Math.sin((t / T_CROUCH) * Math.PI * 0.5);
        sy = 1 - 0.16 * c;
        sx = 1 + 0.09 * c;
        cy = bottom0 - BODY_MID * height * sy;
      } else if (t < T_CROUCH + T_AIR) {
        const u = (t - T_CROUCH) / T_AIR;
        cx = cx0 + (cx1 - cx0) * easeInOut(u);
        // A little hop up (slowing at the top), then a drop that speeds up like a real fall.
        const start = bottom0 - BODY_MID * height;
        const top = start - HOP;
        if (u < HOP_PART) {
          const a = u / HOP_PART;
          cy = start - HOP * (1 - (1 - a) * (1 - a));
        } else {
          const a = (u - HOP_PART) / (1 - HOP_PART);
          cy = top + (cy1 - top) * a * a;
        }
        s = 1 + (end - 1) * easeInOut(u);
        const st = Math.max(0, 1 - u / HOP_PART);
        sy = 1 + 0.1 * st;
        sx = 1 - 0.05 * st;
        melt = ease(clamp((u - MELT_FROM) / (MELT_TO - MELT_FROM)));
      } else {
        cx = cx1;
        cy = cy1;
        s = end;
        melt = 1;
        if (!told) {
          told = true;
          landed.current();
        }
        const k = clamp((t - T_CROUCH - T_AIR) / 0.09);
        mn.style.opacity = String(1 - k);
        if (k >= 1) return setDone(true);
      }
      const bh = BODY_MID * height * s * sy;
      el.style.transform = `translate(${cx - width / 2}px, ${cy + bh - height}px) scale(${s * sx}, ${s * sy})`;
      el.style.opacity = String(1 - melt);
      const k = Math.max(1, (width * BODY_W * s) / ROUND);
      mn.style.transform = `translate(${cx - BAR_W / 2}px, ${cy - ROW_MID}px) scale(${k * sx}, ${k * sy})`;
      if (t < T_CROUCH + T_AIR) mn.style.opacity = String(melt);
      rig.current?.apply({ lookX: 0, lookY: t < T_CROUCH ? 0.7 : 0.4, blink: 0, mouth: 0, smile: t < T_CROUCH ? 0.6 : 1, leaf: t > T_CROUCH ? Math.sin(t * 16) * 7 : 0, brow: 0.5 });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (done || typeof document === "undefined") return null;
  return createPortal(
    <>
      <div ref={fly} aria-hidden style={{ position: "fixed", left: 0, top: 0, width, height, zIndex: 60, pointerEvents: "none", transformOrigin: "50% 100%" }}>
        <TangiRig ref={rig} height={height} />
      </div>
      <div ref={mini} aria-hidden style={{ position: "fixed", left: 0, top: 0, width: BAR_W, height: ROW_MID * 2, zIndex: 61, pointerEvents: "none", transformOrigin: `${BAR_W / 2}px ${ROW_MID}px`, opacity: 0 }}>
        <VoiceBars getFrame={SILENT} originRef={to} link={miniLink} settled bars={1} />
      </div>
    </>,
    document.body,
  );
}
