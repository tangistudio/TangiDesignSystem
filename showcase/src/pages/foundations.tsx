import { useState } from "react";
import { tokens } from "@tangi/design/tokens";
import { Button, Chip, Dot, Field, Input, Panel, Tile, TangiPair, Microphone, Laptop, UploadSimple, Check, Warning, Info, XCircle, type Tone } from "@tangi/design/react";
import { BothThemes, Callout, Code, Example, Page, Section, Swatch, colorNames, hex, meta, usedBy } from "../ui";

const group = (g: string) => colorNames.filter((n) => meta(n)?.group === g);
const hues = Object.keys(tokens.palette.hues) as Tone[];

export function Signature() {
  const [peek, setPeek] = useState<string | null>(null);
  return (
    <Page
      title="Tangi design system"
      intro="The source of truth for how every Tangi app looks, moves and talks. The reference for the whole look is Tangi Voice's opening screen."
    >
      <div className="bg-app border-app-line flex flex-col items-center rounded-[32px] border px-6 py-16">
        <TangiPair height={93} />
        <h1 className="tg-page-title mt-6 text-center">Let's clone your voice.</h1>
        <div className="mt-8 flex flex-wrap justify-center gap-3" onMouseLeave={() => setPeek(null)}>
          {(
            [
              [Microphone, "Record"],
              [Laptop, "System audio"],
              [UploadSimple, "Upload"],
            ] as const
          ).map(([I, label]) => (
            <Tile key={label} icon={I} label={label} active={peek === label} onMouseEnter={() => setPeek(label)} />
          ))}
        </div>
      </div>
      <Section title="What makes it Tangi">
        <ul className="text-ink-dull grid gap-3 text-[15px] md:grid-cols-2">
          <li><b className="text-ink">One accent.</b> Tangerine is the only loud colour; everything else is warm cream or coffee brown.</li>
          <li><b className="text-ink">Soft and flat.</b> Generous radii, pill buttons, tinted icon wells, no shadows on controls.</li>
          <li><b className="text-ink">One clear next step.</b> Big bold title, one short subtitle, one primary action.</li>
          <li><b className="text-ink">Friendly and local.</b> System fonts, the tangerines, short warm words.</li>
        </ul>
      </Section>
    </Page>
  );
}

