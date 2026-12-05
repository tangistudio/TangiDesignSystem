import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Button, Chip, Count, MagnifyingGlass, Moon, Notice, Popover, Segmented, Sparkle, Sun, Switch, TitleTips, Toast, Toaster, useTheme } from "@tangi/design/react";
import {
  Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  ComputerTerminal01Icon,
  CursorPointer01Icon,
  DashboardSquare01Icon,
  GridIcon,
  Image01Icon,
  InputTextIcon,
  Menu01Icon,
  Notification02Icon,
  Compass01Icon,
  Loading03Icon,
  Message01Icon,
  PaintBoardIcon,
  ShapesIcon,
  BookOpen01Icon,
  TaskDaily01Icon,
  type IconData,
} from "@tangi/design/icons";
import { tokens } from "@tangi/design/tokens";
import * as C1 from "../../src/react/components";
import * as C2 from "../../src/react/controls";
import * as C3 from "../../src/react/confirm";
import * as C4 from "../../src/react/tooltip";
import * as C5 from "../../src/react/picker";
import * as C6 from "../../src/react/toast";
import * as C7 from "../../src/react/extras";
import * as C8 from "../../src/react/overlay";
import * as C9 from "../../src/react/more";
import * as C10 from "../../src/react/tools";
import { Motion, Shape, Type } from "./pages/foundations";
import { Interface, Palette } from "./pages/colour";
import { BoardPage, Buttons, Cards, Chips, CopyFieldExample, Dialogs, Inputs, KeysExample, Lists, Navigation, NoticeExample, PageHeaderExample, Pickers, ProgressPage, SoundExamples, SpeechBubbleExample, Tooltips } from "./pages/components";
import { Page as DocPage } from "./ui";
import { Brand as BrandPage } from "./pages/brand";
import { Mascot } from "./pages/mascot";
import { AppIcons } from "./pages/appIcons";
import { Cast } from "./pages/cast";
import { Words } from "./pages/words";
import { Toasts } from "./pages/toasts";
import { CodePage, DensityPage, GrowTextExample, Loading, Menus, SettingsRowsExample, SplitsPage, TablesPage, ToolbarsPage, TreePage, WorkbenchPage } from "./pages/more";
import { ExampleCard, GetStarted, PRINCIPLES, PRINCIPLES_LINE, TRUTH, TRUTH_LINE } from "./pages/docs";
import { Changes } from "./pages/changes";
import { AuditBadge, TAG_LABEL, pageFindings, pageTags, useAudit, type Tag } from "./audit";
import { Illustrations } from "./pages/illustrations";
import { VoiceCheck } from "./pages/voiceCheck";
import { applyShowcaseTheme } from "./ui";

applyShowcaseTheme();

import { PENDING, Review } from "./pages/review";
import { Apps, DRIFTING } from "./pages/apps";
import APPS from "../../scripts/apps.json";
import { shown } from "./hidden";

/** "Voice, Flags, Cue and Studio", from scripts/apps.json so it never goes out of date (apps on hold left out). */
const APP_NAMES = ((n: string[]) => (n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : n[0] ?? ""))(
  APPS.filter((a) => shown(a.name)).map((a) => a.name.replace(/^Tangi /, "").replace(/ \(.*\)$/, "")),
);
import { AppFramePage, PickTilesPage, PillsPage, RailPage, RecordingBarsExample, RichMenusPage, ScriptBoxExample, TangiCardExample, WalkthroughPage } from "./pages/pieces";
import { ShortcutsPage, ToastsAcrossApps } from "./pages/catalog";
import dsIcon from "../../assets/app-icons/tangi-design-system.png";

const Icons = lazy(() => import("./pages/icons"));

type Leaf = { id: string; label: string; page: ComponentType };
/** A category in the menu (and a box on the home page). Opening one shows its pages. */
type Area = { id: string; label: string; blurb: string; icon?: IconData; art?: string; section: Section; pages: Leaf[] };
type Section = "Docs" | "Components" | "Visuals";

