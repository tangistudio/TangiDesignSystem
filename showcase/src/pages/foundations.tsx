import { useState, type CSSProperties, type ReactNode } from "react";
import { tokens } from "@tangi/design/tokens";
import { Button, Keys, PauseLengthField, Table, Toast } from "@tangi/design/react";
import { Example, Page, Section, TokenCard, usersOf } from "../ui";
import { UsedInDialog } from "../usedIn";
import { RightToLeft } from "./catalog";


/** Every size in the scale, with the weight it's used at and real examples. Styles are just a size and a weight. */
const SCALE: { n: string; weight: number; sample: ReactNode; where: string; caps?: boolean }[] = [
  { n: "4xl", weight: 700, sample: "Your voices.", where: "Page titles. One per screen." },
  { n: "3xl", weight: 700, sample: "Pick your theme.", where: "Titles on narrow screens." },
  { n: "2xl", weight: 700, sample: "4.5 GB", where: "Big numbers, small page titles." },
  { n: "xl", weight: 700, sample: "Recent projects", where: "Section headings." },
  { n: "lg", weight: 400, sample: "Pick a voice and type your script.", where: "Page subtitles, scripts." },
  { n: "base", weight: 400, sample: "Dialog text and picker options.", where: "Dialogs, picker options." },
  { n: "sm", weight: 500, sample: "Ready sound", where: "Labels, menu items, toasts, buttons." },
  { n: "md", weight: 500, sample: "Tabs and table rows", where: "Compact controls." },
  { n: "xs", weight: 400, sample: "A little chime when your clip is ready.", where: "Hints, captions, tags." },
  { n: "xs", weight: 600, sample: "Microphone", where: "Section labels, in capitals.", caps: true },
  {
    n: "tiny",
    weight: 600,
    // The real pieces, since a key cap is its own little box, not a ⌘ in a line of text.
    sample: (
      <span className="inline-flex items-center gap-3">
        <Keys combo="mod+k" />
        <PauseLengthField seconds={0.5} small autoFocus={false} onCommit={() => {}} onCancel={() => {}} />
        <span className="tg-project-folder__more">+2</span>
      </span>
    ),
    where: "Key caps, a wave's pause field, +2 faces.",
  },
];

/** The fonts the package ships: one card each, the font shown in itself. */
const SHIPPED: { token: string; font: string; where: string; sample: string; size: string }[] = [
  { token: "display", font: "Manrope", where: "Landing headlines", sample: "Sound like you.", size: "text-3xl" },
  { token: "landing", font: "Poppins", where: "Landing text under them", sample: "In your own voice.", size: "text-lg" },
  { token: "note", font: "Pangolin", where: "Handwriting, apps and landing", sample: "See you soon!", size: "text-2xl" },
];

/** What font-sans and font-mono become on each computer. */
const SYSTEM_FONTS = [
  { os: "Mac", sans: "SF Pro", mono: "SF Mono" },
  { os: "Windows", sans: "Segoe UI", mono: "Consolas" },
  { os: "Linux", sans: "The desktop's font (Ubuntu, Cantarell, Noto Sans)", mono: "DejaVu Sans Mono" },
];
const systemColumns = [
  { key: "os", label: "Computer", width: 140, render: (r: (typeof SYSTEM_FONTS)[number]) => r.os },
  { key: "sans", label: "Text · font-sans", wrap: true, render: (r: (typeof SYSTEM_FONTS)[number]) => r.sans },
  { key: "mono", label: "Code · font-mono", render: (r: (typeof SYSTEM_FONTS)[number]) => r.mono },
];

/** Other languages: any script the system font doesn't do justice gets its own font, only for its letters. */
const LANGUAGES: { name: string; sample: string; font: string; how: string; lang: string; dir?: "rtl" }[] = [
  { name: "Farsi", sample: "صدای خودت را بساز", font: "sans", how: "Shabnam, in every Tangi font. Loads when Farsi shows.", lang: "fa", dir: "rtl" },
  { name: "Arabic", sample: "اصنع صوتك", font: "sans", how: "The system font, marked lang=\"ar\" to skip Shabnam.", lang: "ar", dir: "rtl" },
  { name: "Everything else", sample: "你好 · こんにちは · Привет", font: "sans", how: "The system font. Add one here if a script reads badly.", lang: "und" },
];

