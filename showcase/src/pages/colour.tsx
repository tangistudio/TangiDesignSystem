import { tokens } from "@tangi/design/tokens";
import { useState } from "react";
import { Check, Checkbox, Chip, Copy, Picked, Progress, Segmented, Switch, TangiPair, Tooltip, type Tone } from "@tangi/design/react";
import { ACCENT_TRIALS, applyAccentTrial, readAccentTrial, type AccentTrial } from "../accentTrial";
import { BothThemes, Code, Page, Section, Swatch, colorNames, meta } from "../ui";

const hues = Object.keys(tokens.palette.hues) as Tone[];
const group = (g: string) => colorNames.filter((n) => meta(n)?.group === g);
const brand = tokens.brand as Record<string, string>;

function Hex({ v }: { v: string }) {
  return <span className="text-tiny font-mono opacity-70">{v.toUpperCase()}</span>;
}

const MASCOT: [string, string][] = [
  ["tangerine", "Big tangerine"],
  ["tangerine-light", "Small tangerine"],
  ["leaf", "Leaf"],
  ["leaf-dark", "Leaf lines"],
  ["mascot-ink", "Face"],
];

export function Brand() {
  const [trial, setTrial] = useState<AccentTrial>(readAccentTrial);
  const pick = (t: AccentTrial) => (setTrial(t), applyAccentTrial(t));
  return (
    <Page title="Brand">
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="bg-accent text-on-accent flex min-h-56 flex-col justify-between rounded-[32px] p-7">
          <div className="text-sm font-medium opacity-80">Accent</div>
          <div>
            <div className="text-4xl font-bold tracking-tight">Tangerine</div>
            <Hex v={ACCENT_TRIALS[trial].vars?.accent ?? tokens.color.light.accent} />
          </div>
        </div>
        <div className="bg-app-box rounded-card flex flex-col justify-center gap-4 p-6">
          <div className="text-ink-dull text-sm">Where the orange shows up</div>
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox defaultChecked aria-label="Picked" />
            <Picked />
            <Switch defaultChecked aria-label="On" />
            <div className="w-28">
              <Progress value={0.6} label="Progress" text={null} />
            </div>
          </div>
          <div className="text-ink-dull text-xs">No words sit on the orange, only ticks.</div>
        </div>
      </div>

      <Section title="Try another accent" intro="Changes the orange across this whole site, so you can compare.">
        <div className="flex flex-wrap items-center gap-4">
          <Segmented label="Accent" value={trial} onChange={pick} options={(Object.keys(ACCENT_TRIALS) as AccentTrial[]).map((k) => ({ value: k, label: ACCENT_TRIALS[k].label }))} />
          <span className="text-ink-dull text-sm">{ACCENT_TRIALS[trial].note}</span>
        </div>
      </Section>

      <Section title="States">
        <div className="grid gap-2 sm:grid-cols-3">
          {(
            [
              ["Hover", "accent-faint"],
              ["Pressed", "accent-deep"],
              ["Text on it", "on-accent"],
            ] as const
          ).map(([label, t]) => (
            <div key={t} className="border-app-line flex items-center gap-3 rounded-2xl border p-3" title={meta(t)?.use}>
              <span className="border-app-line size-9 rounded-xl border" style={{ background: `var(--tangi-${t})` }} />
              <div className="text-sm">
                <div className="font-medium">{label}</div>
                <code className="text-ink-faint text-tiny">{t}</code>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Pages" intro="The page colour in light and dark. Landing pages use these too.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ["Light", tokens.color.light.app],
              ["Dark", tokens.color.dark.app],
            ] as const
          ).map(([name, v]) => (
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

      <Section title="The tangerines" intro="Only for drawing the mascot.">
        <div className="bg-app-box flex flex-wrap items-center gap-10 rounded-3xl p-6">
          <TangiPair height={100} />
          <div className="flex flex-wrap gap-5">
            {MASCOT.map(([n, label]) => (
              <div key={n} className="flex items-center gap-2 text-sm">
                <span className="size-6 rounded-full" style={{ background: brand[n] }} />
                <span>
                  {label}
                  <br />
                  <code className="text-ink-faint text-tiny">{n}</code>
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </Page>
  );
}

const INTRO: Record<string, string> = {
  Text: "Each colour has a light and a dark version. The app swaps them with the theme.",
  Surfaces: "The page, the cards on it and the sunken spots inside them.",
  States: "Hover, selected and pressed.",
  Lines: "Borders and dividers.",
  Status: "Saved, careful, problem and info.",
};

export function Interface() {
  return (
    <Page title="Interface">
      <BothThemes>
        <div className="bg-app flex text-sm">
          <div className="w-28 space-y-1 py-1 pr-3">
            <div className="bg-app-selected rounded-lg px-2 py-1.5">Speak</div>
            <div className="bg-app-hover rounded-lg px-2 py-1.5">Voices</div>
            <div className="text-ink-dull px-2 py-1.5">Projects</div>
          </div>
          <div className="tg-page-panel flex-1 space-y-2 p-3">
            <div className="font-semibold">Settings</div>
            <div className="text-ink-dull text-xs">How Tangi looks and listens.</div>
            <div className="bg-app-box rounded-xl p-3">
              Ready sound
              <div className="bg-app-dark-box mt-2 h-2 rounded-full" />
            </div>
          </div>
        </div>
      </BothThemes>
      <p className="text-ink-dull text-sm">The menu sits on the page colour. The page is a panel with a faint edge, and cards sit on it.</p>
      {(["Text", "Surfaces", "States", "Lines", "Status"] as const).map((g) => (
        <Section key={g} title={g} intro={INTRO[g]}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group(g).map((n) => (
              <Swatch key={n} name={n} kind={g} />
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
          {copied ? <Check /> : <Copy />}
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
        <div className="grid grid-cols-[64px_repeat(9,1fr)] gap-1.5 text-ink-faint text-tiny">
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
