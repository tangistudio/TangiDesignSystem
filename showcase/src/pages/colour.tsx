import { tokens } from "@tangi/design/tokens";
import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, Checkbox, Chip, Copy, LayoutTile, Microphone, Progress, Switch, ThemeTile, ThemeTiles, Tile, Tooltip, type Tone } from "@tangi/design/react";
import { BothThemes, Page, Section, Swatch, colorNames, meta } from "../ui";

const hues = Object.keys(tokens.palette.hues) as Tone[];
const group = (g: string) => colorNames.filter((n) => meta(n)?.group === g);

function Hex({ v }: { v: string }) {
  return <span className="text-tiny font-mono opacity-70">{v.toUpperCase()}</span>;
}

/** A colour as a ds-card (the same card as the Interface swatches): the colour fills the stage; hover shows a copy
 *  icon and the value; click copies. */
function ColourCard({ name, use, value }: { name: string; use: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const hex = value.toUpperCase();
  return (
    <div className="ds-card">
      <Tooltip label={hex} style={{ display: "block" }}>
        <button
          type="button"
          aria-label={`Copy ${name} ${hex}`}
          onClick={() => navigator.clipboard?.writeText(hex).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1200)))}
          className="ds-card__stage group relative flex h-28 w-full cursor-pointer"
          style={{ background: value, color: "#fff" }}
        >
          <span className={`absolute top-3 right-3 transition-opacity ${copied ? "opacity-100" : "opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90"}`}>
            {copied ? <Check /> : <Copy />}
          </span>
        </button>
      </Tooltip>
      <div className="ds-card__body text-sm">
        <div className="font-medium">{name}</div>
        <div className="text-ink-dull mt-1 text-xs">{use}</div>
      </div>
    </div>
  );
}

/** Where a colour shows up, in the same card. */
function InUse({ name, use, children }: { name: string; use: string; children: ReactNode }) {
  return (
    <div className="ds-card">
      <div className="ds-card__stage h-28">
        <div className="flex h-full flex-nowrap items-center justify-center gap-5 px-4">{children}</div>
      </div>
      <div className="ds-card__body text-sm">
        <div className="font-medium">{name}</div>
        <div className="text-ink-dull mt-1 text-xs">{use}</div>
      </div>
    </div>
  );
}

export function Brand() {
  return (
    <Page title="Brand">
      <Section title="Brand" intro="Tangerine, for decoration: illustrations, the little drawings in tiles, splash screens.">
        <div className="grid gap-3 sm:grid-cols-2">
          <ColourCard name="Tangerine" use="The brand colour. Never for words or controls." value={tokens.color.light["accent-bright"]} />
          <InUse name="In use" use="The Tangi tile's swatch and the dots in the drawings.">
            <div className="grid w-24">
              <ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent-bright)" }} />
            </div>
            <div className="grid w-32">
              <LayoutTile kind="floatie" />
            </div>
          </InUse>
        </div>
      </Section>

      <Section title="Accent" intro="A deeper tangerine for what people must see: ticks, toggles, progress, icons and the ring on a pick.">
        <div className="grid gap-3 sm:grid-cols-2">
          <ColourCard name="Deep tangerine" use="The accent. Ticks, toggles, progress and icons." value={tokens.color.light.accent} />
          <InUse name="In use" use="Checkbox, switch, progress and an icon well.">
            <Checkbox defaultChecked aria-label="Picked" />
            <Switch defaultChecked aria-label="On" />
            <div className="w-24">
              <Progress value={0.6} label="Progress" text={null} />
            </div>
            <Tile icon={Microphone} label="Record" />
          </InUse>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["Hover", "accent-faint"],
              ["Pressed", "accent-deep"],
            ] as const
          ).map(([label, t]) => (
            <div key={t} className="border-app-line flex items-center gap-3 rounded-2xl border p-3">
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
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["Light", tokens.color.light.app],
              ["Dark", tokens.color.dark.app],
            ] as const
          ).map(([name, v]) => (
            <div key={name} className="ds-card">
              <div className={`ds-card__stage ${name === "Light" ? "tangi-light" : "tangi-dark"} h-16`} />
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
