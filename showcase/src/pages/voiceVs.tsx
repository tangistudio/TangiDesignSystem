import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { tokens } from "@tangi/design/tokens";
import {
  Button,
  Check,
  Chip,
  EmptyState,
  FeelingPill,
  LayoutTile,
  LayoutTiles,
  Microphone,
  PageHeader,
  PausePill,
  Picked,
  Segmented,
  SettingsGroup,
  SettingsRow,
  Sparkle,
  Switch,
  ThemeTile,
  ThemeTiles,
  Table,
  Toast,
} from "@tangi/design/react";
import { Icon, SmileIcon, HourglassIcon, FileImportIcon, Copy01Icon } from "@tangi/design/icons";
import { ArrowRight, Avatar, Folder, OptionCheck, Plus, Trash } from "@tangi/design/react";
import { Icon as HIcon, AudioWave01Icon, AiVoiceIcon, Archive02Icon } from "@tangi/design/icons";
import { Page, Section } from "../ui";
import data from "../voice-vs/colours.json";

/** Temporary (Nov 18): Voice's colours and pieces next to the design system's, so Sepideh can pick which wins.
 *  Picks save to proposals/voice-vs-picks.json (the showcase dev server writes it). Delete with voice-vs/ after. */

type Mode = "light" | "dark";
type Snap = { theme: string; mode: Mode; greys: string; tokens: Record<string, string> };
type Pick = "voice" | "ds" | "accent" | "deeper" | "two";

const SNAPS = data.snapshots as Snap[];
const snap = (theme: string, mode: Mode, greys = "soft") => SNAPS.find((s) => s.theme === theme && s.mode === mode && s.greys === greys)!;
const DS_NAMES = Object.keys(tokens.color.light);

/** Voice's value for a design-system token name, from a live snapshot. */
function voiceValue(t: Record<string, string>, n: string) {
  if (n === "row-hover") return t["--row-hover"] ?? t["--tangi-row-hover"];
  if (n === "row-selected") return t["--tangi-row-selected"] ?? t["--row-selected"];
  return t[`--color-${n}`] ?? t[`--tangi-${n}`];
}
/** Inline vars that make a panel draw with Voice's colours. */
function voiceVars(t: Record<string, string>) {
  const v: Record<string, string> = {};
  for (const n of DS_NAMES) {
    const x = voiceValue(t, n);
    if (x) v[`--tangi-${n}`] = x;
  }
  return v as CSSProperties;
}

const DIFF: Record<Mode, { token: string; designSystem: string; voice: string; same: boolean }[]> = data.classicVsDesignSystem as never;

// ---------- picks ----------
const KEY = "tangi-showcase:voice-vs";
function usePicks() {
  const [picks, setPicks] = useState<Record<string, Pick>>(() => JSON.parse(localStorage.getItem(KEY) ?? "{}"));
  const [saved, setSaved] = useState<string>();
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(picks)), [picks]);
  const set = (ids: string[], p: Pick) => setPicks((o) => ({ ...o, ...Object.fromEntries(ids.map((i) => [i, p])) }));
  const save = async (rows: Row[]) => {
    const body = rows.map((r) => ({ id: r.id, group: r.group, title: r.title, pick: picks[r.id] ?? "voice", tokens: r.tokens ?? [] }));
    const res = await fetch("/__voice-vs-picks", { method: "POST", body: JSON.stringify({ savedAt: new Date().toISOString(), picks: body }, null, 2) }).catch(() => null);
    setSaved(res?.ok ? "Saved" : "Couldn't save. Is the showcase running with pnpm dev?");
    window.setTimeout(() => setSaved(undefined), 2500);
  };
  return { picks, set, save, saved };
}

