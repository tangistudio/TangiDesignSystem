import { useRef, useState } from "react";
import { Avatar, TangiPair, Switch, Segmented, type Scene } from "@tangi/design/react";
import { Code, Example, Page, Section } from "../ui";

const AVATARS = Object.entries(import.meta.glob("../../../assets/avatars/*.svg", { query: "?url", import: "default", eager: true }) as Record<string, string>)
  .map(([path, url]) => [path.split("/").pop()!.replace(".svg", ""), url] as const)
  .filter(([name]) => !/^(opening-|review-|tangi-pair)/.test(name));

const SCENES: [Scene, string][] = [
  ["idle", "Default. Breathing, blinking, eyes follow the pointer."],
  ["watch", "Loading: the small one jumps while the big one watches."],
  ["listen", "Reacting to a level (recording): the small one talks along."],
  ["cheer", "Done! Both jump for joy."],
];

function Scene({ scene, note }: { scene: Scene; note: string }) {
  const t0 = useRef(performance.now());
  return (
    <div className="border-app-line bg-app-box flex flex-col items-center gap-3 rounded-3xl border p-5 text-center">
      <div className="flex h-32 items-end">
        <TangiPair scene={scene} height={88} getLevel={() => 0.5 + 0.5 * Math.sin((performance.now() - t0.current) / 180)} />
      </div>
      <code className="text-sm font-medium">scene="{scene}"</code>
      <p className="text-ink-dull text-xs">{note}</p>
    </div>
  );
}

export function Mascot() {
  const [outline, setOutline] = useState(false);
  const [dots, setDots] = useState(true);
  const [veins, setVeins] = useState<"curved" | "straight" | "none">("curved");
  return (
    <Page
      title="The tangerines"
      intro="The Tangi pair is the face of the brand: first runs, empty states, loading and celebrations. Not decoration on every screen."
    >
      <Section title="Scenes">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SCENES.map(([s, n]) => (
            <Scene key={s} scene={s} note={n} />
          ))}
        </div>
      </Section>
      <Section title="Look" intro="The default is the “plain notes” look from the Tangi Voice opening: no outlines, curved leaf veins, peel dots.">
        <Example code={`<TangiPair height={93} outline={${outline}} veins="${veins}" dots={${dots}} />`}>
          <div className="flex flex-wrap items-center gap-10">
            <TangiPair height={120} outline={outline} veins={veins} dots={dots} />
            <div className="space-y-3 text-sm">
              <label className="flex items-center gap-2">
                <Switch checked={outline} onChange={(e) => setOutline(e.target.checked)} /> Outlines
              </label>
              <label className="flex items-center gap-2">
                <Switch checked={dots} onChange={(e) => setDots(e.target.checked)} /> Peel dots
              </label>
              <Segmented
                label="Leaf veins"
                value={veins}
                onChange={setVeins}
                options={[
                  { value: "curved", label: "Curved" },
                  { value: "straight", label: "Straight" },
                  { value: "none", label: "None" },
                ]}
              />
            </div>
          </div>
        </Example>
      </Section>
      <Section title="On their own">
        <div className="grid gap-4 sm:grid-cols-3">
          <Example title="Big" code={`<TangiPair only="big" height={80} />`}>
            <div className="flex justify-center">
              <TangiPair only="big" height={80} followPointer={false} />
            </div>
          </Example>
          <Example title="Small" code={`<TangiPair only="small" height={64} />`}>
            <div className="flex justify-center">
              <TangiPair only="small" height={64} followPointer={false} />
            </div>
          </Example>
          <Example title="As another fruit" code={`<TangiPair fruit={pearUrl} height={80} />`}>
            <div className="flex justify-center">
              <TangiPair fruit={AVATARS.find(([n]) => n === "pear")?.[1]} height={80} />
            </div>
          </Example>
        </div>
      </Section>
      <Section title="Rules">
        <ul className="text-ink-dull list-disc space-y-1 pl-5 text-[15px]">
          <li>They talk in speech bubbles, in the handwriting font: short, one idea per bubble, taking turns.</li>
          <li>Keep their colours: the mascot is illustration, it doesn't follow the theme.</li>
          <li>They're decorative to screen readers (aria-hidden) and respect reduced motion.</li>
        </ul>
        <div className="mt-3">
          <Code>{`import { TangiPair } from "@tangi/design/react";\n<TangiPair scene="watch" height={93} />`}</Code>
        </div>
      </Section>
    </Page>
  );
}

const COVER = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4bd99"/><stop offset="1" stop-color="#aa8dde"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><circle cx="22" cy="24" r="10" fill="#fff" opacity=".35"/></svg>')}`;
const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#f6eadf"/><circle cx="32" cy="26" r="11" fill="#b49886"/><rect x="14" y="40" width="36" height="24" rx="12" fill="#b49886"/></svg>')}`;

function AvatarKinds() {
  const [playing, setPlaying] = useState(true);
  const pear = AVATARS.find(([n]) => n === "pear")?.[1] ?? "";
  return (
    <Example code={`<Avatar src={cover} kind="cover" playing={isPlaying} size={48} />  // also "photo", "fruit"`}>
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
        <label className="text-ink-dull flex items-center gap-2">
          <Switch checked={playing} onChange={(e) => setPlaying(e.target.checked)} /> Playing
        </label>
      </div>
    </Example>
  );
}

export function Avatars() {
  const [q, setQ] = useState("");
  const list = AVATARS.filter(([n]) => n.includes(q.toLowerCase()));
  return (
    <Page title="Fruit & vegetable friends" intro={`${AVATARS.length} avatars drawn in the tangerine's style. Each friend has an original look plus personalities.`}>
      <AvatarKinds />
      <input className="tg-input max-w-xs" placeholder="Find a friend…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
        {list.map(([name, url]) => (
          <figure key={name} className="hover:bg-app-hover m-0 flex flex-col items-center gap-1 rounded-2xl p-2" title={name}>
            <img src={url} alt={name} width={64} height={64} />
            <figcaption className="text-ink-dull w-full truncate text-center text-[11px]">{name}</figcaption>
          </figure>
        ))}
      </div>
      <Code>{`import pear from "@tangi/design/assets/avatars/pear.svg";`}</Code>
    </Page>
  );
}