const TANGI = "/tangi-small.svg";
/** Several pages shown one after another, as one page. */
const both = (...parts: ComponentType[]): ComponentType => () => (
  <div className="ds-merged">
    {parts.map((P, i) => (
      <P key={i} />
    ))}
  </div>
);
/** A page made of loose examples. */
const page = (title: string, ...parts: ComponentType[]): ComponentType => () => (
  <DocPage title={title}>
    <div className="grid gap-4">
      {parts.map((P, i) => (
        <P key={i} />
      ))}
    </div>
  </DocPage>
);
/** Examples added under the page above them, with no heading of their own. */
const more = (...parts: ComponentType[]): ComponentType => () => (
  <div className="mx-auto -mt-6 grid max-w-5xl gap-4 px-10 pb-10">
    {parts.map((P, i) => (
      <P key={i} />
    ))}
  </div>
);
/** Old addresses that now live on a merged page. */
const MOVED: Record<string, string> = {
  "picture-tiles": "buttons/tiles", script: "inputs/inputs", tabs: "inputs/pickers", "rich-menus": "menus/menus", "inputs/settings": "content/lists", settings: "content/lists",
  "toasts-apps": "messages/toasts", "colour/brand": "brand/brand", rail: "navigation/navigation", pills: "content/chips", little: "messages/notices",
};