// ---------- side-by-side frames ----------
function Frame({ who, mode, vars, children }: { who: string; mode: Mode; vars?: CSSProperties; children: ReactNode }) {
  return (
    <div className={`tangi-${mode} bg-app text-ink border-app-line rounded-2xl border p-4`} style={vars}>
      <div className="tg-label mb-3">
        {who} · {mode === "light" ? "Light" : "Dark"}
      </div>
      {children}
    </div>
  );
}
/** A proposed hover: a light see-through wash of the accent, a step lighter than selected (15% / 18%), so it follows
 *  the colour theme too. Shown in Tangi and in Blue so the theme-following is visible. */
const ACCENT_HOVER: Record<Mode, number> = { light: 7, dark: 9 };
const accentHoverVars = (m: Mode, accent?: string) =>
  ({ "--tangi-app-hover": `color-mix(in srgb, var(--tangi-accent) ${ACCENT_HOVER[m]}%, transparent)`, ...(accent ? { "--tangi-accent": accent } : {}) }) as CSSProperties;
function AccentHover({ children }: { children: ReactNode }) {
  const blue = (m: Mode) => voiceValue(snap("blue", m).tokens, "accent");
  return (
    <div className="mt-2 grid gap-2 md:grid-cols-2">
      {(["light", "dark"] as Mode[]).flatMap((m) => [
        <Frame key={`a${m}`} who={`Accent wash ${ACCENT_HOVER[m]}% · Tangi`} mode={m} vars={accentHoverVars(m)}>
          {children}
        </Frame>,
        <Frame key={`b${m}`} who={`Accent wash ${ACCENT_HOVER[m]}% · Blue theme`} mode={m} vars={accentHoverVars(m, blue(m))}>
          {children}
        </Frame>,
      ])}
    </div>
  );
}

/** The same preview drawn with Voice's colours and with the design system's, in light and dark. */
function Twice({ children, theme = "classic" }: { children: ReactNode; theme?: string }) {
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {(["light", "dark"] as Mode[]).flatMap((m) => [
        <Frame key={`v${m}`} who="Voice" mode={m} vars={voiceVars(snap(theme, m).tokens)}>
          {children}
        </Frame>,
        <Frame key={`d${m}`} who="Design system" mode={m}>
          {children}
        </Frame>,
      ])}
    </div>
  );
}

function Hex({ v }: { v: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-tiny">
      <span className="ds-checker inline-block size-4 rounded" style={{ background: v, boxShadow: "inset 0 0 0 1px var(--tangi-app-line)" }} />
      {v.toUpperCase()}
    </span>
  );
}
/** Voice's and the design system's value for each token, both modes. */
function Values({ names }: { names: string[] }) {
  return (
    <div className="mt-3 grid gap-x-6 gap-y-1 text-xs sm:grid-cols-[auto_1fr_1fr]">
      <span />
      <span className="text-ink-faint">Voice</span>
      <span className="text-ink-faint">Design system</span>
      {names.flatMap((n) =>
        (["light", "dark"] as Mode[]).map((m) => {
          const d = DIFF[m].find((x) => x.token === n);
          if (!d) return null;
          return (
            <div key={n + m} className="contents">
              <span className={d.same ? "text-ink-faint" : "font-medium"}>
                {n} <span className="text-ink-faint">{m}</span>
              </span>
              <Hex v={d.voice} />
              <Hex v={d.designSystem} />
            </div>
          );
        }),
      )}
    </div>
  );
}