export function BrandColours() {
  return (
    <Page title="Brand & actions" intro="Tangerine is the one accent. Use it for the next step, selection and focus, never for decoration.">
      <Section>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{group("Brand & actions").map((n) => <Swatch key={n} name={n} />)}</div>
      </Section>
      <Section title="Illustration & marketing" intro="Same in both themes. For the mascot, landing pages and illustrations, not for UI chrome.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(tokens.brand).map(([n, v]) => (
            <div key={n} className="border-app-line bg-app-box flex items-center gap-3 rounded-2xl border p-3">
              <span className="border-app-line size-10 shrink-0 rounded-xl border" style={{ background: v }} />
              <div className="text-sm">
                <div className="font-medium">{n}</div>
                <div className="text-ink-dull font-mono text-[11px]">{v.toUpperCase()}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}

export function TextColours() {
  return (
    <Page title="Text" intro="Three levels of ink plus a warning ink. Muted ink is for hints, never for something people must read.">
      <Section>
        <div className="grid gap-3 sm:grid-cols-2">{group("Text").map((n) => <Swatch key={n} name={n} />)}</div>
      </Section>
      <BothThemes>
        <p className="text-ink text-lg">Primary text. Let's clone your voice.</p>
        <p className="text-ink-dull mt-1">Secondary text explains the next step.</p>
        <p className="text-ink-faint mt-1 text-sm">Muted hint: optional.</p>
        <p className="text-ink-warning mt-1 text-sm">A bit short. Longer sounds more like you.</p>
      </BothThemes>
    </Page>
  );
}

export function Surfaces() {
  const aliases = colorNames.filter((n) => meta(n)?.kind === "alias" && meta(n)?.group.startsWith("Aliases"));
  const byTarget = aliases.reduce<Record<string, string[]>>((acc, a) => ((acc[meta(a)!.alias!] ??= []).push(a), acc), {});
  return (
    <Page
      title="Surfaces, states & lines"
      intro="A small core set. Every older name is now an alias of one of these, so existing code keeps working while everything looks the same everywhere."
    >
      <Section title="In context" intro="Page, sidebar, a raised card, a sunken well, and the three states, as they appear together.">
        <BothThemes>
          <div className="bg-app border-app-line flex overflow-hidden rounded-2xl border text-sm">
            <div className="bg-sidebar border-sidebar-line w-32 border-r p-2">
              <div className="tg-label px-2 pb-1">sidebar</div>
              <div className="bg-app-selected rounded-lg px-2 py-1.5">selected</div>
              <div className="bg-app-hover mt-1 rounded-lg px-2 py-1.5">hover</div>
              <div className="text-ink-dull px-2 py-1.5">item</div>
            </div>
            <div className="flex-1 space-y-2 p-3">
              <div className="tg-label">app (page)</div>
              <div className="bg-app-box border-app-line rounded-xl border p-3">
                app-box (card) · <span className="text-ink-dull">app-line border</span>
                <div className="bg-app-dark-box mt-2 rounded-lg p-2 text-xs">app-dark-box (sunken)</div>
                <div className="bg-app-active mt-2 inline-block rounded-lg px-2 py-1 text-xs">app-active (pressed)</div>
              </div>
              <div className="border-app-divider text-ink-faint border-t pt-1 text-xs">app-divider</div>
            </div>
          </div>
        </BothThemes>
      </Section>
      {(["Surfaces", "States", "Lines"] as const).map((g) => (
        <Section key={g} title={g}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{group(g).map((n) => <Swatch key={n} name={n} />)}</div>
        </Section>
      ))}
      <Section title="Aliases" intro="Kept so Tangi Voice and the Spacedrive components keep working. Don't use them in new code: use the core name on the left.">
        <div className="border-app-line overflow-hidden rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-app-dark-box text-ink-dull text-left text-xs">
              <tr>
                <th className="px-4 py-2 font-medium">Core token</th>
                <th className="px-4 py-2 font-medium">Old names that now point to it</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(byTarget).map(([target, names]) => (
                <tr key={target} className="border-app-line border-t">
                  <td className="px-4 py-2 align-top">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <span className="border-app-line size-4 rounded border" style={{ background: `var(--tangi-${target})` }} />
                      {target}
                    </span>
                  </td>
                  <td className="text-ink-dull px-4 py-2 font-mono text-xs leading-6">{names.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </Page>
  );
}

export function Palette() {
  return (
    <Page
      title="Palette"
      intro="Extra colours for tags, projects, charts and states. Computed in OKLCH: every hue has the same lightness and a softer chroma than the tangerine, and the tints are mixed into Tangi's own surfaces, so they sit with the brand instead of fighting it."
    >
      <Section
        title="Three steps per hue"
        intro={
          <>
            Tailwind <code>bg-green-faint</code>, <code>bg-green</code>, <code>text-green-ink</code>; CSS <code>var(--tangi-green-faint)</code>. The ink step is checked to reach 4.5:1 on the page, cards and its own tint.
          </>
        }
      >
        <BothThemes>
          <div className="space-y-2">
            {hues.map((h) => (
              <div key={h} className="flex items-center gap-2">
                <span className="w-14 text-xs font-medium">{h}</span>
                <span className="h-9 flex-1 rounded-lg" style={{ background: `var(--tangi-${h}-faint)` }} />
                <span className="h-9 flex-1 rounded-lg" style={{ background: `var(--tangi-${h})` }} />
                <span className="flex h-9 flex-1 items-center justify-center rounded-lg text-xs font-semibold" style={{ background: `var(--tangi-${h}-faint)`, color: `var(--tangi-${h}-ink)` }}>
                  Aa
                </span>
              </div>
            ))}
            <div className="text-ink-faint flex gap-2 pl-16 text-[11px]">
              <span className="flex-1">faint</span>
              <span className="flex-1">solid</span>
              <span className="flex-1">ink on faint</span>
            </div>
          </div>
        </BothThemes>
      </Section>
      <Section title="In use">
        <Example code={`<Chip tone="green">Done</Chip>\n<Dot tone="purple" />\n<Progress value={0.6} tone="teal" />`}>
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {hues.map((h) => (
                <Chip key={h} tone={h}>
                  {h}
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              {hues.slice(0, 6).map((h, i) => (
                <span key={h} className="inline-flex items-center gap-2">
                  <Dot tone={h} /> {["Excel Canvas", "Side by side", "Visual refresh", "Home & family", "Tangi Voice", "Reading"][i]}
                </span>
              ))}
            </div>
            <div className="flex h-28 items-end gap-2">
              {[0.5, 0.8, 0.35, 0.65, 0.9, 0.45, 0.7, 0.55].map((v, i) => (
                <span key={i} className="flex-1 rounded-t-lg" style={{ height: `${v * 100}%`, background: `var(--tangi-${hues[i % hues.length]})` }} />
              ))}
            </div>
          </div>
        </Example>
      </Section>
      <Section title="Values">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {hues.map((h) => (
            <div key={h} className="border-app-line bg-app-box rounded-2xl border p-3 text-xs">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <Dot tone={h} /> {h}
              </div>
              <p className="text-ink-dull mb-2">{(tokens.palette.hues as Record<string, string>)[h]}</p>
              {["-faint", "", "-ink"].map((s) => (
                <div key={s} className="text-ink-dull flex justify-between font-mono text-[11px]">
                  <span>{h + s}</span>
                  <span>
                    {hex(h + s).toUpperCase()} · {hex(h + s, "dark").toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Section>
      <Callout>Palette colours carry meaning (a project, a tag, a status). Tangerine stays the only action colour, so don't make a button blue to make it stand out.</Callout>
    </Page>
  );
}

export function Status() {
  return (
    <Page title="Status" intro="Success, warning, error and info are the palette's green, amber, red and blue, so status colours match everything else. Use them to signal meaning, never as decoration.">
      <Section>
        <div className="grid gap-3 sm:grid-cols-2">{group("Status").map((n) => <Swatch key={n} name={n} />)}</div>
      </Section>
      <Example code={`<Chip tone="green" icon={Check}>Saved</Chip>\n<Field label="Voice name" error="Write a name first.">\n  <Input />\n</Field>`}>
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone="green" icon={Check}>
            Saved
          </Chip>
          <Chip tone="amber" icon={Warning}>
            A bit short
          </Chip>
          <Chip tone="red" icon={XCircle}>
            Couldn't save
          </Chip>
          <Chip tone="blue" icon={Info}>
            Runs on this Mac
          </Chip>
        </div>
        <div className="mt-5 max-w-sm">
          <Field label="Voice name" error="Write a name first.">
            <Input placeholder="Name your voice…" />
          </Field>
        </div>
      </Example>
    </Page>
  );
}

export function Type() {
  return (
    <Page title="Type" intro="System fonts only, nothing bundled or downloaded. Handwriting is for mascot asides; the serif is for landing-page headlines.">
      <Section title="Styles">
        <Panel className="space-y-6">
          {[
            ["tg-page-title", "Let's clone your voice.", "Screen title · 36 px / 700 / −0.05em · one per screen"],
            ["tg-page-subtitle", "Secondary text explains the next step.", "Subtitle · 18 px · ink-dull"],
            ["tg-section-title", "Section heading", "20 px / 700"],
            ["text-lg", "Hi, it's me! The real me, not my clone… yet.", "Body and scripts · 18 px"],
            ["text-base", "Interface text, buttons and fields.", "UI · 16 px"],
            ["text-ink-faint text-sm", "Muted text is for hints, not main instructions.", "Hints · 14 px"],
            ["tg-label", "Section label", "12 px caps · ink-faint"],
            ["tg-display", "Sound like you.", "Landing headline only · native serif"],
            ["tg-note text-2xl", "Peel you later!", "font-note · speech bubbles, captions"],
            ["tg-hand text-2xl", "Help me!", "font-hand · signs and asides"],
          ].map(([cls, text, note]) => (
            <div key={cls} className="grid items-baseline gap-2 md:grid-cols-[1fr_240px]">
              <p className={cls}>{text}</p>
              <code className="text-ink-faint text-xs">
                .{cls.split(" ")[0]} · {note}
              </code>
            </div>
          ))}
        </Panel>
      </Section>
      <Section title="Scale">
        <div className="border-app-line divide-app-line divide-y rounded-2xl border">
          {Object.entries(tokens.text).map(([n, v]) => (
            <div key={n} className="flex items-baseline gap-4 px-4 py-2">
              <code className="text-ink-faint w-20 text-xs">text-{n}</code>
              <code className="text-ink-faint w-16 text-xs">{v}</code>
              <span style={{ fontSize: v }} className="truncate">
                Little room for your week
              </span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Fonts">
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(tokens.font).map(([n, v]) => (
            <div key={n} className="border-app-line bg-app-box rounded-2xl border p-4">
              <div style={{ fontFamily: v }} className="text-2xl">
                Tangi {n}
              </div>
              <code className="text-ink-faint mt-1 block text-[11px]">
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
            <div key={n} className="border-app-line bg-app-box rounded-2xl border p-4">
              <div className="bg-accent/15 border-accent/40 h-16 w-full border" style={{ borderRadius: v }} />
              <div className="mt-3 text-sm font-medium">
                {n} <span className="text-ink-faint font-mono text-xs">· {v}</span>
              </div>
              {radiusUse[n] && <p className="text-ink-dull text-xs">{radiusUse[n]}</p>}
              <p className="text-ink-faint mt-1 text-[11px]">{usedBy[`radius-${n}`]?.join(", ") || "Not used by components yet"}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Rules">
        <ul className="text-ink-dull list-disc space-y-1 pl-5 text-[15px]">
          <li>Buttons are pills (38 px tall with the xl radius). Chips and counts use sm.</li>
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
    <Page title="Motion" intro="Calm and quick. Things fade up into place, colours change fast, and the tangerines do the playful moving.">
      <Section title="Tokens">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(tokens.motion).map(([n, v]) => (
            <div key={n} className="border-app-line bg-app-box rounded-2xl border p-4 text-sm">
              <div className="font-medium">motion-{n}</div>
              <code className="text-ink-dull text-[11px]">{v}</code>
              {notes[n] && <p className="text-ink-dull mt-1 text-xs">{notes[n]}</p>}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Easing">
        <div className="flex items-center gap-6">
          <EaseCurve />
          <p className="text-ink-dull max-w-md text-[15px]">
            One curve for everything that moves: starts quickly, settles gently. <code>var(--tangi-motion-ease)</code>, Tailwind <code>ease-tangi</code>.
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
