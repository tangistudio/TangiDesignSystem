import { tokens } from "@tangi/design/tokens";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, Checkbox, Chip, Copy, LayoutTile, Microphone, Progress, Segmented, StartPill, StartPills, Switch, ThemeTile, Tile, Tooltip, type Tone } from "@tangi/design/react";
import { BothThemes, Page, Section, Swatch, colorNames, meta, useShowcaseTheme } from "../ui";

const hues = Object.keys(tokens.palette.hues) as Tone[];
const group = (g: string) => colorNames.filter((n) => meta(n)?.group === g);

function Hex({ v }: { v: string }) {
  return <span className="text-tiny font-mono opacity-70">{v.toUpperCase()}</span>;
}

/** A colour block with its name on it (the earlier style); hover shows a copy icon and the value; click copies. */
function ColourCard({ label, name, use, value, ink, short }: { label: string; name: string; use: string; value: string; ink: string; short?: boolean }) {
  const [copied, setCopied] = useState(false);
  const hex = value.toUpperCase();
  return (
    <Tooltip label={hex} style={{ display: "block", height: "100%" }}>
      <button
        type="button"
        aria-label={`Copy ${name} ${hex}`}
        onClick={() => navigator.clipboard?.writeText(hex).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
        className={`rounded-card group relative flex h-full w-full cursor-pointer flex-col justify-between p-5 text-left ${short ? "min-h-24" : "min-h-36"}`}
        style={{ background: value, color: ink }}
      >
        <span className="text-sm font-medium">{label}</span>
        <span>
          <span className="block text-2xl font-bold tracking-tight">{name}</span>
          <span className="mt-1 block text-xs opacity-90">{use}</span>
        </span>
        <span className={`absolute top-5 right-5 transition-opacity ${copied ? "opacity-100" : "opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90"}`}>
          {copied ? <Check /> : <Copy />}
        </span>
      </button>
    </Tooltip>
  );
}

/** Where a colour shows up: the earlier outlined box, with a small "In use" label. */
function InUse({ children }: { children: ReactNode }) {
  return (
    <div className="bg-app border-app-line rounded-card flex h-full min-h-36 flex-col border p-5">
      <span className="text-ink-faint text-sm font-medium">In use</span>
      <div className="flex flex-1 flex-wrap items-center justify-center gap-6">{children}</div>
    </div>
  );
}

function Strip({ label, t }: { label: string; t: string }) {
  return (
    <div className="border-app-line flex items-center gap-3 rounded-2xl border p-3">
      <span className="border-app-line size-9 rounded-xl border" style={{ background: `var(--tangi-${t})` }} />
      <div className="text-sm">
        <div className="font-medium">{label}</div>
        <code className="text-ink-faint text-tiny">{t}</code>
      </div>
    </div>
  );
}


/** Temporary (Nov 18): three layouts to choose from; localStorage tangi-showcase:brand-layout = a | b | c. */
type BrandLayout = "a" | "b" | "c";

export function Brand() {
  const layout = (localStorage.getItem("tangi-showcase:brand-layout") ?? "a") as BrandLayout;
  const cols = layout === "b" ? "md:grid-cols-[1fr_1.4fr]" : "md:grid-cols-2";
  const two = (left: ReactNode, right: ReactNode) =>
    layout === "c" ? (
      <div className="grid gap-3">
        {left}
        {right}
      </div>
    ) : (
      <div className={`grid items-stretch gap-3 ${cols}`}>
        {left}
        {right}
      </div>
    );
  const pair = (left: ReactNode, right: ReactNode) => <div className={`grid gap-3 ${layout === "c" ? "md:grid-cols-2" : cols}`}>{left}{right}</div>;
  const brandExamples = (
    <InUse>
      <div className="grid w-24">
        <ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent-bright)" }} />
      </div>
      <div className="grid w-32">
        <LayoutTile kind="floatie" />
      </div>
    </InUse>
  );
  const accentExamples = (
    <InUse>
      <Checkbox defaultChecked aria-label="Picked" />
      <Switch defaultChecked aria-label="On" />
      <div className="w-24">
        <Progress value={0.6} label="Progress" text={null} />
      </div>
      <Tile icon={Microphone} label="Record" />
    </InUse>
  );
  return (
    <Page title="Brand">
      <Section title="Brand" intro="Tangerine, for decoration: illustrations, the little drawings in tiles, splash screens.">
        {two(
          <ColourCard label="Brand" name="Tangerine" use="Never for words or controls." value={tokens.color.light["accent-bright"]} ink={tokens.color.light["on-accent-bright"]} short={layout === "c"} />,
          brandExamples,
        )}
      </Section>

      <Section title="Accent" intro="A deeper tangerine for what people must see: ticks, toggles, progress, icons and the ring on a pick.">
        {two(<ColourCard label="Accent" name="Deep tangerine" use="Ticks, toggles, progress and icons." value={tokens.color.light.accent} ink="#ffffff" short={layout === "c"} />, accentExamples)}
        <div className="mt-3">{pair(<Strip label="Hover" t="accent-faint" />, <Strip label="Pressed" t="accent-deep" />)}</div>
      </Section>

    </Page>
  );
}

