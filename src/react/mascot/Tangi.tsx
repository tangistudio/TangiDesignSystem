import { forwardRef, useId, useImperativeHandle, useRef } from "react";
import { BIG, BIG_MIC, FACE, SMALL, type Art } from "./art.js";
import { curvedVeins, noDots, noLeafOutline, noOutline, noVeins, type Veins } from "./look.js";
export type { Veins };

export type Pose = {
  /** Offsets in the character's own drawing units (the big tangerine is ~400 tall). */
  x?: number;
  y?: number;
  /** Squash and stretch, anchored at the bottom of the tangerine. */
  sx?: number;
  sy?: number;
  /** Tilt in degrees. */
  rot?: number;
  /** Where the pupils look, -1..1. */
  lookX?: number;
  lookY?: number;
  /** 0 = eyes open, 1 = closed. */
  blink?: number;
  /** 0 = original smile, 1 = mouth wide open. */
  mouth?: number;
  /** 0..1: a wider, happier version of the resting smile. */
  smile?: number;
  /** Leaf sway in degrees. */
  leaf?: number;
  /** Eyebrow lift, 0..1. */
  brow?: number;
  /** Held prop (the microphone): tilt in degrees and lift in drawing units. */
  prop?: number;
  propX?: number;
  propY?: number;
  /** 0..1: how far the arms and the prop have come out from behind the body (art with a prop only). */
  arms?: number;
};

export type Rig = { apply: (p: Pose) => void; el: SVGSVGElement | null };
export type Kind = "big" | "small" | "mic" | "face";

export const ART: Record<Kind, Art> = { big: BIG, small: SMALL, mic: BIG_MIC, face: FACE };

/** The mic drawing's tangerine is the big one scaled and shifted (matched on the body outline), with its face turned
 *  toward the mic and its own leaves. For a custom look, the big tangerine is drawn exactly as it is without the mic
 *  (same size, same face) and only the arms and the mic are brought over from the mic drawing, fitted onto it. */
const TO_MIC = { a: 0.9146, d: 0.9149, e: 2.0, f: 37.81 };
const toBig = ([x, y]: [number, number]): [number, number] => [(x - TO_MIC.e) / TO_MIC.a, (y - TO_MIC.f) / TO_MIC.d];
const FROM_MIC = `matrix(${1 / TO_MIC.a} 0 0 ${1 / TO_MIC.d} ${-TO_MIC.e / TO_MIC.a} ${-TO_MIC.f / TO_MIC.d})`;
const inBig = (svg?: string) => svg && `<g transform="${FROM_MIC}">${svg}</g>`;
const MIC_ON_BIG: Art = {
  ...BIG,
  back: inBig(BIG_MIC.back),
  front: inBig(BIG_MIC.front),
  prop: inBig(BIG_MIC.prop),
  propC: BIG_MIC.propC && toBig(BIG_MIC.propC),
};
/** Whether the mic tangerine is drawn from the plain big one (any look other than the original drawing). */
export const micOnBig = (look: { outline?: boolean; leafOutline?: boolean; veins?: Veins; dots?: boolean }) => {
  const { outline = true, leafOutline = outline, veins = "straight", dots = true } = look;
  return !outline || !leafOutline || veins !== "straight" || !dots;
};

/** `outline: false` drops the darker lines drawn around the body and the whites of the eyes; `leafOutline` (same as
 *  `outline` unless set) does the same for the leaves (the veins stay); `veins` is the line down the middle of each leaf: as drawn
 *  ("straight"), gently bowed ("curved") or gone ("none");
 *  `dots: false` takes the little dots off the peel. */
type Props = { kind: Kind; height: number; className?: string; outline?: boolean; leafOutline?: boolean; veins?: Veins; dots?: boolean };