// ---------- previews ----------
const TextPreview = () => (
  <div className="bg-app-box rounded-xl p-3">
    <div className="text-sm font-medium">Ready sound</div>
    <div className="text-ink-dull text-xs">A little chime when your clip is ready.</div>
    <div className="text-ink-faint mt-1 text-tiny">2 min ago · 12 s</div>
  </div>
);
const HoverPreview = () => (
  <div className="grid gap-2">
    <div className="tg-popover tg-menu" style={{ boxShadow: "none", border: "1px solid var(--tangi-app-line)" }}>
      <div className="tg-menu__item"><span className="tg-menu__gap" /><span className="tg-menu__label">Rename</span></div>
      <div className="tg-menu__item" data-open=""><span className="tg-menu__gap" /><span className="tg-menu__label">Duplicate (hover)</span></div>
    </div>
    <div className="tg-option" data-highlighted="">Serena (hover on the page)</div>
  </div>
);
const SelectedPreview = () => (
  <div className="grid gap-2">
    <nav>
      <a className="tg-nav-item" aria-current="page"><Microphone /> Speak</a>
      <a className="tg-nav-item"><Sparkle /> Voices</a>
    </nav>
    <div className="bg-app-box rounded-xl p-1">
      <div className="tg-option" data-selected="">
        <span className="tg-option__label">Pear</span>
        <Picked />
      </div>
    </div>
  </div>
);
const PressedPreview = () => (
  <div className="flex gap-2">
    <span className="tg-button tg-button--secondary" style={{ background: "var(--tangi-app-active)" }}>Make clip (pressed)</span>
  </div>
);
const RowSelectedPreview = () => (
  <div className="bg-app-box rounded-xl p-1">
    <div className="tg-option" style={{ background: "var(--tangi-row-selected)" }}>
      <span className="tg-option__label">Best quality</span>
      <Picked />
    </div>
    <div className="tg-option">Quick</div>
  </div>
);
const SuccessPreview = () => (
  <div className="grid gap-2">
    <Toast kind="success">Saved to your Mac</Toast>
    <span className="flex items-center gap-1.5 text-sm" style={{ color: "var(--tangi-status-success)" }}>
      <Check /> Ready
    </span>
  </div>
);
const ErrorPreview = () => (
  <div className="grid gap-2">
    <Toast kind="error">Couldn't save the clip</Toast>
    <span className="text-sm" style={{ color: "var(--tangi-status-error)" }}>That name is taken.</span>
  </div>
);

/** Status options from the palette: one or two steps stronger than the soft green and red (light 600/700, dark 400/300). */
const STRONGER: Record<"one" | "two", Record<Mode, CSSProperties>> = {
  one: {
    light: { "--tangi-status-success": "var(--tangi-green-600)", "--tangi-status-error": "var(--tangi-red-600)" } as CSSProperties,
    dark: { "--tangi-status-success": "var(--tangi-green-400)", "--tangi-status-error": "var(--tangi-red-400)" } as CSSProperties,
  },
  two: {
    light: { "--tangi-status-success": "var(--tangi-green-700)", "--tangi-status-error": "var(--tangi-red-700)" } as CSSProperties,
    dark: { "--tangi-status-success": "var(--tangi-green-300)", "--tangi-status-error": "var(--tangi-red-300)" } as CSSProperties,
  },
};
function Thrice({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-2 md:grid-cols-3">
      {(["light", "dark"] as Mode[]).flatMap((m) => [
        <Frame key={`v${m}`} who="Voice (not from the palette)" mode={m} vars={voiceVars(snap("classic", m).tokens)}>{children}</Frame>,
        <Frame key={`o${m}`} who="Palette, one step stronger" mode={m} vars={STRONGER.one[m]}>{children}</Frame>,
        <Frame key={`t${m}`} who="Palette, two steps stronger" mode={m} vars={STRONGER.two[m]}>{children}</Frame>,
      ])}
    </div>
  );
}

