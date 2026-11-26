import { useRef, useState } from "react";
import { Avatar, TangiPair, Switch, WarningCircle, type Scene } from "@tangi/design/react";
import { Example, Page, Section } from "../ui";

const AVATARS = Object.entries(import.meta.glob("../../../assets/avatars/*.svg", { query: "?url", import: "default", eager: true }) as Record<string, string>)
  .map(([path, url]) => [path.split("/").pop()!.replace(".svg", ""), url] as const)
  .filter(([name]) => !/^(opening-|review-|tangi-pair)/.test(name));

/** Only the moves the apps use (Nov 22): idle everywhere, record in Voice's first recording, cheer on the first splash.
 *  "watch" still exists in TangiPair; no app uses it. */
const SCENES: [Scene, string][] = [
  ["idle", "Resting. Eyes follow the pointer."],
  ["record", "While recording."],
  ["cheer", "Done!"],
];

function Scene({ scene, note }: { scene: Scene; note: string }) {
  const t0 = useRef(performance.now());
  return (
    <div className="ds-card text-center">
      <div className="ds-card__stage flex h-36 items-center justify-center">
        <TangiPair scene={scene} mic={scene === "record"} height={88} getLevel={() => 0.5 + 0.5 * Math.sin((performance.now() - t0.current) / 180)} />
      </div>
      <div className="ds-card__body text-sm font-medium">{scene[0].toUpperCase() + scene.slice(1)}</div>
      <p className="text-ink-dull text-xs">{note}</p>
    </div>
  );
}

/** The fruit friends in use (Figma "Tangi Studio Landing Page", Nov 22), in her order. */
const FRIENDS = Object.entries(import.meta.glob("../../../assets/friends/*.svg", { query: "?url", import: "default", eager: true }) as Record<string, string>)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, url]) => [path.split("/").pop()!.replace(/^\d+-|\.svg$/g, ""), url] as const);

export function Mascot() {
  return (
    <Page title="Tangis">
      <Section title="The pair">
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ["Together", <TangiPair key="t" height={88} followPointer={false} />],
              ["Big", <TangiPair key="b" only="big" height={88} followPointer={false} />],
              ["Small", <TangiPair key="s" only="small" height={88} followPointer={false} />],
            ] as const
          ).map(([title, pair]) => (
            <div key={title} className="ds-card text-center">
              <div className="ds-card__stage flex h-36 items-center justify-center">{pair}</div>
              <div className="ds-card__body text-sm font-medium">{title}</div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Moves">
        <div className="grid gap-4 sm:grid-cols-3">
          {SCENES.map(([s, n]) => (
            <Scene key={s} scene={s} note={n} />
          ))}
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