/** One tangerine. Poses are applied imperatively through the ref so animation loops don't re-render React. */
export const Tangi = forwardRef<Rig, Props>(function Tangi({ kind, height, className, outline = true, leafOutline = outline, veins = "straight", dots = true }, ref) {
  const art = kind === "mic" && micOnBig({ outline, leafOutline, veins, dots }) ? MIC_ON_BIG : ART[kind];
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fix = (s: string) => s.replaceAll("__P__", `${prefix}_`);

  const svg = useRef<SVGSVGElement>(null);
  const body = useRef<SVGGElement>(null);
  const leaves = useRef<SVGGElement>(null);
  const prop = useRef<SVGGElement>(null);
  const back = useRef<SVGGElement>(null);
  const front = useRef<SVGGElement>(null);
  const brows = useRef<SVGGElement>(null);
  const mouth = useRef<SVGGElement>(null);
  const talk = useRef<SVGGElement>(null);
  const talkShape = useRef<SVGEllipseElement>(null);
  const tongue = useRef<SVGEllipseElement>(null);
  const clipShape = useRef<SVGEllipseElement>(null);
  const eyeA = useRef<SVGGElement>(null);
  const eyeB = useRef<SVGGElement>(null);
  const pupilA = useRef<SVGGElement>(null);
  const pupilB = useRef<SVGGElement>(null);

  const [mx, my] = art.mouthC;
  const [cxA, cyA] = art.eyeA.c;
  const [cxB, cyB] = art.eyeB.c;
  const [sbx, sby] = art.stemBase;
  const rx = kind === "big" || kind === "mic" ? 32 : 20;
  const last = useRef("");
  const wasOpen = useRef(false);

  useImperativeHandle(ref, () => ({
    el: svg.current,
    apply: (p: Pose) => {
      const { x = 0, y = 0, sx = 1, sy = 1, rot = 0, lookX = 0, lookY = 0, blink = 0, mouth: m = 0, smile = 0, leaf = 0, brow = 0, prop: pr = 0, propX = 0, propY = 0, arms = 1 } = p;
      body.current?.setAttribute("transform", `translate(${x} ${y}) translate(${art.cx} ${art.bottom}) rotate(${rot}) scale(${sx} ${sy}) translate(${-art.cx} ${-art.bottom})`);
      leaves.current?.setAttribute("transform", `rotate(${leaf} ${sbx} ${sby})`);
      if (art.propC) {
        // ease-out with a tiny overshoot so the mic pops out from behind, and the arms show up quickly
        const e = arms <= 0 ? 0 : arms >= 1 ? 1 : 1 + 2.2 * Math.pow(arms - 1, 3) + 1.2 * Math.pow(arms - 1, 2);
        const vis = Math.min(1, arms * 4);
        const [px, py] = art.propC;
        prop.current?.setAttribute("transform", `translate(${propX} ${propY + (1 - e) * 60}) translate(${px} ${py}) rotate(${pr}) scale(${0.7 + 0.3 * e}) translate(${-px} ${-py})`);
        prop.current?.setAttribute("opacity", String(vis));
        back.current?.setAttribute("opacity", String(vis));
        front.current?.setAttribute("opacity", String(vis));
      }
      brows.current?.setAttribute("transform", `translate(0 ${-brow * 9})`);
      const k = 1 - blink * 0.93;
      eyeA.current?.setAttribute("transform", `translate(${cxA} ${cyA}) scale(1 ${k}) translate(${-cxA} ${-cyA})`);
      eyeB.current?.setAttribute("transform", `translate(${cxB} ${cyB}) scale(1 ${k}) translate(${-cxB} ${-cyB})`);
      const pv = `translate(${lookX * 7} ${lookY * 6})`;
      pupilA.current?.setAttribute("transform", pv);
      pupilB.current?.setAttribute("transform", pv);

      mouth.current?.setAttribute("transform", `translate(${mx} ${my}) scale(${1 + 0.4 * smile} ${1 + 0.55 * smile}) translate(${-mx} ${-my})`);
      const key = m.toFixed(3);
      if (key !== last.current) {
        last.current = key;
        // The smile is only ever fully shown or fully hidden (no ghost line); the open mouth starts as a thin
        // lens as wide as the smile and rounds up into an "o" as it opens.
        const open = m > (wasOpen.current ? 0.02 : 0.04);
        wasOpen.current = open;
        mouth.current?.setAttribute("opacity", open ? "0" : "1");
        talk.current?.setAttribute("opacity", open ? "1" : "0");
        if (open) {
          const big = kind === "big" || kind === "mic";
          const ry = 3 + m * (big ? 62 : 34);
          const w = rx * (0.8 + 0.2 * (1 - Math.min(1, m * 1.6)));
          talkShape.current?.setAttribute("ry", String(ry));
          talkShape.current?.setAttribute("rx", String(w));
          talkShape.current?.setAttribute("cy", String(my + ry * 0.3));
          for (const [k, v] of [["ry", ry], ["rx", w], ["cy", my + ry * 0.3]] as const) clipShape.current?.setAttribute(k, String(v));
          // the tongue only shows for a properly open mouth, sits at the bottom of it and is clipped to it
          tongue.current?.setAttribute("rx", String(w * 0.75));
          tongue.current?.setAttribute("ry", String(ry * 0.5));
          tongue.current?.setAttribute("cy", String(my + ry * 0.3 + ry * 0.95));
          tongue.current?.setAttribute("opacity", String(Math.min(1, Math.max(0, (m - 0.3) * 6))));
        }
      }
    },
  }));

  const w = (height * art.w) / art.h;
  return (
    <svg ref={svg} viewBox={art.viewBox} width={w} height={height} className={className} style={{ overflow: "visible", display: "block" }} fill="none" aria-hidden>
      <g ref={body}>
        {art.back && <g ref={back} opacity={0} dangerouslySetInnerHTML={{ __html: fix(art.back) }} />}
        <g dangerouslySetInnerHTML={{ __html: fix((d => (dots ? d : noDots(d)))(outline ? art.body : noOutline(art.body))) }} />
        <g ref={leaves} dangerouslySetInnerHTML={{ __html: fix(
              veins === "straight"
                ? leafOutline
                  ? art.leaves
                  : noLeafOutline(art.leaves)
                : noVeins(art.leaves) + (veins === "curved" ? curvedVeins(kind.startsWith("small") ? "small" : "big") : "")) }} />
        <g dangerouslySetInnerHTML={{ __html: fix(art.stem) }} />
        <g ref={mouth} dangerouslySetInnerHTML={{ __html: fix(art.mouth) }} />
        <g ref={talk} opacity="0">
          <clipPath id={`${prefix}_mclip`}>
            <ellipse ref={clipShape} cx={mx} cy={my} rx={rx} ry="4" />
          </clipPath>
          <ellipse ref={talkShape} cx={mx} cy={my} rx={rx} ry="4" fill="#722F00" />
          <ellipse ref={tongue} cx={mx} cy={my} rx={rx * 0.55} ry="4" fill="#FF9E5B" clipPath={`url(#${prefix}_mclip)`} />
        </g>
        <g ref={brows} dangerouslySetInnerHTML={{ __html: fix(art.brows) }} />
        <g ref={eyeA}>
          <g dangerouslySetInnerHTML={{ __html: fix(outline ? art.eyeA.ball : noOutline(art.eyeA.ball)) }} />
          <g ref={pupilA} dangerouslySetInnerHTML={{ __html: fix(art.eyeA.pupil) }} />
        </g>
        <g ref={eyeB}>
          <g dangerouslySetInnerHTML={{ __html: fix(outline ? art.eyeB.ball : noOutline(art.eyeB.ball)) }} />
          <g ref={pupilB} dangerouslySetInnerHTML={{ __html: fix(art.eyeB.pupil) }} />
        </g>
        {art.front && <g ref={front} opacity={0} dangerouslySetInnerHTML={{ __html: fix(art.front) }} />}
        {art.prop && <g ref={prop} opacity={0} dangerouslySetInnerHTML={{ __html: fix(art.prop) }} />}
      </g>
    </svg>
  );
});