const AREAS: Area[] = [
  {
    id: "start",
    section: "Docs",
    label: "Get started",
    blurb: "How to add Tangi to a project and the principles.",
    icon: BookOpen01Icon,
    pages: [{ id: "get-started", label: "Get started", page: GetStarted }],
  },
  {
    id: "colour",
    section: "Docs",
    label: "Colour",
    blurb: "Brand colours, interface roles and the palette.",
    icon: PaintBoardIcon,
    pages: [
      { id: "interface", label: "Interface", page: Interface },
      { id: "palette", label: "Palette", page: Palette },
    ],
  },
  {
    id: "foundations",
    section: "Docs",
    label: "Type, shape & motion",
    blurb: "Text sizes, corners, spacing and how things move.",
    icon: ShapesIcon,
    pages: [
      { id: "type", label: "Type", page: Type },
      { id: "shape", label: "Shape", page: Shape },
      { id: "motion", label: "Motion", page: Motion },
      { id: "shortcuts", label: "Shortcuts", page: ShortcutsPage },
    ],
  },
  { id: "words", section: "Docs", label: "Voice & words", blurb: "How Tangi talks and the words we use.", icon: Message01Icon, pages: [{ id: "words", label: "Voice & words", page: Words }] },
  // Temporary (Nov 17): remove with pages/voiceCheck.tsx and voice-check/ once the issues are fixed.
  { id: "voice-check", section: "Docs", label: "Voice check", blurb: "Issues in Tangi Voice's finished screens. Temporary.", icon: TaskDaily01Icon, pages: [{ id: "voice-check", label: "Voice check", page: VoiceCheck }] },
  { id: "brand", section: "Visuals", label: "Brand", blurb: "How the pieces fit together.", art: "/tangi-mark.svg", pages: [{ id: "brand", label: "Brand", page: BrandPage }] },
  { id: "friends", section: "Visuals", label: "Tangi", blurb: "Tangi and its moves.", art: TANGI, pages: [{ id: "mascot", label: "Tangi", page: Mascot }] },
  {
    id: "illustrations",
    section: "Visuals",
    label: "Illustrations",
    blurb: "Flat friends, clay scenes and drawings.",
    icon: Image01Icon,
    pages: [
      { id: "illustrations", label: "Library", page: Illustrations },
      { id: "cast", label: "Cast (exploring)", page: Cast },
    ],
  },
  {
    id: "icons",
    section: "Visuals",
    label: "Icons",
    blurb: "About 6,000 icons and our app icons.",
    icon: GridIcon,
    pages: [
      { id: "icons", label: "Icons", page: Icons },
      { id: "app-icons", label: "App icons", page: AppIcons },
    ],
  },
  {
    id: "buttons",
    section: "Components",
    label: "Buttons",
    blurb: "Buttons and big choices.",
    icon: CursorPointer01Icon,
    pages: [
      { id: "buttons", label: "Buttons", page: Buttons },
      { id: "tiles", label: "Big choices", page: PickTilesPage },
    ],
  },
  {
    id: "inputs",
    section: "Components",
    label: "Inputs",
    blurb: "Text fields, choices and settings.",
    icon: InputTextIcon,
    pages: [
      { id: "inputs", label: "Text fields", page: both(Inputs, more(GrowTextExample, ScriptBoxExample, CopyFieldExample)) },
      { id: "pickers", label: "Choices", page: Pickers },
    ],
  },
  {
    id: "menus",
    section: "Components",
    label: "Menus",
    blurb: "Menus, menus with pictures and popovers.",
    icon: Menu01Icon,
    pages: [{ id: "menus", label: "Menus & popovers", page: both(Menus, RichMenusPage) }],
  },
  {
    id: "messages",
    section: "Components",
    label: "Messages",
    blurb: "Toasts, notices, dialogs, tooltips and the walkthrough.",
    icon: Notification02Icon,
    pages: [
      { id: "toasts", label: "Toasts", page: both(Toasts, ToastsAcrossApps) },
      { id: "notices", label: "Notices", page: page("Notices", NoticeExample, SpeechBubbleExample) },
      { id: "dialogs", label: "Dialogs", page: Dialogs },
      { id: "tooltip", label: "Tooltips", page: both(Tooltips, page("Key hints", KeysExample)) },
      { id: "walkthrough", label: "Walkthrough", page: WalkthroughPage },
    ],
  },
  {
    id: "navigation",
    section: "Components",
    label: "Navigation",
    blurb: "The sidebar, the icon rail, the app frame and the page header.",
    icon: Compass01Icon,
    pages: [{ id: "navigation", label: "Sidebar & rail", page: both(Navigation, RailPage, AppFramePage, more(PageHeaderExample)) }],
  },
  {
    id: "content",
    section: "Components",
    label: "Content",
    blurb: "Cards, lists, chips and the board.",
    icon: DashboardSquare01Icon,
    pages: [
      { id: "cards", label: "Cards", page: both(Cards, more(TangiCardExample)) },
      { id: "lists", label: "Lists", page: both(Lists, more(SettingsRowsExample)) },
      { id: "chips", label: "Chips & pills", page: both(Chips, PillsPage) },
      { id: "board", label: "Board", page: BoardPage },
    ],
  },
  {
    id: "progress",
    section: "Components",
    label: "Progress",
    blurb: "Progress, sound and loading.",
    icon: Loading03Icon,
    pages: [
      { id: "progress", label: "Progress & sound", page: both(ProgressPage, page("Sound", RecordingBarsExample, SoundExamples)) },
      { id: "loading", label: "Loading", page: Loading },
    ],
  },
  {
    id: "tools",
    section: "Components",
    label: "Tools",
    blurb: "Dense pieces for developer tools like Tangi Tweak.",
    icon: ComputerTerminal01Icon,
    pages: [
      { id: "workbench", label: "Workbench", page: WorkbenchPage },
      { id: "toolbars", label: "Toolbar & status bar", page: ToolbarsPage },
      { id: "tree", label: "Tree", page: TreePage },
      { id: "splits", label: "Split panes", page: SplitsPage },
      { id: "tables", label: "Tables, logs & filters", page: TablesPage },
      { id: "code", label: "Code", page: CodePage },
      { id: "dense", label: "Dense", page: DensityPage },
    ],
  },

];
const SECTIONS: Section[] = ["Docs", "Visuals", "Components"];
const SECTION_ICON: Record<Section, IconData> = { Docs: BookOpen01Icon, Visuals: PaintBoardIcon, Components: CursorPointer01Icon };
const href = (a: Area, p?: Leaf) => `#/${a.id}/${(p ?? a.pages[0]).id}`;
const firstOf = (s: Section) => AREAS.find((a) => a.section === s)!;

