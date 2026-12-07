import { tokens } from "@tangi/design/tokens";
import { useState, type ReactNode } from "react";
import { Check, Chip, Copy, GRADIENTS, voiceCover, LayoutTile, StartPill, StartPills, Switch, ThemeTile, Tooltip, type Tone } from "@tangi/design/react";
import { BothThemes, Example, Page, Section, Swatch, colorNames, meta } from "../ui";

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

function Two({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="grid items-stretch gap-3 md:grid-cols-2">
      {left}
      {right}
    </div>
  );
}

const ICON = tokens.art.colors.light as Record<string, string>;
const ICON_FILES = Object.fromEntries(
  Object.entries(import.meta.glob("../../../assets/app-icons/*.png", { query: "?url", import: "default", eager: true }) as Record<string, string>).map(
    ([path, url]) => [path.split("/").pop()!.replace(".png", ""), url],
  ),
);

/** The brand tangerine, and lavender, its companion in every app icon. Shown on Visuals > Brand. */
export function BrandColour() {
  return (
    <Section title="Colour" intro="Tangerine, for decoration: illustrations, the little drawings in tiles, splash screens. Lavender goes with it.">
      <Two
        left={<ColourCard label="Brand" name="Tangerine" use="Never for words or controls." value={tokens.color.light["accent-bright"]} ink={tokens.color.light["on-accent-bright"]} />}
        right={
          <InUse>
            <div className="grid w-24">
              <ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent-bright)" }} />
            </div>
            <div className="grid w-32">
              <LayoutTile kind="floatie" />
            </div>
          </InUse>
        }
      />
      <div className="mt-3">
        <Two
          left={<ColourCard label="Companion" name="Lavender" use="Beside tangerine in app icons: the holder, tray or board." value={ICON["art-app-icons-lavender"]} ink={ICON["art-app-icons-violet"]} />}
          right={
            <InUse>
              {["tangi-voice-dock", "tangi-tweak", "tangi-design-system"].filter((f) => ICON_FILES[f]).map((f) => (
                <img key={f} src={ICON_FILES[f]} alt="" width={72} height={72} />
              ))}
            </InUse>
          }
        />
      </div>
    </Section>
  );
}

function Accent() {
  return (
    <Section title="Accent" intro="A deeper tangerine for what people must see.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(["accent", "accent-faint", "accent-deep"] as const).map((n) => (
          <Swatch key={n} name={n} kind="Accent" />
        ))}
      </div>
    </Section>
  );
}

const INTRO: Record<string, string> = {
  Text: "Each colour has a light and a dark version. The app swaps them with the theme.",
  Surfaces: "The page, the cards on it and the dim behind a dialog.",
  States: "Hover, selected and pressed. All three follow the theme.",
  Lines: "Borders and dividers.",
  Status: "Saved, careful, problem and info.",
};

/** The colour themes from tokens (data-tangi-theme). Picking one recolours the preview only, not the showcase. */
const THEMES = tokens.themes.list.map((h) => [h, h[0].toUpperCase() + h.slice(1)]) as [string, string][];

