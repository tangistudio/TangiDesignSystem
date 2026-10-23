/// <reference types="vite/client" />
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as DS from "@tangi/design/react";
import { Button, Card, ConfirmButton, Keys, PageHeader, Panel, SpeechBubble, TangiPair, Tile, Waveform, useTheme, type Icon, type Scene } from "@tangi/design/react";
import { Laptop, Microphone, Moon, Sun, UploadSimple, ArrowLeft, ArrowRight, Stop, Sparkle, Trash, Check } from "@tangi/design/react";
import { tokens } from "@tangi/design/tokens";
import source from "../../tokens/tokens.json";

type Described = Record<string, { light?: string; dark?: string; value?: string; use?: string }>;
const colorUse = source.color as Described;
const brandUse = source.brand as Described;

const ICONS = Object.entries(DS).filter(([k, v]) => (v as { displayName?: string })?.displayName === k) as [string, Icon][];
const AVATARS = Object.entries(import.meta.glob("../../assets/avatars/*.svg", { query: "?url", import: "default", eager: true }) as Record<string, string>)
  .map(([path, url]) => [path.split("/").pop()!.replace(".svg", ""), url] as const)
  .filter(([name]) => !/^(opening-|review-|tangi-pair)/.test(name));

const COLOR_GROUPS: [string, (n: string) => boolean][] = [
  ["Brand & actions", (n) => /^(accent|on-accent|recording)/.test(n)],
  ["Text", (n) => n.startsWith("ink")],
  ["Surfaces", (n) => n.startsWith("app")],
  ["Sidebar", (n) => n.startsWith("sidebar")],
  ["Menus", (n) => n.startsWith("menu")],
  ["Status · meaning, not brand", (n) => n.startsWith("status")],
  ["Feature card, sky & speech bubbles", (n) => /^(brown|card-ink|sky|bubble)/.test(n)],
];

function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="tg-section-title mb-1">{title}</h2>
      {intro && <p className="text-ink-dull mb-5 max-w-3xl">{intro}</p>}
      {children}
    </section>
  );
}

function Swatch({ name, light, dark, use, tw = true }: { name: string; light: string; dark?: string; use?: string; tw?: boolean }) {
  return (
    <div className="border-app-line bg-app-box flex items-start gap-3 rounded-2xl border p-3">
      <span className="border-app-line size-12 shrink-0 rounded-xl border" style={{ background: `var(--tangi-${name})` }} />
      <div className="min-w-0 text-sm">
        <div className="font-medium">{name}</div>
        <div className="text-ink-dull font-mono text-xs">
          {light.toUpperCase()}
          {dark && dark !== light && <> · <span title="Dark">{dark.toUpperCase()}</span></>}
        </div>
        {tw && <code className="text-ink-faint text-xs">bg-{name} · text-{name}</code>}
        {use && <p className="text-ink-dull mt-1 text-xs leading-snug">{use}</p>}
      </div>
    </div>
  );
}

function OpeningHero() {
  const tiles: [Icon, string][] = [
    [Microphone, "Record"],
    [Laptop, "System audio"],
    [UploadSimple, "Upload"],
  ];
  const [peek, setPeek] = useState<string | null>(null);
  return (
    <div className="bg-app border-app-line flex flex-col items-center rounded-[32px] border px-6 py-16">
      <TangiPair height={93} />
      <h1 className="tg-page-title mt-6 text-center">Let's clone your voice.</h1>
      <div className="mt-8 flex flex-wrap justify-center gap-3" onMouseLeave={() => setPeek(null)}>
        {tiles.map(([I, label]) => (
          <Tile key={label} icon={I} label={label} active={peek === label} onMouseEnter={() => setPeek(label)} />
        ))}
      </div>
    </div>
  );
}

function MascotScene({ scene }: { scene: Scene }) {
  const t0 = useRef(performance.now());
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex h-36 items-end">
        <TangiPair scene={scene} height={96} getLevel={() => 0.5 + 0.5 * Math.sin((performance.now() - t0.current) / 180)} />
      </div>
      <code className="text-ink-dull text-xs">scene="{scene}"</code>
    </div>
  );
}