type Route = { area: Area; page: Leaf } | null;
/** `#/` is home; `#/colour/palette` opens a page. Old one-part links (`#/palette`, `#/cast`) still work. */
const readRoute = (): Route => {
  let parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (!parts.length) return null;
  const moved = MOVED[parts.join("/")] ?? MOVED[parts[parts.length - 1]];
  if (moved) parts = moved.split("/");
  const area = AREAS.find((a) => a.id === parts[0]);
  if (area) return { area, page: area.pages.find((p) => p.id === parts[1]) ?? area.pages[0] };
  const id = parts[parts.length - 1];
  for (const a of AREAS) {
    const page = a.pages.find((p) => p.id === id);
    if (page) return { area: a, page };
  }
  return null;
};

// ---------- Counts for the home page ----------

const COMPONENTS = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10].flatMap((m) => Object.entries(m).filter(([k, v]) => /^[A-Z]/.test(k) && (typeof v === "function" || (typeof v === "object" && v)))).length;
const t = tokens as unknown as Record<string, unknown>;
const size = (o: unknown) => (o && typeof o === "object" ? Object.keys(o).length : 0);
const CONTRAST = ((tokens as unknown as { contrast?: { checks: unknown[] } }).contrast?.checks.length ?? 0);
const TOKENS = size((t.color as Record<string, unknown>)?.light) + size(t.brand) + ["font", "text", "radius", "motion", "icon"].reduce((n, k) => n + size(t[k]), 0) + size((t.shadow as Record<string, unknown>)?.light);

// ---------- Pieces ----------

function AreaMark({ area, size = 40 }: { area: Area; size?: number }) {
  return (
    <span className="bg-app-selected text-accent grid shrink-0 place-items-center rounded-xl" style={{ width: size, height: size }}>
      {area.art ? <img src={area.art} alt="" style={{ width: size * 0.7, height: size * 0.7 }} /> : area.icon && <Icon icon={area.icon} size={size >= 40 ? 22 : 18} />}
    </span>
  );
}

