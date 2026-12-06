import type { CSSProperties } from "react";
import { TIP_DOODLES } from "./tipDoodles.js";
import type { WalkthroughTip } from "./pieces.js";

export type TipDoodleName = keyof typeof TIP_DOODLES;

const mask = (src: string): CSSProperties => ({ mask: `url(${src}) center / contain no-repeat`, WebkitMask: `url(${src}) center / contain no-repeat` });

/**
 * A "Before you start" doodle: ink lines with one element in the theme's accent (like the empty-state doodles).
 * The two parts are separate images that never overlap, so the colour has no dark rim. Set --tg-art-accent to recolour it.
 */
export function TipDoodle({ name, size = 76, className, style }: { name: TipDoodleName; size?: number; className?: string; style?: CSSProperties }) {
  const { ink, accent } = TIP_DOODLES[name];
  return (
    <span aria-hidden className={className} style={{ position: "relative", display: "block", width: size, height: size, flexShrink: 0, ...style }}>
      <span style={{ position: "absolute", inset: 0, backgroundColor: "var(--tangi-ink)", ...mask(ink) }} />
      <span style={{ position: "absolute", inset: 0, backgroundColor: "var(--tg-art-accent, var(--tangi-accent))", ...mask(accent) }} />
    </span>
  );
}

/** Tangi Voice's tips before a first recording, in Sepideh's order (Nov 21). Pass to <Walkthrough tips={RECORD_TIPS} />. */
export const RECORD_TIPS: WalkthroughTip[] = [
  { art: <TipDoodle name="script" />, lines: ["Read it once first", "or bring your own words."] },
  { art: <TipDoodle name="quiet-door-stop" />, lines: ["Find a quiet room.", "Doors shut, fans off."] },
  { art: <TipDoodle name="friend" />, lines: ["Talk like you're", "telling a friend."] },
  { art: <TipDoodle name="soft" />, lines: ["No need to be loud.", "Your normal voice is best."] },
  { art: <TipDoodle name="time-30" />, lines: ["About 30 seconds", "is plenty."] },
  { art: <TipDoodle name="keep-going" />, lines: ["Stumble?", "Just keep going."] },
];