/** Floating things in dark mode: a black shadow barely shows on a near-black page. */
const DarkMenu = ({ style }: { style?: CSSProperties }) => (
  <div className="tg-popover tg-menu" style={{ width: 200, animation: "none", ...style }}>
    <div className="tg-menu__item" data-open=""><span className="tg-menu__media"><Icon icon={Copy01Icon} /></span><span className="tg-menu__label">Copy text</span></div>
    <div className="tg-menu__item" data-danger=""><span className="tg-menu__media"><Trash /></span><span className="tg-menu__label">Delete</span></div>
  </div>
);
const DarkShadows = () => (
  <div className="grid gap-2 md:grid-cols-3">
    <Frame who="Now: a black shadow" mode="dark"><div className="py-6"><DarkMenu /></div></Frame>
    <Frame who="A thin light edge" mode="dark"><div className="py-6"><DarkMenu style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.08), 0 24px 48px -24px rgba(0,0,0,0.6), 0 2px 10px -4px rgba(0,0,0,0.4)" }} /></div></Frame>
    <Frame who="A lighter surface and the edge" mode="dark"><div className="py-6"><DarkMenu style={{ background: "var(--tangi-app-light-box)", boxShadow: "0 0 0 1px rgba(255,255,255,0.08), 0 24px 48px -24px rgba(0,0,0,0.6), 0 2px 10px -4px rgba(0,0,0,0.4)" }} /></div></Frame>
  </div>
);

/** Card hover: Voice's Ryan card three ways. Hover a card (or see the second one, shown hovered). */
const VOICE_CARD_HOVER: Record<string, Record<Mode, string>> = {
  voice: { light: "#F1ECE4", dark: "#3A3533" },
  ds: { light: "color-mix(in srgb, var(--tangi-ink) 6%, var(--tangi-app-box))", dark: "color-mix(in srgb, var(--tangi-ink) 8%, var(--tangi-app-box))" },
  accent: { light: "color-mix(in srgb, var(--tangi-accent) 7%, var(--tangi-app-box))", dark: "color-mix(in srgb, var(--tangi-accent) 9%, var(--tangi-app-box))" },
};
function VoiceCard({ hover, mode, forced }: { hover: string; mode: Mode; forced?: boolean }) {
  const [on, setOn] = useState(false);
  const lit = on || forced;
  return (
    <div
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      className="flex items-center gap-3 rounded-card p-3"
      style={{ background: lit ? VOICE_CARD_HOVER[hover][mode] : "var(--tangi-app-box)", transition: "background-color var(--tangi-motion-base) var(--tangi-motion-ease)" }}
    >
      <Avatar src="/avatars/pear.svg" kind="fruit" size={40} />
      <div className="min-w-0 flex-1 text-sm">
        <div className="font-medium">Ryan</div>
        <div className="text-ink-dull truncate">Dynamic, with real rhythm</div>
        <div className="text-ink-faint truncate">English · Male</div>
      </div>
      {lit && <Button size="sm">Use</Button>}
    </div>
  );
}
const CardHover = () => (
  <div className="grid gap-2 md:grid-cols-3">
    {(["light", "dark"] as Mode[]).flatMap((m) =>
      ([["voice", "Voice today: solid beige"], ["ds", "Design system: a wash of ink"], ["accent", "A light wash of the accent"]] as const).map(([k, who]) => (
        <Frame key={k + m} who={who} mode={m}>
          <div className="grid gap-2">
            <VoiceCard hover={k} mode={m} forced />
            <VoiceCard hover={k} mode={m} />
          </div>
        </Frame>
      )),
    )}
  </div>
);

