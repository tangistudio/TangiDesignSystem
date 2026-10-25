import { tokens } from "@tangi/design/tokens";
import { useState } from "react";
import { Check, Chip, Copy, SpeechBubble, TangiPair, Tooltip, type Tone } from "@tangi/design/react";
import { BothThemes, Code, Page, Section, Swatch, colorNames, meta } from "../ui";

const hues = Object.keys(tokens.palette.hues) as Tone[];
const group = (g: string) => colorNames.filter((n) => meta(n)?.group === g);
const brand = tokens.brand as Record<string, string>;
const brandGroup = tokens.brandGroup as Record<string, string>;

const TRAITS: [string, string][] = [
  ["Warm", "Cream and coffee, one tangerine."],
  ["Playful", "Two tangerines and a wink."],
  ["Simple", "Short words, one next step."],
  ["Honest", "Says what happened, and what now."],
];
const LINES = ["Hi! We're Tangi.", "Nothing here yet. Add a little something?", "Saved. Nice one!", "That didn't work. Try again?"];

export function Overview() {
  return (
    <article className="mx-auto max-w-5xl px-10 py-12">
      <div className="flex flex-wrap items-end gap-8">
        <TangiPair height={120} />
        <div className="pb-2">
          <h1 className="tg-page-title">Tangi design system</h1>
          <p className="tg-page-subtitle mt-1">Warm, a little cheeky, always calm.</p>
        </div>
      </div>
      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TRAITS.map(([word, line]) => (
          <div key={word} className="bg-app-box border-app-line rounded-3xl border p-5">
            <div className="text-2xl font-bold tracking-tight">{word}</div>
            <p className="text-ink-dull mt-1 text-sm">{line}</p>
          </div>
        ))}
      </div>
      <h2 className="tg-label mt-12 mb-4">How we sound</h2>
      <div className="flex flex-wrap items-start gap-3">
        {LINES.map((l) => (
          <SpeechBubble key={l}>{l}</SpeechBubble>
        ))}
      </div>
    </article>
  );
}

function Hex({ v }: { v: string }) {
  return <span className="font-mono text-[11px] opacity-70">{v.toUpperCase()}</span>;
}

