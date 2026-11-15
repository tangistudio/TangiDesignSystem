import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Button, Chip, MagnifyingGlass, Moon, Notice, Sparkle, Sun, Switch, TitleTips, Toast, Toaster, useTheme } from "@tangi/design/react";
import {
  Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Archive02Icon,
  ComputerTerminal01Icon,
  CursorPointer01Icon,
  DashboardSquare01Icon,
  GitCompareIcon,
  GridIcon,
  InputTextIcon,
  Layers01Icon,
  Message01Icon,
  PaintBoardIcon,
  ShapesIcon,
  StarIcon,
  BookOpen01Icon,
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
import { Brand, Interface, Palette } from "./pages/colour";
import { BoardPage, Buttons, Cards, Chips, Dialogs, Inputs, Little, Lists, Navigation, Pickers, ProgressPage, Tiles, Tooltips } from "./pages/components";
import { Avatars, Mascot } from "./pages/mascot";
import { Cast } from "./pages/cast";
import { Words } from "./pages/words";
import { Toasts } from "./pages/toasts";
import { Archive } from "./pages/archive";
import { CodePage, DensityPage, Loading, Menus, SettingsPage, SplitsPage, TablesPage, TabsPage, ToolbarsPage, TreePage, WorkbenchPage } from "./pages/more";
import { GetStarted, PRINCIPLES, Principles } from "./pages/docs";

const Icons = lazy(() => import("./pages/icons"));
// shadcn/ui copies, for deciding what to adopt. Loaded only when opened.
const Compare = lazy(() => import("./pages/compare").then((m) => ({ default: m.Compare })));

type Leaf = { id: string; label: string; page: ComponentType };
/** A category in the menu (and a box on the home page). Opening one shows its pages. */
type Area = { id: string; label: string; blurb: string; icon?: IconData; art?: string; section: Section; pages: Leaf[] };
type Section = "Docs" | "Components" | "Brand";

const TANGI = "/tangi-small.svg";
const AREAS: Area[] = [
  {
    id: "start",
    section: "Docs",
    label: "Start here",
    blurb: "Principles, tone, and how to add Tangi to a project.",
    icon: BookOpen01Icon,
    pages: [
      { id: "principles", label: "Principles & tone", page: Principles },
      { id: "get-started", label: "Get started", page: GetStarted },
    ],
  },
  {
    id: "colour",
    section: "Docs",
    label: "Colour",
    blurb: "Brand colours, interface roles and the palette.",
    icon: PaintBoardIcon,
    pages: [
      { id: "brand", label: "Brand", page: Brand },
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
    ],
  },
  { id: "words", section: "Docs", label: "Voice & words", blurb: "How Tangi talks, and the words we use.", icon: Message01Icon, pages: [{ id: "words", label: "Voice & words", page: Words }] },
  {
    id: "actions",
    section: "Components",
    label: "Actions",
    blurb: "Buttons and big option tiles.",
    icon: CursorPointer01Icon,
    pages: [
      { id: "buttons", label: "Buttons", page: Buttons },
      { id: "tiles", label: "Tiles", page: Tiles },
    ],
  },
  {
    id: "forms",
    section: "Components",
    label: "Forms & pickers",
    blurb: "Fields, checks, tabs, radios, settings rows and pickers.",
    icon: InputTextIcon,
    pages: [
      { id: "inputs", label: "Inputs & fields", page: Inputs },
      { id: "pickers", label: "Pickers", page: Pickers },
      { id: "tabs", label: "Tabs, radios & text", page: TabsPage },
      { id: "settings", label: "Settings", page: SettingsPage },
    ],
  },
  {
    id: "content",
    section: "Components",
    label: "Content",
    blurb: "Cards, lists, boards, chips, progress and loading.",
    icon: DashboardSquare01Icon,
    pages: [
      { id: "cards", label: "Cards & panels", page: Cards },
      { id: "lists", label: "Lists", page: Lists },
      { id: "board", label: "Board", page: BoardPage },
      { id: "chips", label: "Chips, counts & dots", page: Chips },
      { id: "progress", label: "Progress", page: ProgressPage },
      { id: "loading", label: "Loading", page: Loading },
    ],
  },
  {
    id: "overlays",
    section: "Components",
    label: "Overlays & navigation",
    blurb: "Dialogs, menus, popovers, tooltips and toasts.",
    icon: Layers01Icon,
    pages: [
      { id: "dialogs", label: "Dialogs", page: Dialogs },
      { id: "menus", label: "Menus & popovers", page: Menus },
      { id: "tooltip", label: "Tooltip", page: Tooltips },
      { id: "toasts", label: "Toasts", page: Toasts },
      { id: "navigation", label: "Navigation", page: Navigation },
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
  { id: "little", section: "Components", label: "Little things", blurb: "Notices, copy fields, sliders, keycaps.", icon: StarIcon, pages: [{ id: "little", label: "Little things", page: Little }] },
  { id: "icons", section: "Brand", label: "Icons", blurb: "About 6,000 icons, with our filled versions.", icon: GridIcon, pages: [{ id: "icons", label: "Icons", page: Icons }] },
  {
    id: "friends",
    section: "Brand",
    label: "The tangerines & friends",
    blurb: "The mascot pair, fruit friends and the cast.",
    art: TANGI,
    pages: [
      { id: "mascot", label: "The tangerines", page: Mascot },
      { id: "avatars", label: "Fruit friends", page: Avatars },
      { id: "cast", label: "Cast (exploring)", page: Cast },
    ],
  },
  {
    id: "more",
    section: "Brand",
    label: "More",
    blurb: "Ours next to shadcn/ui, and older looks.",
    icon: Archive02Icon,
    pages: [
      { id: "compare", label: "Compare with shadcn", page: Compare },
      { id: "archive", label: "Archive", page: Archive },
    ],
  },
];
const SECTIONS: Section[] = ["Docs", "Components", "Brand"];
const href = (a: Area, p?: Leaf) => `#/${a.id}/${(p ?? a.pages[0]).id}`;
const firstOf = (s: Section) => AREAS.find((a) => a.section === s)!;

type Route = { area: Area; page: Leaf } | null;
/** `#/` is home; `#/colour/palette` opens a page. Old one-part links (`#/palette`, `#/cast`) still work. */
const readRoute = (): Route => {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (!parts.length) return null;
  const area = AREAS.find((a) => a.id === parts[0]);
  if (area) return { area, page: area.pages.find((p) => p.id === parts[1]) ?? area.pages[0] };
  const id = parts[parts.length - 1];
  for (const a of AREAS) {
    const page = a.pages.find((p) => p.id === id);
    if (page) return { area: a, page };
  }
  return null;
};

// ---------- What's new: shown until seen, then gone ----------

type News = { id: string; title: string; line: string; to: string; pages: string[]; preview: () => ReactNode };
// Each item carries a small live preview: the real component, drawn small.
const NEWS: News[] = [
  {
    id: "16-components",
    title: "Menus, tabs, settings rows and more",
    line: "Right-click menus, popovers, tabs, radios, spinners and skeletons.",
    to: "#/overlays/menus",
    pages: ["menus", "tabs", "settings", "loading"],
    preview: () => (
      <div className="tg-popover tg-menu" style={{ width: 170, position: "static" }}>
        <span className="tg-menu__item">Rename</span>
        <span className="tg-menu__item" data-open="">Move to ›</span>
        <span className="tg-menu__item" data-danger="">Delete</span>
      </div>
    ),
  },
  {
    id: "tools",
    title: "Tools for Tangi Tweak",
    line: "Toolbar, file tree, split panes, logs, tables, code colours and a dense size.",
    to: "#/tools/workbench",
    pages: ["workbench", "toolbars", "tree", "splits", "tables", "code", "dense"],
    preview: () => (
      <div className="bg-app-box w-48 overflow-hidden rounded-xl font-mono text-[10px]">
        <div className="border-app-line flex gap-3 border-b px-3 py-1.5 font-sans text-[11px]">
          <span className="text-ink">Log</span>
          <span className="text-ink-faint">Network</span>
        </div>
        <div className="text-ink-dull px-3 py-1">
          <span className="text-blue-ink">Info</span> strategy active
        </div>
        <div className="text-ink-dull px-3 py-1">
          <span className="text-red-ink">Error</span> unexpected token
        </div>
      </div>
    ),
  },
  {
    id: "principles",
    title: "Principles & tone",
    line: "Simple, playful, warm and honest, written down.",
    to: "#/start/principles",
    pages: ["principles"],
    preview: () => (
      <div className="flex flex-wrap justify-center gap-1.5">
        {["Simple", "Playful", "Warm", "Honest"].map((w) => (
          <span key={w} className="bg-app-box rounded-full px-3 py-1 text-sm font-semibold">
            {w}
          </span>
        ))}
      </div>
    ),
  },
  {
    id: "linen",
    title: "Tangi Voice's new look",
    line: "Linen background, the soft orange, Medium buttons and soft red.",
    to: "#/actions/buttons",
    pages: ["buttons"],
    preview: () => (
      <div className="flex gap-2">
        <Button variant="primary">Make clip</Button>
        <Button variant="danger">Delete</Button>
      </div>
    ),
  },
  {
    id: "toasts",
    title: "Heads-up toasts and a gallery",
    line: "Amber heads-ups, Undo, and every message drawn at once.",
    to: "#/overlays/toasts",
    pages: ["toasts"],
    preview: () => <Toast kind="heads-up">Your mic is quiet.</Toast>,
  },
  {
    id: "little",
    title: "Notice, copy field, slider",
    line: "Small pieces from Tangi Voice, now shared.",
    to: "#/little/little",
    pages: ["little"],
    preview: () => <Notice>The voice engine is off.</Notice>,
  },
];
const SEEN_KEY = "tangi-ds-seen";
function useSeen() {
  const [seen, setSeen] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
    } catch {
      return [];
    }
  });
  const mark = (ids: string[]) =>
    setSeen((s) => {
      const next = [...new Set([...s, ...ids])];
      if (next.length !== s.length) localStorage.setItem(SEEN_KEY, JSON.stringify(next));
      return next;
    });
  const unseen = NEWS.filter((n) => !seen.includes(n.id));
  return { unseen, mark, isNewPage: (id: string) => unseen.some((n) => n.pages.includes(id)) };
}

