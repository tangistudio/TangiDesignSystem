import { useState } from "react";
import { tokens } from "@tangi/design/tokens";
import { Button, Panel } from "@tangi/design/react";
import { Callout, Code, Example, Page, Section, usedBy } from "../ui";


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

const FONTS: { name: string; where: string; fonts: [string, string, string][] }[] = [
  { name: "App", where: "Everything in the apps. Code uses the mono.", fonts: [["sans", "Every Tangi app", "System font"], ["mono", "npx tangi-design", "System mono"]] },
  { name: "Landing pages", where: "EB Garamond for headlines, DM Sans for the text under them.", fonts: [["display", "Sound like you.", "EB Garamond"], ["landing", "Make clips in your own voice.", "DM Sans"]] },
  { name: "Handwriting", where: "Speech bubbles, captions and little notes, in the apps and on landing pages.", fonts: [["note", "See you soon!", "System handwriting"]] },
];

/** Other languages: any script the system font doesn't do justice gets its own font, only for its letters. */
const LANGUAGES: { name: string; sample: string; font: string; how: string; lang: string; dir?: "rtl" }[] = [
  { name: "Farsi", sample: "صدای خودت را بساز", font: "persian", how: "Shabnam, only for Farsi letters. Loads only when they're on screen.", lang: "fa", dir: "rtl" },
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
      <Section title="Fonts" intro="The Mac's own fonts in the apps. Landing pages add two of their own.">
        <div className="grid gap-3 md:grid-cols-3">
          {FONTS.map((f) => (
            <div key={f.name} className="ds-card">
              <div className="ds-card__stage flex h-28 flex-col items-center justify-center gap-1 px-3 text-center">
                {f.fonts.map(([n, sample]) => (
                  <div key={n} style={{ fontFamily: fonts[n] }} className={n === "display" ? "text-3xl" : n === "note" ? "text-2xl" : "text-lg"}>
                    {sample}
                  </div>
                ))}
              </div>
              <div className="ds-card__body text-sm">
                <div className="font-medium">{f.name}</div>
                <div className="text-ink-dull mt-1 text-xs">{f.where}</div>
                <code className="text-ink-faint mt-1 block text-tiny">{f.fonts.map(([n, , real]) => `font-${n} (${real})`).join(" · ")}</code>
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
    </Page>
  );
}

export function Shape() {
  const radiusUse = tokens.radiusMeta as Record<string, string>;
  return (
    <Page title="Shape" intro="Soft and round. Each radius has a job; the components that use it are listed under it.">
      <Section title="Radii">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(tokens.radius).map(([n, v]) => (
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
      <Section title="Rules">
        <ul className="text-ink-dull list-disc space-y-1 pl-5 text-sm">
          <li>Buttons are pills (36 px tall with the xl radius). Chips and counts use sm.</li>
          <li>Inputs, selects and segmented controls use md; board cards and day buttons use lg.</li>
          <li>Panels and dialogs use card (24 px); tiles, bubbles and the feature card use 2xl (28 px).</li>
          <li>Flat by default: only floating layers (dialogs, menus, a dragged card) get a shadow.</li>
          <li>Spacing follows Tailwind's 4 px steps. Panels pad 20 px, dialogs 24 px, screens 24–40 px.</li>
        </ul>
      </Section>
      <Section title="Elevation">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="bg-app-box border-app-line rounded-3xl border p-5 text-sm">
            Flat card
            <br />
            <span className="text-ink-faint text-xs">border app-line, no shadow</span>
          </div>
          <div className="tg-card text-sm">
            Feature card
            <br />
            <span className="text-xs opacity-70">shadow-card</span>
          </div>
          <div className="bg-app-box rounded-3xl p-5 text-sm" style={{ boxShadow: "var(--tangi-shadow-dialog)" }}>
            Floating
            <br />
            <span className="text-ink-faint text-xs">shadow-dialog</span>
          </div>
        </div>
      </Section>
    </Page>
  );
}

function EaseCurve() {
  const [x1, y1, x2, y2] = tokens.motion.ease.match(/[\d.]+/g)!.map(Number);
  return (
    <svg viewBox="-0.1 -0.1 1.2 1.2" className="h-32 w-32 shrink-0">
      <rect x={0} y={0} width={1} height={1} fill="none" stroke="var(--tangi-app-line)" strokeWidth={0.01} />
      <path d={`M0 1 C${x1} ${1 - y1} ${x2} ${1 - y2} 1 0`} fill="none" stroke="var(--tangi-accent)" strokeWidth={0.03} strokeLinecap="round" />
    </svg>
  );
}

export function Motion() {
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(false);
  const notes = tokens.motionMeta as Record<string, string>;
  return (
    <Page title="Motion" intro="Calm and quick. The tangerines do the playful moving.">
      <Section title="Tokens">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(tokens.motion).map(([n, v]) => (
            <div key={n} className="ds-card text-sm">
              <div className="font-medium">motion-{n}</div>
              <code className="text-ink-dull text-tiny">{v}</code>
              {notes[n] && <p className="text-ink-dull mt-1 text-xs">{notes[n]}</p>}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Easing">
        <div className="flex items-center gap-6">
          <EaseCurve />
          <p className="text-ink-dull max-w-md text-sm">
            One curve for most things: starts quickly, settles gently. <code>var(--tangi-motion-ease)</code>, Tailwind <code>ease-tangi</code>.
            <br />
            Three more for special moments: <code>ease-pop</code> for toasts, <code>ease-out</code> for settling, <code>ease-in</code> for leaving.
          </p>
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
          <Example title="Enter · slow + stagger" note="Fade up 10 px, 70 ms apart.">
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
      <Callout tone="blue">Honour prefers-reduced-motion: swap movement for a fade, or nothing. The components and the mascot already do.</Callout>
      <Code>{`.thing { transition: background-color var(--tangi-motion-base) var(--tangi-motion-ease); }\n.enter { animation: tg-enter var(--tangi-motion-slow) var(--tangi-motion-ease) backwards; }`}</Code>
    </Page>
  );
}
