import { FRIENDS as FRIENDS_LIST } from "@tangi/design/react";
import { useRef, useState } from "react";
import { Avatar, Button, Switch, Tangi, TangiHop, VoiceBars, WarningCircle, type VoiceLink } from "@tangi/design/react";
import { Example, Page, Section } from "../ui";

const AVATARS = Object.entries(import.meta.glob("../../../assets/avatars/*.svg", { query: "?url", import: "default", eager: true }) as Record<string, string>)
  .map(([path, url]) => [path.split("/").pop()!.replace(".svg", ""), url] as const)
  .filter(([name]) => !/^(opening-|review-|tangi-pair)/.test(name));

/** The fruit friends in use (Figma "Tangi Studio Landing Page"), in her order. */
const FRIENDS = FRIENDS_LIST.map((f) => [f.id, f.url] as const);

/** Record: Tangi hops down into the voice bars, which move with a pretend voice; Stop brings it back. */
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
  const stop = () => (setOn(false), setInBars(false));
  return (
    <div className="ds-card text-center">
      <div className="ds-card__stage flex h-56 flex-col items-center justify-center gap-3">
        <div ref={top}>
          <Tangi height={88} away={on} />
        </div>
        <div ref={bars} className="h-20 w-full">
          {inBars && (
            <div className="tg-bars-in">
              <VoiceBars getFrame={frame} originRef={top} link={link} settled />
            </div>
          )}
        </div>
        {on && !inBars && <TangiHop from={top} to={bars} height={88} onLanded={() => setInBars(true)} />}
      </div>
      <div className="ds-card__body flex items-center justify-center gap-3 text-sm font-medium">
        Recording
        <Button size="sm" variant={on ? "primary" : "secondary"} onClick={() => (on ? stop() : setOn(true))}>
          {on ? "Stop" : "Record"}
        </Button>
      </div>
      <p className="text-ink-dull text-xs">Tangi hops into the voice bars and comes back when you stop.</p>
    </div>
  );
}

export function Mascot() {
  return (
    <Page title="Tangi" intro="One tangerine. It says hi and plays.">
      <Section title="Tangi">
        <div className="grid gap-4 sm:grid-cols-3">
          {([120, 72, 40] as const).map((h) => (
            <div key={h} className="ds-card text-center">
              <div className="ds-card__stage flex h-44 items-center justify-center">
                <Tangi height={h} />
              </div>
              <div className="ds-card__body text-sm font-medium">{h} px</div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Moves">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="ds-card text-center">
            <div className="ds-card__stage flex h-56 items-center justify-center">
              <Tangi height={120} />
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

const COVER = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4bd99"/><stop offset="1" stop-color="#aa8dde"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="22" cy="24" r="10" fill="#fff" opacity=".35"/></svg>')}`;
const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#f6eadf"/><circle cx="32" cy="26" r="11" fill="#b49886"/><rect x="14" y="40" width="36" height="24" rx="12" fill="#b49886"/></svg>')}`;

/** The Avatar component's kinds, shown on Content → Lists. */
export function AvatarKinds() {
  const [playing, setPlaying] = useState(true);
  const pear = AVATARS.find(([n]) => n === "pear")?.[1] ?? "";
  return (
    <Example title="Avatar" note="A voice's picture: an AI cover, a photo, a fruit friend or an orb. Playing adds the glow." code={`<Avatar kind="fruit" src={pear} size={48} playing />`}>
      <div className="flex flex-wrap items-center gap-8 text-sm">
        {(
          [
            ["cover", COVER, "AI cover"],
            ["photo", PHOTO, "Photo"],
            ["fruit", pear, "Fruit friend"],
          ] as const
        ).map(([kind, src, label]) => (
          <span key={kind} className="flex items-center gap-3">
            <Avatar src={src} kind={kind} size={48} playing={playing} />
            {label}
          </span>
        ))}
        <span className="flex items-center gap-3" data-orbs>
          {[20, 140, 220, 300].map((hue) => (
            <Avatar key={hue} kind="orb" hue={hue} size={48} playing={playing} />
          ))}
          <Avatar kind="orb" hue={60} size={48} muted badge={<WarningCircle size={18} style={{ color: "var(--tangi-status-error)" }} />} />
          Orbs (the last one muted, with a badge)
        </span>
        <label className="text-ink-dull flex items-center gap-2">
          <Switch checked={playing} onChange={(e) => setPlaying(e.target.checked)} /> Playing
        </label>
      </div>
    </Example>
  );
}


/** The fruit friends, for the Library's Flat style. */
export function Avatars() {
  return (
    <Section title="Friends">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {FRIENDS.map(([name, url]) => (
          <figure key={name} className="m-0 flex flex-col items-center gap-1 rounded-2xl p-2" title={name}>
            <img src={url} alt={name} width={72} height={72} />
            <figcaption className="text-ink-dull w-full truncate text-center text-tiny">{name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}
