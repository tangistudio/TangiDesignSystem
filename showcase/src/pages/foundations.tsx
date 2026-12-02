import { useState } from "react";
import { tokens } from "@tangi/design/tokens";
import { Button, Panel, Table } from "@tangi/design/react";
import { Example, Page, Section, usedBy } from "../ui";
import { RightToLeft } from "./catalog";


/** Every size in the scale, with the weight it's used at and real examples. Styles are just a size and a weight. */
const SCALE: { n: string; weight: number; sample: string; where: string; caps?: boolean }[] = [
  { n: "4xl", weight: 700, sample: "Let's clone your voice.", where: "Page titles. One per screen." },
  { n: "3xl", weight: 700, sample: "Pick your theme.", where: "Titles on narrow screens." },
  { n: "2xl", weight: 700, sample: "4.5 GB", where: "Big numbers, small page titles." },
  { n: "xl", weight: 700, sample: "Recent projects", where: "Section headings." },
  { n: "lg", weight: 400, sample: "Pick a voice and type your script.", where: "Page subtitles, scripts." },
  { n: "base", weight: 400, sample: "Dialog text and picker options.", where: "Dialogs, picker options." },
  { n: "sm", weight: 500, sample: "Ready sound", where: "Labels, menu items, toasts, buttons." },
  { n: "md", weight: 500, sample: "Tabs and table rows", where: "Compact controls." },
  { n: "xs", weight: 400, sample: "A little chime when your clip is ready.", where: "Hints, captions, tags." },
  { n: "xs", weight: 600, sample: "Microphone", where: "Section labels, in capitals.", caps: true },
  { n: "tiny", weight: 600, sample: "⌘ K · EN · +2", where: "Inside key caps, the language code on a voice, the +2 on stacked avatars." },
];

/** The fonts the package ships: one card each, the font shown in itself. */
const SHIPPED: { token: string; font: string; where: string; sample: string; size: string }[] = [
  { token: "display", font: "Manrope", where: "Landing headlines", sample: "Sound like you.", size: "text-3xl" },
  { token: "landing", font: "Poppins", where: "Landing text under them", sample: "Make clips in your own voice.", size: "text-lg" },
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
  { name: "Farsi", sample: "صدای خودت را بساز", font: "sans", how: "Shabnam, built into every Tangi font for Farsi letters only. Loads only when they're on screen.", lang: "fa", dir: "rtl" },
  { name: "Arabic", sample: "اصنع صوتك", font: "sans", how: "The system font. Marked lang=\"ar\" so it doesn't take Farsi's font.", lang: "ar", dir: "rtl" },
  { name: "Everything else", sample: "你好 · こんにちは · Привет", font: "sans", how: "The system font covers it. Add a font here when one reads badly.", lang: "und" },
];

export function Type() {
  const fonts = tokens.font as Record<string, string>;
  return (
    <Page title="Type">
      <Section title="Scale" intro="Every size, at the weight it's used.">
        <div className="border-app-line divide-app-line divide-y rounded-2xl border">
          {SCALE.map((r) => (
            <div key={r.n + r.weight} className="grid grid-cols-[150px_1fr_220px] items-baseline gap-4 px-4 py-3">
              <code className="text-ink-faint whitespace-nowrap text-xs">
                text-{r.n} · {Math.round(parseFloat(tokens.text[r.n as keyof typeof tokens.text]) * 16)} / {r.weight}
              </code>
              <div
                className="min-w-0 truncate"
                style={{
                  fontSize: `var(--tangi-text-${r.n})`,
                  fontWeight: r.weight,
                  letterSpacing: r.caps ? "0.08em" : r.weight === 700 && parseFloat(tokens.text[r.n as keyof typeof tokens.text]) >= 1.5 ? "-0.02em" : undefined,
                  textTransform: r.caps ? "uppercase" : undefined,
                  color: r.caps ? "var(--tangi-ink-faint)" : r.n === "lg" || r.n === "xs" ? "var(--tangi-ink-dull)" : undefined,
                }}
              >
                {r.sample}
              </div>
              <div className="text-ink-dull text-xs">{r.where}</div>
            </div>
          ))}
        </div>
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

export function Shape() {
  const radiusUse = tokens.radiusMeta as Record<string, string>;
  return (
    <Page title="Shape">
      <Section title="Radii" intro="Each radius has a job. The components that use it are listed under it.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(tokens.radius).filter(([n]) => n !== "2xl").map(([n, v]) => (
            <div key={n} className="ds-card">
              <div className="ds-card__stage p-4">
                <div className="bg-accent/15 border-accent/40 h-16 w-full border" style={{ borderRadius: v }} />
              </div>
              <div className="ds-card__body text-sm font-medium">
                {n} <span className="text-ink-faint font-mono text-xs">· {v}</span>
              </div>
              {radiusUse[n] && <p className="text-ink-dull text-xs">{radiusUse[n]}</p>}
              <p className="text-ink-faint mt-1 text-tiny">{usedBy[`radius-${n}`]?.join(", ") || "Not used by components yet"}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Elevation" intro="Three levels. Nothing else gets a shadow.">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="bg-app-box border-app-line rounded-card border p-5 text-sm">
            Flat
            <br />
            <span className="text-ink-faint text-xs">Panels, cards, settings, tooltips. A line, no shadow.</span>
            <code className="text-ink-faint mt-2 block text-tiny">border app-line</code>
          </div>
          <div className="bg-app-box rounded-card p-5 text-sm" style={{ boxShadow: "var(--tangi-shadow-float)" }}>
            Pops up
            <br />
            <span className="text-ink-faint text-xs">Opens and closes: menus, pickers, popovers, dialogs, toasts, a card being dragged.</span>
            <code className="text-ink-faint mt-2 block text-tiny">shadow-float</code>
          </div>
          <div className="bg-app-box rounded-card p-5 text-sm" style={{ boxShadow: "var(--tangi-shadow-bar)" }}>
            Stays put
            <br />
            <span className="text-ink-faint text-xs">Stays on top while the page scrolls: the dock, the clip bar. A little more lift.</span>
            <code className="text-ink-faint mt-2 block text-tiny">shadow-bar</code>
          </div>
        </div>
      </Section>
    </Page>
  );
}

export function Motion() {
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const notes = tokens.motionMeta as Record<string, string>;
  return (
    <Page title="Motion">
      <Section title="Tokens">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(tokens.motion).filter(([n]) => n !== "ease-out").map(([n, v]) => (
            <div key={n} className="ds-card text-sm">
              <div className="font-medium">motion-{n}</div>
              <code className="text-ink-dull text-tiny">{v}</code>
              {notes[n] && <p className="text-ink-dull mt-1 text-xs">{notes[n]}</p>}
            </div>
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