type ScaleItem = (typeof SCALE)[number];
/** The scale is a Table like every other one: 24 px at both edges, the last column on the right edge. */
const scaleColumns = [
  {
    key: "token",
    label: "Token",
    width: 130,
    mono: true,
    render: (r: ScaleItem) => `text-${r.n}`,
  },
  {
    key: "size",
    label: "Size / weight",
    width: 110,
    align: "right" as const,
    render: (r: ScaleItem) => `${Math.round(parseFloat(tokens.text[r.n as keyof typeof tokens.text]) * 16)} / ${r.weight}`,
  },
  {
    key: "sample",
    label: "Sample",
    render: (r: ScaleItem) => (
      <span
        style={{
          fontSize: `var(--tangi-text-${r.n})`,
          fontWeight: r.weight,
          letterSpacing: r.caps ? "0.08em" : r.weight === 700 && parseFloat(tokens.text[r.n as keyof typeof tokens.text]) >= 1.5 ? "-0.02em" : undefined,
          textTransform: r.caps ? "uppercase" : undefined,
          color: r.caps ? "var(--tangi-ink-faint)" : r.n === "lg" || r.n === "xs" ? "var(--tangi-ink-dull)" : "var(--tangi-ink)",
        }}
      >
        {r.sample}
      </span>
    ),
  },
  { key: "where", label: "Used for", render: (r: ScaleItem) => r.where },
];