/** Suggestion: the icon of whatever is picked turns the theme colour, everywhere you pick something. Click around. */
function PickedIcons() {
  const [on, setOn] = useState(true);
  const [blue, setBlue] = useState(false);
  const [page, setPage] = useState("Voices");
  const [row, setRow] = useState("Best quality");
  const nav: [string, typeof AudioWave01Icon][] = [["Speak", AudioWave01Icon], ["Voices", AiVoiceIcon], ["Projects", Archive02Icon]];
  const tint = (picked: boolean) => (on && picked ? { color: "var(--tangi-accent)" } : undefined);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented<string> label="Icon" value={on ? "on" : "off"} onChange={(v) => setOn(v === "on")} options={[{ value: "off", label: "Icon stays ink" }, { value: "on", label: "Picked icon in the theme colour" }]} />
        <Segmented<string> label="Theme" value={blue ? "blue" : "tangi"} onChange={(v) => setBlue(v === "blue")} options={[{ value: "tangi", label: "Tangi" }, { value: "blue", label: "Blue theme" }]} />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {(["light", "dark"] as Mode[]).map((m) => (
          <Frame key={m} who="Click to pick" mode={m} vars={blue ? ({ "--tangi-accent": voiceValue(snap("blue", m).tokens, "accent") } as CSSProperties) : undefined}>
            <div className="grid gap-3">
              <nav className="flex gap-1">
                {nav.map(([n, I]) => (
                  <a key={n} className="tg-nav-item" aria-current={page === n ? "page" : undefined} onClick={() => setPage(n)}>
                    <HIcon icon={I} style={tint(page === n)} /> {n}
                  </a>
                ))}
              </nav>
              <div className="bg-app-box rounded-xl p-1">
                {[["Best quality", Sparkle], ["Quick", Folder]].map(([n, I]) => {
                  const C = I as typeof Sparkle;
                  return (
                    <div key={n as string} className="tg-option" data-selected={row === n ? "" : undefined} onClick={() => setRow(n as string)} style={{ cursor: "pointer" }}>
                      <span style={{ display: "inline-flex", ...tint(row === n) }}><C /></span>
                      <span className="tg-option__label">{n as string}</span>
                      {row === n && <Picked />}
                    </div>
                  );
                })}
              </div>
            </div>
          </Frame>
        ))}
      </div>
    </div>
  );
}

// ---------- themes ----------
const THEMES = ["classic", "blue", "teal", "green", "amber", "red", "pink", "purple", "stone", "cocoa"];
const NAME = (t: string) => (t === "classic" ? "Tangi" : t[0].toUpperCase() + t.slice(1));
function ThemeMini({ s, label }: { s: Snap; label: string }) {
  const t = s.tokens;
  const c = (n: string) => voiceValue(t, n);
  return (
    <div className="grid gap-1.5">
      <div className="rounded-xl p-2" style={{ background: c("app"), color: c("ink") }}>
        <div className="mb-1.5 flex min-w-0 items-center gap-1.5 overflow-hidden">
          <span className="rounded-md px-2 py-0.5 text-tiny" style={{ background: c("app-selected") }}>Speak</span>
          <span className="rounded-md px-2 py-0.5 text-tiny" style={{ background: c("app-hover") }}>Voices</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg p-1.5" style={{ background: c("app-box"), boxShadow: `inset 0 0 0 1px ${c("app-line")}` }}>
          <span className="size-3 rounded-full" style={{ background: c("accent") }} />
          <span className="h-1.5 flex-1 rounded-full" style={{ background: c("app-line") }} />
          <span className="h-3 w-6 rounded-full" style={{ background: c("accent") }} />
        </div>
      </div>
      <div className="text-ink-dull text-center text-xs">{label}</div>
    </div>
  );
}
const ThemesPreview = () => (
  <div className="grid gap-4">
    {(["light", "dark"] as Mode[]).map((m) => (
      <div key={m}>
        <div className="tg-label mb-2">{m === "light" ? "Day" : "Night"}</div>
        <div className="grid grid-cols-5 gap-2">
          {THEMES.map((t) => (
            <ThemeMini key={t} s={snap(t, m)} label={NAME(t)} />
          ))}
        </div>
      </div>
    ))}
  </div>
);
const GreysPreview = () => (
  <div className="grid gap-4">
    {(["light", "dark"] as Mode[]).map((m) => (
      <div key={m}>
        <div className="tg-label mb-2">Cocoa · {m === "light" ? "Day" : "Night"}</div>
        <div className="grid grid-cols-4 gap-2">
          {["neutral", "hint", "soft", "warm"].map((g) => (
            <ThemeMini key={g} s={snap("cocoa", m, g)} label={g === "soft" ? "Soft (yours)" : g[0].toUpperCase() + g.slice(1)} />
          ))}
        </div>
      </div>
    ))}
  </div>
);