function Themes() {
  const [theme, setTheme] = useState("tangi");
  return (
    <Section
      title="Themes"
      intro="A theme changes the accent."
      actions={
        <StartPills label="Theme">
          {THEMES.map(([id, name]) => (
            <StartPill
              key={id}
              label={name}
              hideLabel
              swatch={id === "tangi" ? "var(--tangi-accent-bright)" : tokens.themes.accent[id as keyof typeof tokens.themes.accent].light}
              selected={theme === id}
              onClick={() => setTheme(id)}
            />
          ))}
        </StartPills>
      }
    >
      <div className="ds-card" data-tangi-theme={theme === "tangi" ? undefined : theme}>
        <div className="ds-card__stage">
          {[0].map((t) => (
            <div key={t} className="bg-app text-ink p-4">
              <div className="flex text-sm">
                <div className="w-28 space-y-1 py-1 pr-3">
                  <div className="bg-app-selected rounded-lg px-2 py-1.5">Speak</div>
                  <div className="bg-app-hover rounded-lg px-2 py-1.5">Voices</div>
                  <div className="text-ink-dull px-2 py-1.5">Projects</div>
                </div>
                <div className="flex-1 space-y-2 p-1">
                  <div className="font-semibold">Settings</div>
                  <div className="bg-app-box flex items-center justify-between rounded-xl p-3">
                    Ready sound
                    <Switch defaultChecked aria-label="Ready sound" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="ds-card__body text-sm font-medium">{THEMES.find(([id]) => id === theme)?.[1]}</div>
      </div>
    </Section>
  );
}

export function Interface() {
  return (
    <Page title="Interface">
      <Themes />
      <Accent />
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
function CopySwatch({ name, hex, dark, label, edge }: { name: string; hex: string; dark: boolean; label?: string; edge?: boolean }) {
  const [copied, setCopied] = useState(false);
  const value = hex.toUpperCase();
  return (
    <Tooltip label={value} style={{ display: "block" }}>
      <button
        type="button"
        aria-label={`Copy ${name} ${value}`}
        onClick={() => navigator.clipboard?.writeText(value).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
        className="group relative flex h-10 w-full cursor-pointer items-center justify-center rounded-lg"
        style={{ background: hex, color: dark ? "#fff" : "#2a160b", boxShadow: edge ? "inset 0 0 0 1px var(--tangi-app-line)" : undefined }}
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

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Illustration colours by where they're used, each with the short name shown inside its box. Colours that only
 *  build the gradients aren't shown flat: the gradients show them (tokens keep them for voiceCover). */
const ART_USES: [string, [string, string][]][] = [
];
/** What each row is, on hover of its name. */
const ART_ABOUT: Record<string, string> = {
  "AI voices": "AI voice pictures",
};

/** A gradient tile, the same shape as a colour swatch. Hover shows its name and the copy icon; click copies the name. */
function CopyGradient({ name, src }: { name: string; src: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Tooltip label={name} style={{ display: "block" }}>
      <button
        type="button"
        aria-label={`Copy ${name}`}
        onClick={() => navigator.clipboard?.writeText(name).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
        className="group relative flex h-10 w-full cursor-pointer items-center justify-center rounded-lg bg-cover bg-center"
        style={{ backgroundImage: `url("${src}")`, color: "#2a160b" }}
      >
        <span className={`absolute text-xs font-semibold transition-opacity ${copied ? "opacity-0" : "opacity-100 group-hover:opacity-0 group-focus-visible:opacity-0"}`}>{name}</span>
        <span className={`transition-opacity ${copied ? "opacity-100" : "opacity-0 group-hover:opacity-80 group-focus-visible:opacity-80"}`}>{copied ? <Check /> : <Copy />}</span>
      </button>
    </Tooltip>
  );
}

/** The five clay colours every app icon shares, on the palette's grid. */
function AppIconColours() {
  const art = tokens.art.colors.light as Record<string, string>;
  const names = ["tangerine", "leaf", "lavender", "violet", "tile"];
  return (
    <Section title="App icons" intro="The five clay colours every Tangi app icon shares. Lavender goes with tangerine.">
      <div className={`grid ${PALETTE_GRID} items-center gap-1.5`}>
        <span />
        {names.map((n) => {
          const k = `art-app-icons-${n}`;
          return <CopySwatch key={n} name={k} hex={art[k]} label={n} dark={lum(art[k]) < 0.42} edge={lum(art[k]) > 0.85} />;
        })}
      </div>
    </Section>
  );
}

function IllustrationColours() {
  const art = tokens.art.colors.light as Record<string, string>;
  // The same grid as the palette above: the name, then nine equal boxes.
  const row = (title: string, children: ReactNode) => (
    <div key={title} className={`grid ${PALETTE_GRID} items-center gap-1.5`}>
      <span className="text-sm font-medium" title={ART_ABOUT[title]}>
        {title}
      </span>
      {children}
    </div>
  );
  return (
    <Section title="Illustration colours" intro="For drawings only, never UI.">
      <div className="space-y-1.5">
        {ART_USES.map(([title, names]) =>
          row(
            title,
            names.map(([n, short]) => <CopySwatch key={n} name={n} hex={art[n]} label={short} dark={lum(art[n]) < 0.42} edge={lum(art[n]) > 0.85 || lum(art[n]) < 0.03} />),
          ),
        )}
        {row(
          "AI voices",
          GRADIENTS.map((g, i) => <CopyGradient key={g.name} name={g.name} src={voiceCover(g.name, i)} />),
        )}
      </div>
    </Section>
  );
}

/** The palette's grid, shared by the illustration colours so their boxes line up with it. */
const PALETTE_GRID = "grid-cols-[96px_repeat(9,1fr)]";

export function Palette() {
  const steps = tokens.palette.rampSteps;
  const ramp = tokens.palette.ramp as Record<string, string>;
  return (
    <Page title="Palette">
      <div className="space-y-1.5">
        <div className={`grid ${PALETTE_GRID} gap-1.5 text-ink-faint text-tiny`}>
          <span />
          {steps.map((s) => (
            <span key={s} className="text-center">
              {s}
            </span>
          ))}
        </div>
        {["orange", ...hues.filter((h) => h !== "orange")].map((h) => (
          <div key={h} className={`grid ${PALETTE_GRID} items-center gap-1.5${h === "orange" ? " border-app-line mb-3 border-b pb-3" : ""}`}>
            <span className="text-sm font-medium">{h === "orange" ? "tangi" : h}</span>
            {steps.map((s) => (
              <CopySwatch key={s} name={`${h}-${s}`} hex={ramp[`${h}-${s}`]} dark={s >= 500 || (h === "orange" && s === 400)} label={h === "orange" ? ({ 400: "brand", 500: "accent" } as Record<number, string>)[s] : undefined} />
            ))}
          </div>
        ))}
      </div>

      <AppIconColours />
      <IllustrationColours />
    </Page>
  );
}

/** The pill in each palette colour, the same recipe as the badge: lives on Chips & pills. */
export function ColourTags() {
  return (
    <Example title="Pill colours" use="The colours a pill can be. The orange one matches the badge in the Tangi theme.">
      <BothThemes>
        <div className="flex flex-wrap gap-2">
          {hues.map((h) => (
            <Chip key={h} tone={h}>
              {h}
            </Chip>
          ))}
        </div>
      </BothThemes>
    </Example>
  );
}