export function Type() {
  const fonts = tokens.font as Record<string, string>;
  // Like every token, a size opens where it's used.
  const [open, setOpen] = useState<string>();
  return (
    <Page title="Type">
      <Section title="Scale" intro="Every size, at the weight it's used.">
        <Table label="Type scale" columns={scaleColumns} rows={SCALE} rowKey={(r) => r.n + r.weight} onRowClick={(r) => setOpen(`text-${r.n}`)} />
        {open && <UsedInDialog name={open} classes={usersOf(open)} open onClose={() => setOpen(undefined)} />}
      </Section>
      <Section title="App fonts" intro="Each computer's own font.">
        <Table label="App fonts on each computer" columns={systemColumns} rows={SYSTEM_FONTS} rowKey={(r) => r.os} />
      </Section>
      <Section title="Landing and handwriting fonts" intro="Shipped with the package. They load only where they're used.">
        <div className="grid gap-3 md:grid-cols-3">
          {SHIPPED.map((f) => (
            <div key={f.token} className="ds-card">
              <div className="ds-card__stage flex h-28 items-center justify-center px-3 text-center">
                <div style={{ fontFamily: fonts[f.token], ...(f.token === "display" && { fontWeight: 500, letterSpacing: "-0.045em", lineHeight: 1.05 }) }} className={f.size}>
                  {f.sample}
                </div>
              </div>
              <div className="ds-card__body text-sm">
                <div className="font-medium">{f.font}</div>
                <div className="text-ink-dull mt-1 text-xs">{f.where}</div>
                <code className="text-ink-faint mt-1 block text-tiny">font-{f.token}</code>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Other languages" intro="Names and scripts can be in any language. Each script gets the font that reads best, only for its own letters.">
        <div className="grid gap-3 md:grid-cols-3">
          {LANGUAGES.map((l) => (
            <div key={l.name} className="ds-card">
              <div lang={l.lang} dir={l.dir} style={{ fontFamily: fonts[l.font] }} className="ds-card__stage flex h-24 items-center justify-center px-3 text-xl">
                {l.sample}
              </div>
              <div className="ds-card__body text-sm">
                <div className="font-medium">{l.name}</div>
                <div className="text-ink-dull mt-1 text-xs">{l.how}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <RightToLeft />
    </Page>
  );
}

const ELEVATION: { name: string; token?: string; use: string }[] = [
  { name: "Flat", use: "Cards: just their fill. Tooltips and controls keep their line. No shadow." },
  { name: "Pops up", token: "shadow-float", use: "Opens and closes: menus, pickers, popovers, dialogs, toasts." },
  { name: "Stays put", token: "shadow-bar", use: "Stays on top while the page scrolls: the dock, the clip bar. A little more lift." },
];

export function Shape() {
  const radiusUse = tokens.radiusMeta as Record<string, string>;
  return (
    <Page title="Shape">
      <Section title="Radii" intro="Each radius has a job. Click one to see where it's used.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(tokens.radius).filter(([n]) => !radiusUse[n]?.startsWith("Old name")).map(([n, v]) => (
            <TokenCard
              key={n}
              token={`radius-${n}`}
              name={n}
              value={v}
              use={radiusUse[n]}
              stage={<div className="bg-accent/15 border-accent/40 h-16 w-full border" style={{ borderRadius: v }} />}
            />
          ))}
        </div>
      </Section>
      <Section title="Elevation" intro="Three levels. Nothing else gets a shadow.">
        <div className="grid gap-3 sm:grid-cols-3">
          {ELEVATION.map((e) => (
            <TokenCard
              key={e.name}
              token={e.token}
              name={e.name}
              value={e.token ?? "no shadow"}
              use={e.use}
              stageClass="p-6"
              stage={<div className="bg-app-box rounded-card h-14 w-full" style={{ boxShadow: e.token ? `var(--tangi-${e.token})` : undefined }} />}
            />
          ))}
        </div>
      </Section>
    </Page>
  );
}

/** The 9-token trial (Dec 6): the merged values, set on a wrapper so everything inside moves with them. */
const SIMPLER = { "--tangi-motion-fast": "150ms", "--tangi-motion-slow": "300ms", "--tangi-motion-enter": "500ms", "--tangi-motion-tuck": "500ms" } as CSSProperties;

/** The same four moves twice, today on the left and the simpler set on the right, run together by one Replay. */
function MotionTrial() {
  const [run, setRun] = useState(0);
  const [down, setDown] = useState(false);
  const col = (title: string, style?: CSSProperties) => (
    <div style={style} className="grid gap-5">
      <div className="text-sm font-semibold">{title}</div>
      <div>
        <div className="text-ink-dull mb-2 text-xs">Hover · {style ? "150" : "100"} ms</div>
        <div className="flex gap-2">
          <Button variant="primary">Hover me</Button>
          <Button>Or me</Button>
        </div>
      </div>
      <div>
        <div className="text-ink-dull mb-2 text-xs">Coming in · {style ? "300" : "350"} ms</div>
        <div key={run} className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-app-box rounded-xl px-3 py-2 text-sm" style={{ animation: `tg-enter var(--tangi-motion-slow) var(--tangi-motion-ease) ${i * 70}ms backwards` }}>
              Item {i + 1}
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="text-ink-dull mb-2 text-xs">Popping in · {style ? "500" : "520"} ms</div>
        <div key={run} style={{ animation: "ds-pop-in var(--tangi-motion-enter) var(--tangi-motion-ease-pop)" }} className="inline-block">
          <Toast kind="success">Saved</Toast>
        </div>
      </div>
      <div>
        <div className="text-ink-dull mb-2 text-xs">Tucking away · {style ? "500" : "450"} ms</div>
        <div className="bg-app-box relative h-20 overflow-hidden rounded-xl">
          <div
            className="absolute left-1/2 size-12 rounded-full"
            style={{ top: 16, background: "var(--tangi-accent-bright)", translate: `-50% ${down ? 56 : 0}px`, transition: "translate var(--tangi-motion-tuck) var(--tangi-motion-ease-slide)" }}
          />
        </div>
      </div>
    </div>
  );
  return (
    <Example
      title="Today or simpler"
      use="Hover the buttons, then Replay: both sides run at once."
      actions={
        <Button size="sm" onClick={() => (setRun((r) => r + 1), setDown((d) => !d))}>
          Replay
        </Button>
      }
    >
      <div className="grid gap-8 md:grid-cols-2">
        {col("Today · 14 tokens")}
        {col("Simpler · 9 tokens", SIMPLER)}
      </div>
    </Example>
  );
}

export function Motion() {
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const notes = tokens.motionMeta as Record<string, string>;
  return (
    <Page title="Motion">
      <Section title="Try the simpler set" intro="14 tokens down to 9: the pairs that are 50 to 70 ms apart become one.">
        <MotionTrial />
      </Section>
      <Section title="Tokens">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(tokens.motion).filter(([n]) => n !== "ease-out").map(([n, v]) => (
            <TokenCard key={n} token={`motion-${n}`} value={v} use={notes[n]} />
          ))}
        </div>
      </Section>
      <Section title="Try it">
        <div className="grid gap-4 md:grid-cols-3">
          <Example title="Hover · fast / base" note="Colour changes in 100–150 ms.">
            <div className="flex gap-2">
              <Button variant="primary">Hover me</Button>
              <Button>Or me</Button>
            </div>
          </Example>
          <Example title="Enter · slow" note="Fade up 10 px, one after another.">
            <div key={run} className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="bg-app-box border-app-line rounded-xl border px-3 py-2 text-sm" style={{ animation: `tg-enter var(--tangi-motion-slow) var(--tangi-motion-ease) ${i * 70}ms backwards` }}>
                  Item {i + 1}
                </div>
              ))}
            </div>
            <Button size="sm" className="mt-3" onClick={() => setRun((r) => r + 1)}>
              Replay
            </Button>
          </Example>
          <Example title="Dialog · spring in" note="Scale 0.94 → 1 with a fade.">
            <Button size="sm" onClick={() => setOpen(true)}>
              Open a dialog
            </Button>
            {open && (
              <div className="tg-backdrop" onClick={() => setOpen(false)}>
                <div className="tg-dialog tg-dialog--animate" onClick={(e) => e.stopPropagation()}>
                  <h2 className="tg-section-title">Hello!</h2>
                  <p className="text-ink-dull mt-2 text-sm">Click outside to close.</p>
                </div>
              </div>
            )}
          </Example>
        </div>
      </Section>
    </Page>
  );
}