// ---------- components: Voice's live crops next to the package ----------
const CROPS = import.meta.glob("../voice-vs/shots/*.jpg", { query: "?url", import: "default", eager: true }) as Record<string, string>;
const MANIFEST = import.meta.glob("../voice-vs/shots/manifest.json", { import: "default", eager: true }) as Record<string, { id: string; label: string; light: string | null; dark: string | null; note?: string; cssWidth?: number }[]>;
const crops = Object.values(MANIFEST)[0] ?? [];
const crop = (f: string | null) => (f ? CROPS[`../voice-vs/shots/${f}`] : undefined);

const PACKAGE: Record<string, ReactNode> = {
  buttons: (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="icon-lg" aria-label="Add a feeling"><Icon icon={SmileIcon} /></Button>
      <Button size="icon-lg" aria-label="Add a pause"><Icon icon={HourglassIcon} /></Button>
      <Button variant="primary">Make clip <ArrowRight /></Button>
    </div>
  ),
  "picker-trigger": (
    <div className="flex flex-wrap gap-2">
      {["Serena", "Feelings", "English"].map((l) => (
        <span key={l} className="tg-button tg-button--outline">{l} ⌄</span>
      ))}
    </div>
  ),
  "picker-open": <HoverPreview />,
  menu: (
    <div className="tg-popover tg-menu" style={{ width: 200, animation: "none" }}>
      <div className="tg-menu__item" data-open=""><span className="tg-menu__media"><Icon icon={Copy01Icon} /></span><span className="tg-menu__label">Copy text</span></div>
      <div className="tg-menu__item" data-danger=""><span className="tg-menu__media"><Trash /></span><span className="tg-menu__label">Delete</span></div>
    </div>
  ),
  "list-hover": <HoverPreview />,
  rail: <SelectedPreview />,
  "settings-row": (
    <SettingsGroup title="Microphone">
      <SettingsRow label="Clean up noise and echo" hint="Turns down fans, hiss and room echo.">
        <Switch defaultChecked readOnly />
      </SettingsRow>
    </SettingsGroup>
  ),
  "theme-tiles": (
    <div className="grid gap-3">
      <ThemeTiles>
        <ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent-bright)" }} selected />
        <ThemeTile name="Blue" colors={{ strong: "var(--tangi-blue)" }} />
        <ThemeTile name="Teal" colors={{ strong: "var(--tangi-teal)" }} />
      </ThemeTiles>
      <LayoutTiles>
        <LayoutTile kind="side" selected />
        <LayoutTile kind="top" />
      </LayoutTiles>
    </div>
  ),
  "page-header": <PageHeader title="Settings" description="How Tangi Voice looks, listens and speaks." />,
  tooltip: <span className="tg-tip" style={{ position: "static" }}>Add a feeling</span>,
  "toast-success": <Toast kind="success">Saved to your Mac</Toast>,
  "toast-problem": (
    <Toast kind="error" action={{ label: "Try again", onClick: () => {} }} onClose={() => {}}>
      Couldn't save the clip. Your Mac is full.
    </Toast>
  ),
  "buttons-secondary": (
    <div className="flex gap-2">
      <Button><Icon icon={FileImportIcon} /> Import</Button>
      <Button variant="primary"><Plus /> New project</Button>
    </div>
  ),
  pills: (
    <p className="text-sm">
      Welcome back. <PausePill seconds={1} /> Today is <FeelingPill emoji="😂" word="laugh" /> fun.
    </p>
  ),
  "empty-state": <EmptyState title="No projects yet">Make one to keep long scripts together.</EmptyState>,
  confirm: (
    <div className="tg-confirm__card" data-wide="" style={{ position: "static", boxShadow: "none", border: "1px solid var(--tangi-app-line)" }}>
      <h2 className="tg-confirm__title">Delete all your data?</h2>
      <p className="tg-confirm__body">Your voices, recordings, history and projects are removed from this Mac. No undo.</p>
      <div className="tg-confirm__extra">
        <OptionCheck checked={false} onChange={() => {}} title="Also remove the voice models" hint="43.3 GB. They download again when needed." />
      </div>
      <div className="tg-confirm__actions">
        <Button>Keep it</Button>
        <Button variant="danger">Delete everything</Button>
      </div>
    </div>
  ),
};