function ThemeButton() {
  const { theme, toggle } = useTheme();
  return (
    <Button size="icon" variant="ghost" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title={theme === "dark" ? "Light" : "Dark"}>
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}

type Hit = { area: Area; page: Leaf };
const ALL: Hit[] = AREAS.flatMap((area) => area.pages.map((page) => ({ area, page })));
/** Extra words to find a page by the components on it. */
const KEYWORDS: Record<string, string> = {
  buttons: "button group outline link danger",
  pickers: "picker select option picked",
  inputs: "input field textarea search checkbox switch option check",
  tabs: "tabs radio grow textarea",
  settings: "settings row group",
  menus: "menu context right-click sub flyout popover",
  toasts: "toast notify message catalog gallery",
  dialogs: "dialog confirm",
  tooltip: "tooltip title tips keys",
  loading: "spinner skeleton",
  little: "notice copy slider wave dots keycap bubble waveform",
  tables: "table log level filter highlight",
  tree: "tree file list",
  splits: "split pane resize",
  toolbars: "toolbar status bar",
  code: "code monaco syntax",
  dense: "dense compact",
  interface: "tokens surfaces ink",
  palette: "palette ramp hue",
  icons: "icon hugeicons filled",
  mascot: "tangerine mascot pair",
};

function Search({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ALL.slice(0, 10);
    return ALL.filter(({ area, page }) => `${page.label} ${area.label} ${area.section} ${KEYWORDS[page.id] ?? ""}`.toLowerCase().includes(s)).slice(0, 12);
  }, [q]);
  const go = (h?: Hit) => {
    if (!h) return;
    location.hash = href(h.area, h.page).slice(1);
    onClose();
  };
  return (
    <div className="ds-search" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ds-search__box tg-popover" role="dialog" aria-label="Search">
        <div className="ds-search__field">
          <MagnifyingGlass />
          <input
            autoFocus
            value={q}
            placeholder="Search the design system…"
            onChange={(e) => (setQ(e.target.value), setI(0))}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") (e.preventDefault(), setI((x) => Math.min(x + 1, hits.length - 1)));
              else if (e.key === "ArrowUp") (e.preventDefault(), setI((x) => Math.max(x - 1, 0)));
              else if (e.key === "Enter") go(hits[i]);
              else if (e.key === "Escape") onClose();
            }}
          />
        </div>
        <div className="ds-search__list" role="listbox">
          {hits.length === 0 && <div className="text-ink-faint p-4 text-sm">Nothing called that yet.</div>}
          {hits.map((h, k) => (
            <button key={h.area.id + h.page.id} role="option" aria-selected={k === i} className="ds-search__hit" onPointerEnter={() => setI(k)} onClick={() => go(h)}>
              <AreaMark area={h.area} size={28} />
              <span className="font-medium">{h.page.label}</span>
              <span className="text-ink-faint ml-auto text-xs">
                {h.area.section} · {h.area.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

type View = "changelog" | "review" | "apps" | null;
const readView = (): View => (/^#\/change/.test(location.hash) ? "changelog" : /^#\/review/.test(location.hash) ? "review" : /^#\/apps$/.test(location.hash) ? "apps" : null);
const VIEW_TITLE = { changelog: "Changelog", review: "Review", apps: "Apps" };

/** One source of truth: the same cards as Principles (pages/docs.tsx TRUTH). */
function SourceOfTruth() {
  return (
    <section className="mt-16">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="tg-section-title">One source of truth</h2>
          <p className="text-ink-dull mt-1">{TRUTH_LINE}</p>
        </div>
        <a href="#/apps" className="text-accent text-sm">
          Apps →
        </a>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {TRUTH.map((t) => (
          <ExampleCard key={t.word} title={t.word} lines={t.lines} picture={t.picture} />
        ))}
      </div>
    </section>
  );
}

function Header({ route, view, onSearch }: { route: Route; view: View; onSearch: () => void }) {
  return (
    <header className={`ds-header ${route ? "ds-header--flat" : ""}`}>
      <a href="#/" className="flex shrink-0 items-center gap-2.5 no-underline">
        <img src={dsIcon} alt="" className="size-8" />
        <span className="ds-brand text-ink text-lg font-bold tracking-tight whitespace-nowrap">Tangi Design System</span>
      </a>
      <a href="#/changelog" className="ds-version shrink-0" aria-current={view === "changelog" ? "page" : undefined} title="What changed in this version">
        v{tokens.version}
      </a>
      <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Sections">
        {SECTIONS.map((s) => (
          <a key={s} href={href(firstOf(s))} className="ds-tab" aria-current={route?.area.section === s ? "page" : undefined}>
            <Icon icon={SECTION_ICON[s]} size={18} />
            {s}
          </a>
        ))}
        <a href="#/apps" className="ds-tab" aria-current={view === "apps" ? "page" : undefined} title="Where each app drifted from the design system">
          Apps {DRIFTING > 0 && <Count>{DRIFTING}</Count>}
        </a>
        {PENDING > 0 && (
          <a href="#/review" className="ds-tab" aria-current={view === "review" ? "page" : undefined} title="New pieces from the apps, waiting for you">
            Review <Count>{PENDING}</Count>
          </a>
        )}
      </nav>
      <span className="flex-1" />
      <button type="button" className="ds-search-button" onClick={onSearch}>
        <MagnifyingGlass />
        <span>Search docs…</span>
        <kbd>⌘K</kbd>
      </button>
      <FontsButton />
      <WeightButton />
      <AuditButton />
      <ThemeButton />
    </header>
  );
}

/** Trials: the showcase's own font, and how the apps' system font looks on Windows and Linux (trial-fonts/). */
type ShowcaseFont = "system" | "manrope-poppins";
type AppFont = "mac" | "windows" | "ubuntu" | "gnome";
function useStored<T extends string>(key: string, fallback: T, apply: (v: T) => void) {
  const [v, setV] = useState<T>(() => (localStorage.getItem(key) as T | null) ?? fallback);
  useEffect(() => (apply(v), localStorage.setItem(key, v)), [v]);
  return [v, setV] as const;
}
function FontsButton() {
  const root = document.documentElement;
  const [own, setOwn] = useStored<ShowcaseFont>("ds-trial-fonts", "system", (v) => (v === "system" ? delete root.dataset.trialFonts : (root.dataset.trialFonts = v)));
  const [app, setApp] = useStored<AppFont>("ds-app-font", "mac", (v) => (v === "mac" ? delete root.dataset.appFont : (root.dataset.appFont = v)));
  const on = own !== "system" || app !== "mac";
  return (
    <Popover
      label="Fonts"
      align="end"
      width={400}
      trigger={
        <button type="button" className="ds-audit-toggle" aria-pressed={on} title="Try fonts">
          <span className="ds-audit-toggle__dot" />
          Fonts
        </button>
      }
    >
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex flex-col gap-2">
          <div className="font-semibold">This site</div>
          <Segmented<ShowcaseFont> label="This site" value={own} onChange={setOwn} options={[{ value: "system", label: "System font" }, { value: "manrope-poppins", label: "Manrope + Poppins" }]} />
          <p className="text-ink-dull m-0 text-xs">Component examples keep the apps' font.</p>
        </div>
        <div className="flex flex-col gap-2">
          <div className="font-semibold">Apps on</div>
          <Segmented<AppFont> label="Apps on" value={app} onChange={setApp} options={[{ value: "mac", label: "Mac" }, { value: "windows", label: "Windows" }, { value: "ubuntu", label: "Ubuntu" }, { value: "gnome", label: "GNOME" }]} />
          <p className="text-ink-dull m-0 text-xs">
            {app === "mac" && "SF Pro, the font on this Mac."}
            {app === "windows" && "Segoe UI. Shown with Selawik, its open stand-in."}
            {app === "ubuntu" && "Ubuntu Sans, Ubuntu's own font."}
            {app === "gnome" && "Adwaita Sans (Fedora and other GNOME desktops). Shown with Inter, which it's built on."}
          </p>
        </div>
      </div>
    </Popover>
  );
}

/** Trial: the home title's weight, stepping Medium 500 (the landing pages') → Semibold 600 → Bold 700. */
const WEIGHTS = [500, 600, 700] as const;
const WEIGHT_NAME: Record<number, string> = { 700: "Bold", 600: "Semibold", 500: "Medium" };
function WeightButton() {
  const [w, setW] = useState<number>(() => Number(localStorage.getItem("ds-trial-weight")) || 500);
  useEffect(() => {
    document.documentElement.style.setProperty("--ds-title-weight", String(w));
    localStorage.setItem("ds-trial-weight", String(w));
  }, [w]);
  const next = WEIGHTS[(WEIGHTS.indexOf(w as 500) + 1) % WEIGHTS.length];
  return (
    <button type="button" className="ds-audit-toggle whitespace-nowrap" onClick={() => setW(next)} title={`Home title weight: ${WEIGHT_NAME[w]} ${w} (trial). Click for ${WEIGHT_NAME[next]} ${next}.`}>
      {WEIGHT_NAME[w]}
    </button>
  );
}

function AuditButton() {
  const [on, toggle] = useAudit();
  return (
    <button type="button" className="ds-audit-toggle" aria-pressed={on} onClick={toggle} title="Show what Tangi Voice doesn't use, duplicates and leftovers">
      <span className="ds-audit-toggle__dot" />
      Audit
    </button>
  );
}

function NavTags({ ids }: { ids: string[] }) {
  const [on] = useAudit();
  const tags = [...new Set(ids.flatMap(pageTags))] as Tag[];
  if (!on || !tags.length) return null;
  return (
    <span className="ml-auto flex gap-1">
      {tags.map((t) => (
        <span key={t} className={`ds-audit-dot ds-audit--${t}`} title={TAG_LABEL[t]} />
      ))}
    </span>
  );
}

function AuditStrip({ id }: { id: string }) {
  const [on] = useAudit();
  const list = pageFindings(id);
  if (!on || !list.length) return null;
  return (
    <div className="mx-auto max-w-5xl px-10 pt-8">
      <div className="ds-audit-strip">
      {list.map(([name, f]) => (
        <div key={name} className="flex items-baseline gap-2">
          <AuditBadge tag={f.tag} />
          <span className="font-medium">{name}</span>
          <span className="text-ink-dull">{f.note}</span>
          {f.see && (
            <a href={f.see[1]} className="text-accent whitespace-nowrap">
              See {f.see[0]} →
            </a>
          )}
        </div>
      ))}
      </div>
    </div>
  );
}

function Sidebar({ route }: { route: NonNullable<Route> }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ [route.area.id]: true });
  useEffect(() => setOpen((o) => (o[route.area.id] ? o : { ...o, [route.area.id]: true })), [route.area.id]);
  return (
    <aside className="ds-side">
      <nav className="space-y-5" aria-label="Design system">
        {SECTIONS.map((s) => (
          <div key={s}>
            <div className="tg-label px-3 pb-1">{s}</div>
            {AREAS.filter((a) => a.section === s).map((a) => {
              return a.pages.length === 1 ? (
                <a key={a.id} href={href(a)} className="tg-nav-item py-1.5 text-sm" aria-current={a.id === route.area.id ? "page" : undefined}>
                  <span className="ds-chev" />
                  {a.label}
                  <NavTags ids={a.pages.map((p) => p.id)} />
                </a>
              ) : (
                <div key={a.id}>
                  <button
                    type="button"
                    className="tg-nav-item w-full cursor-pointer border-0 bg-transparent py-1.5 text-left text-sm"
                    aria-expanded={!!open[a.id]}
                    onClick={() => setOpen((o) => ({ ...o, [a.id]: !o[a.id] }))}
                  >
                    <Icon icon={open[a.id] ? ArrowDown01Icon : ArrowRight01Icon} size={16} className="ds-chev" />
                    {a.label}
                    {!open[a.id] && <NavTags ids={a.pages.map((p) => p.id)} />}
                  </button>
                  {open[a.id] && (
                    <div className="border-sidebar-line ml-5 border-l pl-2">
                      {a.pages.map((p) => (
                        <a key={p.id} href={href(a, p)} className="tg-nav-item py-1.5 text-sm" aria-current={a.id === route.area.id && p.id === route.page.id ? "page" : undefined}>
                          {p.label}
                          <NavTags ids={[p.id]} />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}

// ---------- Home ----------

function Tile({ to, name, kind, children }: { to: string; name: string; kind: string; children: ReactNode }) {
  return (
    <a href={to} className="ds-tile no-underline">
      <div className="ds-tile__stage" aria-hidden="true" inert>
        {children}
      </div>
      <div className="ds-tile__name">
        <span className="text-ink font-semibold">{name}</span>
        <span className="text-ink-faint text-md">{kind}</span>
        <span className="text-ink-faint ml-auto">→</span>
      </div>
    </a>
  );
}

function Home() {
  const stats: [string, string][] = [
    [String(TOKENS), "design tokens"],
    [String(COMPONENTS), "components"],
    ["2", "themes, light and dark"],
    ["AA", `contrast, ${CONTRAST} text pairs checked`],
  ];
  return (
    <div className="mx-auto max-w-6xl px-6 pb-20">
      <section className="ds-hero">
        <img className="ds-hero__icon" src={dsIcon} alt="" aria-hidden="true" />
        <h1 className="ds-hero__title">
          Tangi Design System
        </h1>
        <div className="ds-stats">
          {stats.map(([n, l]) => (
            <div key={l}>
              <div className="ds-stats__n">{n}</div>
              <div className="text-ink-dull text-sm">{l}</div>
            </div>
          ))}
        </div>
      </section>


      <section className="mt-16">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="tg-section-title">Principles</h2>
            <p className="text-ink-dull mt-1">{PRINCIPLES_LINE}</p>
          </div>
          <a href="#/start/get-started" className="text-accent text-sm">
            Get started →
          </a>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <ExampleCard key={p.word} title={p.word} lines={[p.lines[0]]} picture={p.picture} />
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="tg-section-title">Components</h2>
            <p className="text-ink-dull mt-1">A few of the {COMPONENTS} components every Tangi app uses.</p>
          </div>
          <a href={href(firstOf("Components"))} className="text-accent text-sm">
            View all {COMPONENTS} →
          </a>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Tile to="#/buttons/buttons" name="Button" kind="Buttons">
            <div className="flex gap-2">
              <Button variant="primary">Make clip</Button>
              <Button>Go back</Button>
            </div>
          </Tile>
          <Tile to="#/messages/toasts" name="Toast" kind="Messages">
            <Toast kind="success">Freed 4.5 GB</Toast>
          </Tile>
          <Tile to="#/content/lists" name="Settings row" kind="Content">
            <div className="bg-app-box flex w-64 items-center gap-3 rounded-2xl px-4 py-3">
              <div className="flex-1">
                <div className="text-sm font-medium">Ready sound</div>
                <div className="text-ink-dull text-xs">A little chime.</div>
              </div>
              <Switch defaultChecked readOnly />
            </div>
          </Tile>
          <Tile to="#/messages/notices" name="Notice" kind="Messages">
            <Notice>The voice engine is off.</Notice>
          </Tile>
          <Tile to="#/content/chips" name="Chip" kind="Content">
            <div className="flex gap-2">
              <Chip variant="accent">Today</Chip>
              <Chip tone="green">Done</Chip>
              <Chip>Tue</Chip>
            </div>
          </Tile>
          <Tile to="#/tools/workbench" name="Workbench" kind="Tools">
            <div className="text-ink-dull bg-app-box w-64 overflow-hidden rounded-xl font-mono text-tiny">
              <div className="border-app-line flex gap-3 border-b px-3 py-1.5 font-sans">
                <span className="text-ink">Log</span>
                <span>Network</span>
              </div>
              <div className="px-3 py-1.5">
                <span className="text-blue-ink">Info</span> strategy active
              </div>
              <div className="px-3 py-1.5">
                <span className="text-red-ink">Error</span> unexpected token
              </div>
            </div>
          </Tile>
        </div>
      </section>

      <SourceOfTruth />
    </div>
  );
}

// ---------- Shell ----------

export function Showcase() {
  const [route, setRoute] = useState(readRoute);
  const [searching, setSearching] = useState(false);
  const [view, setView] = useState(readView);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = () => (setRoute(readRoute()), setView(readView()));
    window.addEventListener("hashchange", on);
    const key = (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && (e.preventDefault(), setSearching(true));
    window.addEventListener("keydown", key);
    return () => (window.removeEventListener("hashchange", on), window.removeEventListener("keydown", key));
  }, []);
  useEffect(() => {
    document.title = route ? `${route.page.label} · Tangi Design System` : view ? `${VIEW_TITLE[view]} · Tangi Design System` : "Tangi Design System";
    main.current?.scrollTo(0, 0);
  }, [route, view]);
  const Page = route?.page.page;
  return (
    <div className="tg-frame flex h-screen flex-col">
      <TitleTips />
      <Toaster />
      <Header route={view ? null : route} view={view} onSearch={() => setSearching(true)} />
      <div className="flex min-h-0 flex-1">
        {route && !view && <Sidebar route={route} />}
        <main ref={main} className={`min-w-0 flex-1 overflow-y-auto ${route && !view ? "tg-page-panel mr-3 mb-3" : ""}`}>
          {view === "changelog" ? (
            <Changes />
          ) : view === "review" ? (
            <Review />
          ) : view === "apps" ? (
            <Apps />
          ) : route && Page ? (
            <div key={route.page.id} className="ds-page">
              <Suspense fallback={<div className="text-ink-faint p-10">Loading…</div>}>
                <AuditStrip id={route.page.id} />
                <Page />
              </Suspense>
            </div>
          ) : (
            <Home />
          )}
        </main>
      </div>
      {searching && <Search onClose={() => setSearching(false)} />}
    </div>
  );
}
