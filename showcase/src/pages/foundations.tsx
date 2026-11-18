import { useState } from "react";
import { tokens } from "@tangi/design/tokens";
import { Button, Panel } from "@tangi/design/react";
import { Callout, Code, Example, Page, Section, usedBy } from "../ui";

const textUse = tokens.textMeta as Record<string, string>;

export function Type() {
  return (
    <Page title="Type" intro="System fonts only, nothing to download.">
      <Section title="Styles">
        <Panel className="space-y-6">
          {[
            ["tg-page-title", "Let's clone your voice.", "Screen title · 36 px / 700 · one per screen"],
            ["tg-page-subtitle", "Pick a voice and type your script.", "Subtitle · 18 px · ink-dull"],
            ["tg-section-title", "Recent projects", "Section heading · 20 px / 700"],
            ["text-lg", "Read it out loud, the way you'd say it.", "Reading text, scripts · 18 px"],
            ["text-base", "Dialog text and picker options.", "Dialog bodies · 16 px"],
            ["text-sm", "Labels, descriptions, menu items and toasts.", "UI text · 15 px"],
            ["text-md", "Tabs, table rows and compact buttons.", "Compact controls · 14 px"],
            ["text-xs text-ink-dull", "Hints, captions, chips and counts.", "Captions and hints · 13 px"],
            ["tg-label", "Section label", "13 px caps · ink-faint"],
            ["text-tiny text-ink-dull", "⌘ K · keyboard keys and log levels", "11 px · nothing else this small"],
            ["tg-display", "Sound like you.", "Landing headline only · native serif"],
            ["tg-note text-2xl", "See you soon!", "font-note · speech bubbles, captions"],
            ["tg-hand text-2xl", "Help me!", "font-hand · signs and asides"],
          ].map(([cls, text, note]) => (
            <div key={cls} className="grid items-baseline gap-2 md:grid-cols-[1fr_340px]">
              <p className={cls}>{text}</p>
              <code className="text-ink-faint text-xs">
                .{cls.split(" ")[0]} · {note}
              </code>
            </div>
          ))}
        </Panel>
      </Section>
      <Section title="Scale" intro="Only these sizes. tangi-design check flags any px font size.">
        <div className="border-app-line divide-app-line divide-y rounded-2xl border">
          {Object.entries(tokens.text).map(([n, v]) => (
            <div key={n} className="grid grid-cols-[88px_56px_1fr] items-baseline gap-4 px-4 py-2.5">
              <code className="text-ink-faint text-xs">text-{n}</code>
              <code className="text-ink-faint text-xs">{parseFloat(v) * 16} px</code>
              <div className="min-w-0">
                <div style={{ fontSize: v }} className="truncate">
                  Every Tangi app
                </div>
                {textUse[n] && <div className="text-ink-dull text-xs">{textUse[n].replace(/^\d+ px\.\s*/, "")}</div>}
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Fonts">
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(tokens.font).map(([n, v]) => (
            <div key={n} className="ds-card">
              <div style={{ fontFamily: v }} className="ds-card__stage h-20 place-items-center text-2xl">
                Tangi {n}
              </div>
              <code className="ds-card__body text-ink-faint block text-tiny">
                font-{n} · {v}
              </code>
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