// ---------- Counts for the home page ----------

const COMPONENTS = [C1, C2, C3, C4, C5, C6, C7, C8, C9, C10].flatMap((m) => Object.entries(m).filter(([k, v]) => /^[A-Z]/.test(k) && (typeof v === "function" || (typeof v === "object" && v)))).length;
const t = tokens as unknown as Record<string, unknown>;
const size = (o: unknown) => (o && typeof o === "object" ? Object.keys(o).length : 0);
const TOKENS = size((t.color as Record<string, unknown>)?.light) + size(t.brand) + ["font", "text", "radius", "motion", "icon"].reduce((n, k) => n + size(t[k]), 0) + size((t.shadow as Record<string, unknown>)?.light);

// ---------- Pieces ----------

function AreaMark({ area, size = 40 }: { area: Area; size?: number }) {
  return (
    <span className="bg-row-selected text-accent grid shrink-0 place-items-center rounded-xl" style={{ width: size, height: size }}>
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

const NewChip = () => <span className="ds-new">New</span>;

function WhatsNew({ news }: { news: ReturnType<typeof useSeen> }) {
  const [open, setOpen] = useState(false);
  const shown = useRef<News[]>([]);
  const wasNew = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = () => {
    if (!open) {
      wasNew.current = news.unseen.length > 0;
      shown.current = wasNew.current ? news.unseen : NEWS.slice(0, 4);
      news.mark(news.unseen.map((n) => n.id));
    }
    setOpen((o) => !o);
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const shut = () => setOpen(false);
    document.addEventListener("pointerdown", away);
    window.addEventListener("keydown", key);
    window.addEventListener("hashchange", shut);
    return () => (document.removeEventListener("pointerdown", away), window.removeEventListener("keydown", key), window.removeEventListener("hashchange", shut));
  }, [open]);
  const count = news.unseen.length;
  return (
    <div ref={box} className="relative">
      <Button size="icon" variant="ghost" onClick={toggle} aria-expanded={open} aria-label={count ? `What's new: ${count}` : "What's new"} title="What's new">
        <Sparkle />
        {count > 0 && <span className="ds-dot">{count}</span>}
      </Button>
      {open && (
        <div className="tg-popover ds-news" role="dialog" aria-label="What's new">
          <div className="mb-2 flex items-baseline justify-between px-2">
            <span className="font-semibold">What's new</span>
            <span className="text-ink-faint text-xs">v{tokens.version}</span>
          </div>
          <div className="ds-news__list">
            {shown.current.map((n) => (
              <div key={n.id} className="ds-news__item">
                <div className="ds-news__thumb" aria-hidden="true" inert>
                  <div className="ds-news__scale">{n.preview()}</div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-medium">{n.title}</span>
                  <span className="text-ink-dull text-sm">{n.line}</span>
                  <a href={n.to} onClick={() => setOpen(false)} className="ds-news__go">
                    Take a look →
                  </a>
                </div>
              </div>
            ))}
          </div>
          <p className="text-ink-faint px-2 pt-2 text-xs">{wasNew.current ? "Seen now, so they won't show up as new again." : "Nothing new since you last looked. These were the latest."}</p>
        </div>
      )}
    </div>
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

function Header({ route, news, onSearch }: { route: Route; news: ReturnType<typeof useSeen>; onSearch: () => void }) {
  return (
    <header className="ds-header">
      <a href="#/" className="flex items-center gap-2.5 no-underline">
        <img src={TANGI} alt="" className="size-8" />
        <span className="text-ink text-[17px] font-bold tracking-tight">Tangi design</span>
        <span className="ds-version">v{tokens.version}</span>
      </a>
      <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Sections">
        {SECTIONS.map((s) => (
          <a key={s} href={href(firstOf(s))} className="ds-tab" aria-current={route?.area.section === s ? "page" : undefined}>
            {s}
          </a>
        ))}
      </nav>
      <span className="flex-1" />
      <button type="button" className="ds-search-button" onClick={onSearch}>
        <MagnifyingGlass />
        <span>Search docs…</span>
        <kbd>⌘K</kbd>
      </button>
      <WhatsNew news={news} />
      <ThemeButton />
    </header>
  );
}

function Sidebar({ route, news }: { route: NonNullable<Route>; news: ReturnType<typeof useSeen> }) {
  const [open, setOpen] = useState<Record<string, boolean>>({ [route.area.id]: true });
  useEffect(() => setOpen((o) => (o[route.area.id] ? o : { ...o, [route.area.id]: true })), [route.area.id]);
  return (
    <aside className="ds-side">
      <nav className="space-y-5" aria-label="Design system">
        {SECTIONS.map((s) => (
          <div key={s}>
            <div className="tg-label px-3 pb-1">{s}</div>
            {AREAS.filter((a) => a.section === s).map((a) => {
              const anyNew = a.pages.some((p) => news.isNewPage(p.id));
              return a.pages.length === 1 ? (
                <a key={a.id} href={href(a)} className="tg-nav-item py-1.5 text-sm" aria-current={a.id === route.area.id ? "page" : undefined}>
                  <span className="ds-chev" />
                  {a.label}
                  {anyNew && <NewChip />}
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
                    {anyNew && !open[a.id] && <NewChip />}
                  </button>
                  {open[a.id] && (
                    <div className="border-sidebar-line ml-5 border-l pl-2">
                      {a.pages.map((p) => (
                        <a key={p.id} href={href(a, p)} className="tg-nav-item py-1.5 text-sm" aria-current={a.id === route.area.id && p.id === route.page.id ? "page" : undefined}>
                          {p.label}
                          {news.isNewPage(p.id) && <NewChip />}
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
        <span className="text-ink-faint text-xs">{kind}</span>
        <span className="text-ink-faint ml-auto">→</span>
      </div>
    </a>
  );
}

function Home({ news }: { news: ReturnType<typeof useSeen> }) {
  const latest = news.unseen[0];
  const stats: [string, string][] = [
    [String(TOKENS), "design tokens"],
    [String(COMPONENTS), "components"],
    ["2", "themes, one set of names"],
    ["0", "hard-coded colours"],
    ["AA", "contrast, checked"],
  ];
  return (
    <div className="mx-auto max-w-6xl px-6 pb-20">
      <section className="ds-hero">
        {latest && (
          <a href={latest.to} onClick={() => news.mark([latest.id])} className="ds-pill no-underline">
            <Sparkle /> New: {latest.title} <span aria-hidden>›</span>
          </a>
        )}
        <h1 className="ds-hero__title">
          One look for every Tangi app, <em>warm, simple and a little playful.</em>
        </h1>
        <p className="ds-hero__lead">Tokens, components, the tangerines and how we talk, in one place. Every app pulls from here, so a change lands everywhere.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <a href={href(AREAS[0], AREAS[0].pages[1])}>
            <Button variant="primary">Get started</Button>
          </a>
          <a href={href(firstOf("Components"))}>
            <Button>View components</Button>
          </a>
        </div>
        <div className="ds-stats">
          {stats.map(([n, l]) => (
            <div key={l}>
              <div className="ds-stats__n">{n}</div>
              <div className="text-ink-dull text-sm">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        {(
          [
            ["Docs & foundations", "Principles, colour, type, shape and how to add Tangi to a project.", "Docs"],
            ["Components", `${COMPONENTS} live components, from buttons to a full tool workbench.`, "Components"],
            ["Brand", "Icons, the tangerines and their fruit friends.", "Brand"],
          ] as [string, string, Section][]
        ).map(([title, line, s]) => (
          <a key={s} href={href(firstOf(s))} className="ds-box bg-app-box rounded-card flex flex-col gap-2 p-6 no-underline">
            <AreaMark area={firstOf(s)} />
            <span className="text-ink mt-2 text-lg font-semibold">{title}</span>
            <span className="text-ink-dull text-sm">{line}</span>
          </a>
        ))}
      </section>

      <section className="mt-16">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="tg-section-title">Principles</h2>
            <p className="text-ink-dull mt-1">What every Tangi screen is judged by.</p>
          </div>
          <a href="#/start/principles" className="text-accent text-sm">
            Principles & tone →
          </a>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p) => (
            <div key={p.word} className="bg-app-box rounded-card p-5">
              <div className="text-xl font-bold tracking-tight">{p.word}</div>
              <p className="text-ink-dull mt-1 text-sm">{p.line}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="tg-section-title">Components</h2>
            <p className="text-ink-dull mt-1">Every tile is the real component, from the same CSS the apps use.</p>
          </div>
          <a href={href(firstOf("Components"))} className="text-accent text-sm">
            View all {COMPONENTS} →
          </a>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Tile to="#/actions/buttons" name="Button" kind="Actions">
            <div className="flex gap-2">
              <Button variant="primary">Make clip</Button>
              <Button>Go back</Button>
            </div>
          </Tile>
          <Tile to="#/overlays/toasts" name="Toast" kind="Overlays">
            <Toast kind="success">Freed 4.5 GB</Toast>
          </Tile>
          <Tile to="#/forms/settings" name="Settings row" kind="Forms">
            <div className="bg-app-box flex w-64 items-center gap-3 rounded-2xl px-4 py-3">
              <div className="flex-1">
                <div className="text-sm font-medium">Ready sound</div>
                <div className="text-ink-dull text-xs">A little chime.</div>
              </div>
              <Switch defaultChecked readOnly />
            </div>
          </Tile>
          <Tile to="#/little/little" name="Notice" kind="Little things">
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
            <div className="text-ink-dull bg-app-box w-64 overflow-hidden rounded-xl font-mono text-[11px]">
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

      <section className="bg-app-box rounded-card mt-16 p-8">
        <h2 className="tg-section-title">One source of truth</h2>
        <p className="text-ink-dull mt-1">Change a token once and every Tangi app updates on its next pull.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {(
            [
              ["Tokens", "tokens.json → CSS, Tailwind, JS"],
              ["Components", "@tangi/design/react, plain tg-* CSS"],
              ["Rules", "GUIDELINES.md, read by people and agents"],
              ["Apps", "Tangi Voice, Downloader, Planner, Tweak"],
            ] as [string, string][]
          ).map(([a, b], k) => (
            <div key={a} className="flex items-start gap-3">
              <span className="bg-row-selected text-accent grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold">{k + 1}</span>
              <div>
                <div className="font-semibold">{a}</div>
                <div className="text-ink-dull text-sm">{b}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------- Shell ----------

export function Showcase() {
  const [route, setRoute] = useState(readRoute);
  const [searching, setSearching] = useState(false);
  const news = useSeen();
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener("hashchange", on);
    const key = (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && (e.preventDefault(), setSearching(true));
    window.addEventListener("keydown", key);
    return () => (window.removeEventListener("hashchange", on), window.removeEventListener("keydown", key));
  }, []);
  useEffect(() => {
    document.title = route ? `${route.page.label} · Tangi design system` : "Tangi design system";
    main.current?.scrollTo(0, 0);
    if (route) {
      const seenNow = NEWS.filter((n) => n.pages.includes(route.page.id)).map((n) => n.id);
      if (seenNow.length) news.mark(seenNow);
    }
  }, [route]);
  const Page = route?.page.page;
  return (
    <div className="flex h-screen flex-col">
      <TitleTips />
      <Toaster />
      <Header route={route} news={news} onSearch={() => setSearching(true)} />
      <div className="flex min-h-0 flex-1">
        {route && <Sidebar route={route} news={news} />}
        <main ref={main} className="min-w-0 flex-1 overflow-y-auto">
          {route && Page ? (
            <div key={route.page.id} className="ds-page">
              <Suspense fallback={<div className="text-ink-faint p-10">Loading…</div>}>
                <Page />
              </Suspense>
            </div>
          ) : (
            <Home news={news} />
          )}
        </main>
      </div>
      {searching && <Search onClose={() => setSearching(false)} />}
    </div>
  );
}