export function Showcase() {
  const { theme, toggle } = useTheme();
  const [copied, setCopied] = useState<string | null>(null);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1200);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = (s: string) => navigator.clipboard?.writeText(s).then(() => setCopied(s));

  const nav = ["signature", "colors", "type", "buttons", "surfaces", "little", "icons", "mascot", "avatars", "shape"];
  return (
    <div className="min-h-screen">
      <header className="bg-app/85 border-app-line sticky top-0 z-40 border-b backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
          <img src="/tangi-small.svg" alt="" className="size-8" />
          <span className="font-bold tracking-tight">Tangi design system</span>
          <span className="bg-accent/15 text-accent rounded-full px-2 py-0.5 text-xs font-semibold">v{tokens.version}</span>
          <nav className="text-ink-dull ml-auto hidden gap-1 text-sm lg:flex">
            {nav.map((id) => (
              <a key={id} href={`#${id}`} className="hover:bg-app-hover hover:text-ink rounded-lg px-2 py-1 capitalize">{id}</a>
            ))}
          </nav>
          <Button size="icon" variant="ghost" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title="Toggle theme">
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-6 py-10">
        <PageHeader
          title="Tangi design system"
          description="One palette, one icon set, one mascot, shared components. The source of truth for every Tangi project."
        />

        <Section id="signature" title="Signature screen" intro={<>The opening of Tangi Voice (“Opening plain notes”) is the reference for the look: apricot page, tangerine accent, bold tight title, soft pill tiles with tinted icon wells, and the tangerine pair. Hover the tiles.</>}>
          <OpeningHero />
        </Section>

        <Section id="colors" title="Colour" intro={<>Use the semantic names, never hex values. Tailwind: <code>bg-app</code>, <code>text-ink-dull</code>, <code>border-app-line</code>, <code>bg-accent/15</code>. CSS: <code>var(--tangi-app)</code>. Switch the theme (top right) to see Mocha; values show light · dark.</>}>
          <div className="space-y-8">
            {COLOR_GROUPS.map(([title, test]) => (
              <div key={title}>
                <h3 className="tg-label mb-3">{title}</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {Object.keys(tokens.color.light).filter(test).map((n) => (
                    <Swatch key={n} name={n} light={tokens.color.light[n as keyof typeof tokens.color.light]} dark={tokens.color.dark[n as keyof typeof tokens.color.dark]} use={colorUse[n]?.use} />
                  ))}
                </div>
              </div>
            ))}
            <div>
              <h3 className="tg-label mb-3">Brand & illustration (same in both themes)</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(tokens.brand).map(([n, val]) => <Swatch key={n} name={n} light={val} use={brandUse[n]?.use} />)}
              </div>
            </div>
          </div>
        </Section>

        <Section id="type" title="Typography" intro="Native system font only, nothing bundled. Handwriting is for mascot asides; the serif is for landing-page headlines.">
          <Panel className="space-y-6">
            <div>
              <p className="tg-page-title">Let’s clone your voice.</p>
              <p className="tg-page-subtitle mt-2">Secondary text explains the next step.</p>
              <code className="text-ink-faint text-xs">.tg-page-title · 36 px / 700 / −0.05em  ·  .tg-page-subtitle · 18 px ink-dull</code>
            </div>
            <div>
              <p className="tg-section-title">Section heading</p>
              <code className="text-ink-faint text-xs">.tg-section-title · 20 px / 700</code>
            </div>
            <div>
              <p className="text-lg">Hi, it’s me! The real me, not my clone… yet. Body and scripts are 18 px.</p>
              <p className="text-ink-faint mt-1 text-sm">Muted text is for hints, not main instructions.</p>
            </div>
            <div className="flex flex-wrap items-end gap-10">
              <div>
                <p className="tg-display">Sound like you.</p>
                <code className="text-ink-faint text-xs">.tg-display · landing only</code>
              </div>
              <div>
                <p className="tg-note text-2xl">Peel you later!</p>
                <code className="text-ink-faint text-xs">.tg-note / font-note</code>
              </div>
              <div>
                <p className="tg-hand text-2xl">Help me!</p>
                <code className="text-ink-faint text-xs">.tg-hand / font-hand</code>
              </div>
            </div>
            <p className="tg-label">Section label · .tg-label</p>
          </Panel>
        </Section>

        <Section id="buttons" title="Buttons" intro="Flat pills, never shadows. One primary per screen for the next step; secondary for the rest; recording brown only for Stop.">
          <Panel className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary"><Microphone /> Start recording</Button>
              <Button variant="secondary"><ArrowLeft /> Go back</Button>
              <Button variant="recording"><Stop /> Stop recording</Button>
              <Button variant="primary" disabled>Disabled</Button>
              <Button variant="ghost">Ghost</Button>
              <ConfirmButton onConfirm={() => {}} title="Delete"><Trash /> Delete</ConfirmButton>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md">Make it <ArrowRight /></Button>
              <Button variant="secondary" size="md">Medium</Button>
              <Button variant="secondary" size="sm">Small</Button>
              <Button variant="secondary" size="icon" aria-label="Sparkle"><Sparkle /></Button>
            </div>
            <code className="text-ink-faint block text-xs">{`<Button variant="primary|secondary|recording|ghost|danger" size="lg|md|sm|icon">  ·  class="tg-button tg-button--primary"`}</code>
          </Panel>
        </Section>

        <Section id="surfaces" title="Surfaces & inputs">
          <div className="grid gap-4 md:grid-cols-2">
            <Panel>
              <h3 className="tg-section-title mb-2">Panel</h3>
              <p className="text-ink-dull text-sm">Cards and panels: app-box, 1 px app-line border, 24 px radius, 20 px padding.</p>
              <input className="tg-input mt-4" placeholder="Name your voice…" />
              <label className="text-ink-dull mt-3 flex items-center gap-2 text-sm"><input type="checkbox" defaultChecked /> Checkboxes are tangerine</label>
            </Panel>
            <Card>
              <h3 className="tg-section-title mb-2">Feature card</h3>
              <p className="text-sm opacity-80">The big rounded “brown” card from the landing page: about panels, callouts, hero side cards.</p>
              <code className="mt-4 block text-xs opacity-70">{`<Card> · .tg-card · Tailwind: brown-card`}</code>
            </Card>
            <div className="tg-dialog">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="tg-section-title">Dialog</h3>
                <Button size="icon" variant="ghost" aria-label="Close"><DS.X /></Button>
              </div>
              <p className="text-ink-dull text-sm">.tg-dialog on a .tg-backdrop. Spring in: scale 0.94 → 1.</p>
            </div>
            <nav className="bg-sidebar border-sidebar-line rounded-3xl border p-3">
              <p className="tg-label px-3 pb-2">Navigation</p>
              <a className="tg-nav-item" aria-current="page">Speak</a>
              <a className="tg-nav-item">Voices</a>
              <a className="tg-nav-item">History</a>
            </nav>
          </div>
        </Section>

        <Section id="little" title="Little things">
          <Panel className="flex flex-wrap items-center gap-10">
            <div className="flex flex-col items-center gap-2">
              <SpeechBubble>Hi! Read the script{"\n"}out loud, like a chat.</SpeechBubble>
              <TangiPair height={60} only="small" followPointer={false} />
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between gap-6">Generate <Keys combo="mod+enter" /></div>
              <div className="flex items-center justify-between gap-6">Close <Keys combo="escape" /></div>
              <div className="flex items-center justify-between gap-6">Shortcuts <Keys combo="shift+/" /></div>
            </div>
            <div className="w-72"><Waveform playing /></div>
            <span className="text-status-success flex items-center gap-1 text-sm"><Check /> Saved</span>
          </Panel>
        </Section>

        <Section id="icons" title="Icons · Hugeicons Stroke Rounded" intro={<>Import icons from <code>@tangi/design/react</code> only. 16 px default, stroke 1.8; 20 px inside tiles. Mic, play, pause, stop, sparkle and laptop fill on hover. Click to copy the name.</>}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
            {ICONS.map(([name, I]) => (
              <button key={name} onClick={() => copy(name)} className="hover:bg-app-hover text-ink flex cursor-pointer flex-col items-center gap-2 rounded-2xl p-3 text-xs">
                <I size={20} />
                <span className="text-ink-dull truncate">{copied === name ? "Copied!" : name}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section id="mascot" title="The tangerines" intro={<>The Tangi pair is the brand’s face: empty states, onboarding, loading. Default look is the “plain notes” one: no outlines, curved leaf veins, peel dots. <code>{`<TangiPair scene="idle" height={93} />`}</code></>}>
          <Panel className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {(["idle", "watch", "listen", "cheer"] as Scene[]).map((s) => <MascotScene key={s} scene={s} />)}
          </Panel>
        </Section>

        <Section id="avatars" title="Fruit & vegetable friends" intro={<>Avatars drawn in the tangerine’s style, 64 × 64. Files ship in <code>@tangi/design/assets/avatars/</code>.</>}>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-10">
            {AVATARS.map(([name, url]) => (
              <figure key={name} className="hover:bg-app-hover m-0 flex flex-col items-center gap-1 rounded-2xl p-2" title={name}>
                <img src={url} alt={name} width={56} height={56} />
                <figcaption className="text-ink-faint w-full truncate text-center text-[10px]">{name}</figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section id="shape" title="Shape & motion">
          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="flex flex-wrap items-end gap-4">
              {Object.entries(tokens.radius).filter(([n]) => n !== "pill").map(([n, val]) => (
                <div key={n} className="flex flex-col items-center gap-2">
                  <div className="bg-accent/15 border-accent/40 size-16 border" style={{ borderRadius: val }} />
                  <code className="text-ink-dull text-xs">{n} · {val}</code>
                </div>
              ))}
            </Panel>
            <Panel>
              <ul className="space-y-2 text-sm">
                {Object.entries(tokens.motion).map(([n, val]) => (
                  <li key={n} className="flex justify-between gap-4">
                    <code>--tangi-motion-{n}</code>
                    <span className="text-ink-dull font-mono text-xs">{val}</span>
                  </li>
                ))}
              </ul>
              <p className="text-ink-dull mt-3 text-xs">Respect prefers-reduced-motion: swap movement for a fade or nothing.</p>
            </Panel>
          </div>
        </Section>

        <footer className="text-ink-faint border-app-line border-t pt-6 text-sm">
          Edit <code>tokens/tokens.json</code>, run <code>pnpm build</code>, and this page updates. Guidelines: <code>GUIDELINES.md</code>.
        </footer>
      </main>
    </div>
  );
}