/** Each crop at its real on-screen width (cssWidth from the capture), the same size as the live parts beside it. */
function ActualSize({ src, width }: { src: string; width?: number }) {
  return <img src={src} alt="" style={{ width, maxWidth: "100%" }} className="block rounded-lg" />;
}

function CropPair({ id }: { id: string }) {
  const c = crops.find((x) => x.id === id);
  if (!c) return null;
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {(["light", "dark"] as Mode[]).flatMap((m) => [
        <div key={`v${m}`} className={`tangi-${m} bg-app border-app-line rounded-2xl border p-4`}>
          <div className="tg-label mb-3">Voice · {m === "light" ? "Light" : "Dark"}</div>
          {crop(c[m]) ? <ActualSize src={crop(c[m])!} width={c.cssWidth} /> : <div className="text-ink-faint text-xs">No picture</div>}
        </div>,
        <Frame key={`d${m}`} who="Design system" mode={m}>
          {PACKAGE[id] ?? <div className="text-ink-faint text-xs">Not in the design system yet.</div>}
        </Frame>,
      ])}
    </div>
  );
}

// ---------- rows ----------
type Row = { id: string; group: string; title: string; note: string; tokens?: string[]; show: ReactNode; isNew?: boolean };

/** Decided on Nov 21; kept out of the page. Saved in proposals/voice-vs-picks.json. */
const DECIDED: [string, string][] = [
  ["Text", "Design system"],
  ["Hover", "A light wash of the accent (7% light, 9% dark)"],
  ["Selected, pressed, picked row", "Design system"],
  ["Success and problem colours", "The palette's green and red, one step stronger"],
  ["Menus, pickers, dialogs, toasts in dark", "A lighter surface with a thin light edge"],
  ["Colour themes and grey tones", "Add to the design system"],
  ["Buttons, secondary button, menu", "Design system"],
  ["Picker triggers", "Voice: outline pills with Voice's arrow"],
  ["Voice picker", "Voice: two-line rows with a picture, added to the design system's menus"],
  ["Settings group", "Voice: rows can have two lines (a hint) and any control on the right"],
  ["Theme and layout tiles", "Voice's"],
  ["Page header, tooltip, toasts, script pills", "Design system. Tooltips always centred over their button; toasts keep their action and ×"],
  ["Empty pages", "Neither: new doodle-outline illustrations per app, designed by Sepideh"],
  ["Picked icons", "The picked thing's icon turns the theme colour, everywhere (nav, picker rows, tabs)"],
  ["Top navigation", "Fully round items, like buttons"],
  ["Card hover", "Accent wash, 2 steps (10% light, 12% dark)"],
  ["Confirm dialog", "Voice's look with the menu's shadow (and the lighter surface in dark)"],
  ["Corners", "All round: every control you click or type in is fully round; cards, menus, dialogs, tiles stay 24 px"],
];
const DONE = new Set(["confirm", "picker-trigger", "picker-open", "buttons", "buttons-secondary", "menu", "settings-row", "theme-tiles", "page-header", "tooltip", "toast-success", "toast-problem", "pills", "empty-state", "list-hover", "rail"]);

const ROWS: Row[] = [
  ...crops.filter((c) => !DONE.has(c.id)).map((c) => ({ id: `c-${c.id}`, group: "Components", title: c.label, note: c.note ?? "", show: <CropPair id={c.id} /> })),
];
const GROUPS = [...new Set(ROWS.map((r) => r.group))];

