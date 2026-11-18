import { tokens } from "@tangi/design/tokens";
import { useState, type CSSProperties } from "react";
import { Check, Checkbox, Chip, Copy, LayoutTile, Microphone, Picked, Progress, Switch, ThemeTile, Tile, Tooltip, type Tone } from "@tangi/design/react";
import { BothThemes, Code, Page, Section, Swatch, colorNames, meta } from "../ui";

const hues = Object.keys(tokens.palette.hues) as Tone[];
const group = (g: string) => colorNames.filter((n) => meta(n)?.group === g);

function Hex({ v }: { v: string }) {
  return <span className="text-tiny font-mono opacity-70">{v.toUpperCase()}</span>;
}

/** A colour block: name on it; hover swaps in a copy icon and shows the value; click copies. */
function ColourCard({ label, name, value, ink }: { label: string; name: string; value: string; ink: string }) {
  const [copied, setCopied] = useState(false);
  const hex = value.toUpperCase();
  return (
    <Tooltip label={hex} style={{ display: "block", height: "100%" }}>
      <button
        type="button"
        aria-label={`Copy ${name} ${hex}`}
        onClick={() => navigator.clipboard?.writeText(hex).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
        className="rounded-card group relative flex h-full min-h-32 w-full cursor-pointer flex-col justify-between p-5 text-left"
        style={{ background: value, color: ink }}
      >
        <span className="text-sm font-medium">{label}</span>
        <span className="text-2xl font-bold tracking-tight">{name}</span>
        <span className={`absolute top-5 right-5 transition-opacity ${copied ? "opacity-100" : "opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90"}`}>
          {copied ? <Check /> : <Copy />}
        </span>
      </button>
    </Tooltip>
  );
}

export function Brand() {
  return (
    <Page title="Brand">
      <Section title="Brand" intro="Tangerine. For illustrations, picked tiles, icons and splash screens.">
        <div className="grid items-stretch gap-4 md:grid-cols-[1fr_1.4fr]">
          <ColourCard label="Brand" name="Tangerine" value={tokens.color.light["accent-bright"]} ink={tokens.color.light["on-accent-bright"]} />
          <div className="bg-app border-app-line rounded-card flex flex-wrap items-center justify-center gap-8 border p-5">
            <div className="grid w-24">
              <ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent-bright)" }} selected />
            </div>
            <div className="grid w-40">
              <LayoutTile kind="side" selected />
            </div>
            <Tile icon={Microphone} label="Record" />
          </div>
        </div>
      </Section>

      <Section title="Accent" intro="A deeper tangerine for what people must see: ticks, toggles and progress.">
        <div className="grid items-stretch gap-4 md:grid-cols-[1fr_1.4fr]">
          <ColourCard label="Accent" name="Deep tangerine" value={tokens.color.light.accent} ink="#ffffff" />
          <div className="bg-app border-app-line rounded-card flex flex-wrap items-center justify-center gap-6 border p-5">
            <Checkbox defaultChecked aria-label="Picked" />
            <Picked />
            <Switch defaultChecked aria-label="On" />
            <div className="w-32">
              <Progress value={0.6} label="Progress" text={null} />
            </div>
          </div>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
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
            <div key={name} className="ds-card">
              <div className={`ds-card__stage ${name === "Light" ? "tangi-light" : "tangi-dark"} h-24`} />
              <div className="ds-card__body text-sm">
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

const INTRO: Record<string, string> = {
  Text: "Each colour has a light and a dark version. The app swaps them with the theme.",
  Surfaces: "The page, the cards on it and the sunken spots inside them.",
  States: "Hover, selected and pressed. Selected and pressed follow the theme: pick one to see them.",
  Lines: "Borders and dividers.",
  Status: "Saved, careful, problem and info.",
};

/** The colour themes apps offer (Tangi Voice: Settings → Look → Theme). Each uses its hue's 600 in light and 400 in dark. */
const THEMES = [["tangi", "Tangi"], ...(["blue", "teal", "green", "amber", "red", "pink", "purple", "stone", "cocoa"] as const).map((h) => [h, h[0].toUpperCase() + h.slice(1)])] as [string, string][];
const ramp = tokens.palette.ramp as unknown as Record<string, string>;
const themeAccent = (id: string, theme: "light" | "dark") => (id === "tangi" ? tokens.color[theme].accent : ramp[`${id}-${theme === "light" ? 600 : 400}`]);

function ThemeDots({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Theme" className="flex flex-wrap items-center gap-1.5">
      {THEMES.map(([id, name]) => (
        <Tooltip key={id} label={name}>
          <button
            type="button"
            role="radio"
            aria-checked={value === id}
            aria-label={name}
            onClick={() => onChange(id)}
            className="ds-theme-dot"
            style={{ background: themeAccent(id, "light") }}
          />
        </Tooltip>
      ))}
    </div>
  );
}

export function Interface() {
  const [theme, setTheme] = useState("tangi");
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
        <Section key={g} title={g} intro={INTRO[g]} actions={g === "States" && <ThemeDots value={theme} onChange={setTheme} />}>
          <div
            className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-3${g === "States" ? " ds-themed" : ""}`}
            style={g === "States" ? ({ "--ds-accent-light": themeAccent(theme, "light"), "--ds-accent-dark": themeAccent(theme, "dark") } as CSSProperties) : undefined}
          >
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
function CopySwatch({ name, hex, dark, label }: { name: string; hex: string; dark: boolean; label?: string }) {
  const [copied, setCopied] = useState(false);
  const value = hex.toUpperCase();
  return (
    <Tooltip label={value} style={{ display: "block" }}>
      <button
        type="button"
        aria-label={`Copy ${name} ${value}`}
        onClick={() => navigator.clipboard?.writeText(value).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
        className="group relative flex h-10 w-full cursor-pointer items-center justify-center rounded-lg"
        style={{ background: hex, color: dark ? "#fff" : "#2a160b" }}
      >
        {label && (
          <span className={`absolute text-xs font-semibold transition-opacity ${copied ? "opacity-0" : "opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0"}`}>{label}</span>
        )}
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
    <Page title="Palette" intro="For illustration and charts. Tangi 400 is the brand colour, 500 the accent.">
      <div className="space-y-1.5">
        <div className="grid grid-cols-[80px_repeat(9,1fr)] gap-1.5 text-ink-faint text-tiny">
          <span />
          {steps.map((s) => (
            <span key={s} className="text-center">
              {s}
            </span>
          ))}
        </div>
        {["orange", ...hues.filter((h) => h !== "orange")].map((h) => (
          <div key={h} className={`grid grid-cols-[80px_repeat(9,1fr)] items-center gap-1.5${h === "orange" ? " border-app-line mb-3 border-b pb-3" : ""}`}>
            <span className="text-sm font-medium">{h === "orange" ? "tangi" : h}</span>
            {steps.map((s) => (
              <CopySwatch key={s} name={`${h}-${s}`} hex={ramp[`${h}-${s}`]} dark={s >= 500 || (h === "orange" && s === 400)} label={h === "orange" ? ({ 400: "brand", 500: "accent" } as Record<number, string>)[s] : undefined} />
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
