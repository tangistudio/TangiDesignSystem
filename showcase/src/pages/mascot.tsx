import { useEffect, useRef, useState } from "react";
import { Avatar, FRIENDS, Play, Segmented, Stop, voiceCover, Tangi, TangiHop, VoiceBars, type VoiceLink } from "@tangi/design/react";
import { Example, Page, Section } from "../ui";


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
      <p className="text-ink-dull text-xs">Tangi hops into the voice bars and comes back when it stops.</p>
    </div>
  );
}

/** The size Tangi is shown at on this page. Tangi has no set size; each place picks its own. */
const SIZE = 84;

export function Mascot() {
  return (
    <Page title="Tangi">
      <Section title="Moves">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="ds-card text-center">
            <div className="ds-card__stage flex h-56 items-center justify-center">
              <Tangi height={SIZE} />
            </div>
            <div className="ds-card__body text-sm font-medium">Resting</div>
            <p className="text-ink-dull text-xs">Breathes, blinks, a small move now and then. Eyes follow the pointer.</p>
          </div>
          <Record />
        </div>
      </Section>
    </Page>
  );
}

const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#f6eadf"/><circle cx="32" cy="26" r="11" fill="#b49886"/><rect x="14" y="40" width="36" height="24" rx="12" fill="#b49886"/></svg>')}`;

/** The Avatar component's kinds, shown on Content → Lists. */
type PlayLook = "now" | "badge" | "ring";
const PLAY_LOOKS: { value: PlayLook; label: string }[] = [
  { value: "now", label: "Now" },
  { value: "badge", label: "Suggested: a play badge" },
  { value: "ring", label: "A ring" },
];

/** Trial (Dec 5): a list of clips you played, each led by its voice's picture, which plays and stops it. One look for
 *  photos, AI covers and fruit friends alike: switch between Voice's look now and the suggestions. */
export function PlayedVoices() {
  const [look, setLook] = useState<PlayLook>("badge");
  const [on, setOn] = useState<string | undefined>("b");
  useEffect(() => {
    document.documentElement.dataset.avatarPlay = look;
    return () => void delete document.documentElement.dataset.avatarPlay;
  }, [look]);
  const friend = (id: string) => FRIENDS.find((f) => f.id === id)!.url;
  const rows = [
    { id: "a", name: "Serena", kind: "cover", src: voiceCover("serena", 4), text: "Welcome back to the show.", when: "2 min ago" },
    { id: "b", name: "Tangi", kind: "fruit", src: friend("tangi"), text: "Here's a little story about two tangerines.", when: "1 hour ago" },
    { id: "c", name: "Sepi", kind: "photo", src: PHOTO, text: "Thanks for listening, see you next week.", when: "Yesterday" },
    { id: "d", name: "Berry", kind: "fruit", src: friend("berry"), text: "Let's get into it.", when: "Monday" },
  ] as const;
  return (
    <Example title="Voices you played" use="A list of clips. The voice's picture plays and stops it. Point at a picture, then try each look.">
      <div className="mb-5 w-fit">
        <Segmented<PlayLook> label="Playing look" value={look} onChange={setLook} options={PLAY_LOOKS} />
      </div>
      <div className="ds-played flex flex-col gap-1">
        {rows.map((r) => {
          const playing = on === r.id;
          return (
            <div key={r.id} className="ds-played__row" data-on={playing || undefined}>
              <button type="button" className="ds-played__pic" aria-label={playing ? `Stop ${r.name}` : `Play ${r.name}`} title={playing ? "Stop" : "Play"} onClick={() => setOn(playing ? undefined : r.id)}>
                <Avatar src={r.src} kind={r.kind} size={44} playing={playing} />
                <span className="ds-played__mark">{playing ? <Stop weight="fill" size={12} /> : <Play weight="fill" size={12} />}</span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-base">{r.text}</p>
                <p className="text-ink-faint m-0 mt-0.5 truncate text-sm">
                  <span className="text-ink-dull font-medium">{r.name}</span> · {r.when}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Example>
  );
}