const INTRO: Record<string, string> = {
  Text: "Each colour has a light and a dark version. The app swaps them with the theme.",
  Surfaces: "The page, the cards on it and the sunken spots inside them.",
  States: "Hover, selected and pressed. All three follow the theme.",
  Lines: "Borders and dividers.",
  Status: "Saved, careful, problem and info.",
};

/** The colour themes and grey tones from tokens (data-tangi-theme, data-tangi-greys). Picking one changes the whole showcase. */
const THEMES = tokens.themes.list.map((h) => [h, h[0].toUpperCase() + h.slice(1)]) as [string, string][];
const GREYS = tokens.themes.greys;

function ThemePicker() {
  const { theme, setTheme, greys, setGreys } = useShowcaseTheme();
  // Tangi brings its own warm greys, so it offers Tangi's own instead of Warm.
  const tones = theme === "tangi" ? ["tangi", "soft", "neutral"] : ["soft", "neutral", "warm"];
  const tone = theme === "tangi" ? greys || "tangi" : greys || "soft";
  const pickTheme = (id: string) => {
    setTheme(id);
    if (id === "tangi" && greys === "warm") setGreys("");
  };
  return (
    <Section title="Themes" intro="A theme changes the accent. Grey tones change the surfaces behind it. Pick one to see every page in it.">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <StartPills label="Theme" style={{ justifyContent: "flex-start" }}>
          {THEMES.map(([id, name]) => (
            <StartPill
              key={id}
              label={name}
              hideLabel
              swatch={id === "tangi" ? "var(--tangi-accent-bright)" : tokens.themes.accent[id as keyof typeof tokens.themes.accent].light}
              selected={theme === id}
              onClick={() => pickTheme(id)}
            />
          ))}
        </StartPills>
        <Segmented<string>
          label="Grey tones"
          value={tones.includes(tone) ? tone : tones[0]}
          onChange={(g) => setGreys(g === "tangi" ? "" : g)}
          options={tones.map((g) => ({ value: g, label: g === "tangi" ? "Tangi's own" : g[0].toUpperCase() + g.slice(1) }))}
        />
      </div>
    </Section>
  );
}

export function Interface() {
  return (
    <Page title="Interface">
      <ThemePicker />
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
      <p className="text-ink-dull text-sm">The menu sits on the page colour. The page is a panel with a faint edge and cards sit on it.</p>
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
    <Page title="Palette">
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

      <Section title="Tags" intro="Each colour as a tag, for labels like Done or Today.">
        <BothThemes>
          <div className="flex flex-wrap gap-2">
            {hues.map((h) => (
              <Chip key={h} tone={h}>
                {h}
              </Chip>
            ))}
          </div>
        </BothThemes>
      </Section>
    </Page>
  );
}
