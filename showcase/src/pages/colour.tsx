import { tokens } from "@tangi/design/tokens";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, Checkbox, Chip, Copy, LayoutTile, Microphone, Progress, Switch, ThemeTile, ThemeTiles, Tile, Tooltip, type Tone } from "@tangi/design/react";
import { BothThemes, Page, Section, Swatch, colorNames, meta } from "../ui";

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

function PageCard({ name, v }: { name: "Light" | "Dark"; v: string }) {
  return (
    <div className="ds-card">
      <div className={`ds-card__stage ${name === "Light" ? "tangi-light" : "tangi-dark"} h-16`} />
      <div className="ds-card__body text-sm">
        <div className="font-medium">{name}</div>
        <Hex v={v} />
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

      <Section title="Pages" intro="The page colour in light and dark. Landing pages use these too.">
        {pair(<PageCard name="Light" v={tokens.color.light.app} />, <PageCard name="Dark" v={tokens.color.dark.app} />)}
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

/** The States section's theme picker: the same ThemeTiles as Settings → Look, no new pattern. */
function ThemePicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <ThemeTiles className="mb-4" style={{ gridTemplateColumns: "repeat(10, minmax(0, 1fr))" }}>
      {THEMES.map(([id, name]) => (
        <ThemeTile
          key={id}
          name={name}
          colors={{ strong: id === "tangi" ? "var(--tangi-accent-bright)" : themeAccent(id, "light") }}
          selected={value === id}
          onClick={() => onChange(id)}
        />
      ))}
    </ThemeTiles>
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
        <Section key={g} title={g} intro={INTRO[g]}>
          {g === "States" && <ThemePicker value={theme} onChange={setTheme} />}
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
