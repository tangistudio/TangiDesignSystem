import { useEffect, useRef, useState } from "react";
import { Tangi, TangiHop, VoiceBars, type VoiceLink } from "@tangi/design/react";
import { Section } from "../ui";


/** Recording, on a loop: Tangi hops into the voice bars, which move with a pretend voice, then comes back. */
function Record() {
  const [on, setOn] = useState(false);
  const [inBars, setInBars] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const link = useRef<VoiceLink>({ x: 0, y: 0, level: 0, ready: false });
  const t0 = useRef(performance.now());
  const frame = () => {
    const t = (performance.now() - t0.current) / 1000;
    const level = 0.45 + 0.35 * Math.sin(t * 5.3) * Math.sin(t * 1.7);
    return { level, spectrum: (n: number) => Array.from({ length: n }, (_, i) => Math.max(0, level * (0.6 + 0.4 * Math.sin(t * 7 + i * 1.3)))) };
  };
  // A loop, not a control: rest, hop into the bars, talk a while, come back.
  useEffect(() => {
    const id = setTimeout(() => (inBars ? (setOn(false), setInBars(false)) : !on && setOn(true)), inBars ? 3500 : 2500);
    return () => clearTimeout(id);
  }, [on, inBars]);
  return (
    <div className="ds-card text-center">
      <div className="ds-card__stage relative flex h-56 items-center justify-center">
        <div ref={top}>
          <Tangi height={SIZE} away={on} />
        </div>
        <div ref={bars} className="absolute inset-x-0 top-1/2 h-16 -translate-y-1/2">
          {inBars && (
            <div className="tg-bars-in">
              <VoiceBars getFrame={frame} originRef={top} link={link} settled />
            </div>
          )}
        </div>
        {on && !inBars && <TangiHop from={top} to={bars} height={SIZE} onLanded={() => setInBars(true)} />}
      </div>
      <div className="ds-card__body text-sm font-medium">Recording</div>
      <p className="text-ink-dull text-xs">Hops into the voice bars, back when it stops.</p>
    </div>
  );
}

/** The size Tangi is shown at on this page. Tangi has no set size; each place picks its own. */
const SIZE = 84;

/** Tangi's two moves, shown on Tangi & Friends. */
export function TangiMoves({ title = "Tangi's moves" }: { title?: string }) {
  return (
    <Section title={title}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="ds-card text-center">
            <div className="ds-card__stage flex h-56 items-center justify-center">
              <Tangi height={SIZE} />
            </div>
            <div className="ds-card__body text-sm font-medium">Resting</div>
            <p className="text-ink-dull text-xs">Breathes, blinks and follows the pointer.</p>
          </div>
          <Record />
        </div>
    </Section>
  );
}