export function Brand() {
  const neutrals: [string, string][] = [
    ["Apricot", tokens.color.light.app],
    ["Mocha", tokens.color.dark.app],
    ["Cream", brand.paper],
    ["Espresso", brand.espresso],
    ["Burnt", brand.burnt],
  ];
  return (
    <Page title="Brand">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="bg-accent text-on-accent flex min-h-56 flex-col justify-between rounded-[32px] p-7">
          <div className="text-sm font-medium opacity-80">Accent</div>
          <div>
            <div className="text-4xl font-bold tracking-tight">Tangerine</div>
            <Hex v={tokens.color.light.accent} />
          </div>
        </div>
        <div className="grid grid-rows-3 gap-2">
          {(
            [
              ["Hover", "accent-faint"],
              ["Pressed", "accent-deep"],
              ["On accent", "on-accent"],
            ] as const
          ).map(([label, t]) => (
            <div key={t} className="border-app-line flex items-center gap-3 rounded-2xl border p-3" title={meta(t)?.use}>
              <span className="border-app-line size-9 rounded-xl border" style={{ background: `var(--tangi-${t})` }} />
              <div className="text-sm">
                <div className="font-medium">{label}</div>
                <code className="text-ink-faint text-[11px]">{t}</code>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Section title="The tangerines">
        <div className="bg-app-box border-app-line flex flex-wrap items-center gap-10 rounded-3xl border p-6">
          <TangiPair height={100} />
          <div className="flex flex-wrap gap-4">
            {Object.keys(brand)
              .filter((n) => brandGroup[n] === "Mascot")
              .map((n) => (
                <div key={n} className="flex items-center gap-2 text-sm" title={(tokens.brandMeta as Record<string, string>)[n]}>
                  <span className="size-6 rounded-full" style={{ background: brand[n] }} />
                  <span>
                    {n}
                    <br />
                    <Hex v={brand[n]} />
                  </span>
                </div>
              ))}
          </div>
        </div>
      </Section>

      <Section title="Brand colours">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {neutrals.map(([name, v]) => (
            <div key={name} className="border-app-line overflow-hidden rounded-2xl border">
              <div className="h-20" style={{ background: v }} />
              <div className="bg-app-box px-3 py-2 text-sm">
                <div className="font-medium">{name}</div>
                <Hex v={v} />
              </div>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}

export function Interface() {
  return (
    <Page title="Interface">
      <BothThemes>
        <div className="bg-app border-app-line flex overflow-hidden rounded-2xl border text-sm">
          <div className="bg-sidebar border-sidebar-line w-28 border-r p-2">
            <div className="bg-app-selected rounded-lg px-2 py-1.5">selected</div>
            <div className="bg-app-hover mt-1 rounded-lg px-2 py-1.5">hover</div>
            <div className="text-ink-dull px-2 py-1.5">sidebar</div>
          </div>
          <div className="flex-1 space-y-2 p-3">
            <div className="bg-app-box border-app-line rounded-xl border p-3">
              app-box
              <div className="bg-app-dark-box text-ink-dull mt-2 rounded-lg p-2 text-xs">app-dark-box</div>
            </div>
            <div className="text-ink-faint text-xs">app</div>
          </div>
        </div>
      </BothThemes>
      {(["Text", "Surfaces", "States", "Lines", "Status"] as const).map((g) => (
        <Section key={g} title={g}>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {group(g).map((n) => (
              <Swatch key={n} name={n} />
            ))}
          </div>
        </Section>
      ))}
    </Page>
  );
}

/** A ramp swatch: hover shows a copy icon, click copies its hex. */
function CopySwatch({ name, hex, dark }: { name: string; hex: string; dark: boolean }) {
  const [copied, setCopied] = useState(false);
  const value = hex.toUpperCase();
  return (
    <Tooltip label={copied ? "Copied" : `${name} · ${value}`} style={{ display: "block" }}>
      <button
        type="button"
        aria-label={`Copy ${name} ${value}`}
        onClick={() => navigator.clipboard?.writeText(value).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
        className="group flex h-10 w-full cursor-pointer items-center justify-center rounded-lg"
        style={{ background: hex, color: dark ? "#fff" : "#2a160b" }}
      >
        <span className={`transition-opacity ${copied ? "opacity-100" : "opacity-0 group-hover:opacity-80 group-focus-visible:opacity-80"}`}>
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </span>
      </button>
    </Tooltip>
  );
}

export function Palette() {
  const steps = tokens.palette.rampSteps;
  const ramp = tokens.palette.ramp as Record<string, string>;
  return (
    <Page title="Palette" intro="Other colours, for illustration, marketing and charts.">
      <div className="space-y-1.5">
        <div className="grid grid-cols-[64px_repeat(9,1fr)] gap-1.5 text-ink-faint text-[11px]">
          <span />
          {steps.map((s) => (
            <span key={s} className="text-center">
              {s}
            </span>
          ))}
        </div>
        {hues.map((h) => (
          <div key={h} className="grid grid-cols-[64px_repeat(9,1fr)] items-center gap-1.5">
            <span className="text-sm font-medium">{h}</span>
            {steps.map((s) => (
              <CopySwatch key={s} name={`${h}-${s}`} hex={ramp[`${h}-${s}`]} dark={s >= 500} />
            ))}
          </div>
        ))}
      </div>
      <Code>{`bg-blue-300  ·  var(--tangi-blue-300)`}</Code>

      <Section title="In the interface">
        <BothThemes>
          <div className="flex flex-wrap gap-2">
            {hues.map((h) => (
              <Chip key={h} tone={h}>
                {h}
              </Chip>
            ))}
          </div>
        </BothThemes>
        <div className="mt-3">
          <Code>{`<Chip tone="green">Done</Chip>  ·  bg-green-faint text-green-ink  ·  bg-green`}</Code>
        </div>
      </Section>
    </Page>
  );
}