function PickSwitch({ value, onChange, isNew, extra }: { value: Pick; onChange: (p: Pick) => void; isNew?: boolean; extra?: string }) {
  return (
    <Segmented<Pick>
      label="Which one"
      value={value}
      onChange={onChange}
      options={[
        { value: "voice", label: "Voice" },
        ...(extra === "status"
          ? [
              { value: "deeper" as Pick, label: "One step stronger" },
              { value: "two" as Pick, label: "Two steps stronger" },
            ]
          : [{ value: "ds" as Pick, label: isNew ? "Leave out" : "Design system" }]),
      ]}
    />
  );
}

export function VoiceVs() {
  const { picks, set, save, saved } = usePicks();
  const voiceCount = ROWS.filter((r) => (picks[r.id] ?? "voice") === "voice").length;
  return (
    <Page title="Voice vs design system" intro="Where Tangi Voice and the design system differ. Pick one for each. Temporary.">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-ink-dull text-sm">
          {voiceCount} Voice · {ROWS.length - voiceCount} design system
        </span>
        <Button variant="primary" onClick={() => save(ROWS)}>
          <Check /> Save my picks
        </Button>
        {saved && <span className="text-ink-dull text-sm">{saved}</span>}
      </div>
      <Section title="Decided">
        <Table label="Decided" rowKey={(r) => r[0]} rows={DECIDED} columns={[{ key: "what", label: "What", width: 260, render: (r: [string, string]) => r[0] }, { key: "pick", label: "Pick", wrap: true, render: (r: [string, string]) => r[1] }]} />
      </Section>
      {GROUPS.map((g) => {
        const rows = ROWS.filter((r) => r.group === g);
        const all = rows.every((r) => (picks[r.id] ?? "voice") === "voice") ? "voice" : rows.every((r) => picks[r.id] === "ds") ? "ds" : undefined;
        return (
          <Section
            key={g}
            title={g}
            actions={
              <div className="flex items-center gap-2">
                <span className="text-ink-faint text-xs">All of {g.toLowerCase()}</span>
                <Segmented<string>
                  label={`All of ${g}`}
                  value={all ?? "mixed"}
                  onChange={(v) => v !== "mixed" && set(rows.map((r) => r.id), v as Pick)}
                  options={[
                    { value: "voice", label: "Voice" },
                    { value: "ds", label: g === "Themes" ? "Leave out" : "Design system" },
                  ]}
                />
              </div>
            }
          >
            <div className="grid gap-4">
              {rows.map((r) => {
                const differs = r.tokens?.some((n) => (["light", "dark"] as Mode[]).some((m) => DIFF[m].find((x) => x.token === n && !x.same)));
                return (
                  <div key={r.id} className="bg-app-box rounded-card p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 font-medium">
                          {r.title}
                          {r.isNew && <Chip tone="blue">New</Chip>}
                          {differs && <Chip tone="amber">Differs</Chip>}
                        </div>
                        <div className="text-ink-dull text-sm">{r.note}</div>
                      </div>
                      <PickSwitch value={picks[r.id] ?? "voice"} onChange={(p) => set([r.id], p)} isNew={r.isNew} extra={r.group === "Status" ? "status" : undefined} />
                    </div>
                    {r.group === "Status" ? <Thrice>{r.show}</Thrice> : r.group === "Components" || r.isNew ? r.show : <Twice>{r.show}</Twice>}
                    {r.tokens && r.group !== "Status" && <Values names={r.tokens} />}
                  </div>
                );
              })}
            </div>
          </Section>
        );
      })}
      <Section title="Every colour that differs" intro="Tangi classic, light and dark. All other colours already match.">
        <div className="bg-app-box rounded-card p-5">
          <Values names={[...new Set((["light", "dark"] as Mode[]).flatMap((m) => DIFF[m].filter((d) => !d.same).map((d) => d.token)))]} />
        </div>
      </Section>
    </Page>
  );
}
