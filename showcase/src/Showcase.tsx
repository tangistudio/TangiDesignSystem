import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { Button, Moon, Sun, TitleTips, Toaster, useTheme } from "@tangi/design/react";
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
  type IconData,
} from "@tangi/design/icons";
import { tokens } from "@tangi/design/tokens";
import { Motion, Shape, Type } from "./pages/foundations";
import { Brand, Interface, Overview, Palette } from "./pages/colour";
import { BoardPage, Buttons, Cards, Chips, Dialogs, Inputs, Little, Lists, Navigation, Pickers, ProgressPage, Tiles, Tooltips } from "./pages/components";
import { Avatars, Mascot } from "./pages/mascot";
import { Cast } from "./pages/cast";
import { Words } from "./pages/words";
import { Toasts } from "./pages/toasts";
import { Archive } from "./pages/archive";
import { CodePage, DensityPage, Loading, Menus, SettingsPage, SplitsPage, TablesPage, TabsPage, ToolbarsPage, TreePage, WorkbenchPage } from "./pages/more";

const Icons = lazy(() => import("./pages/icons"));
// shadcn/ui copies, for deciding what to adopt. Loaded only when opened.
const Compare = lazy(() => import("./pages/compare").then((m) => ({ default: m.Compare })));

type Leaf = { id: string; label: string; page: ComponentType };
/** One box on the home screen. Opening it slides in its own short menu; `pages` are what that menu lists. */
type Area = { id: string; label: string; blurb: string; icon?: IconData; art?: string; group: string; pages: Leaf[] };

const TANGI = "/tangi-small.svg";
const AREAS: Area[] = [
  { id: "tangi", group: "Start", label: "Tangi", blurb: "Who we are: warm, playful, simple, honest.", art: TANGI, pages: [{ id: "overview", label: "Character", page: Overview }] },
  {
    id: "colour",
    group: "Foundations",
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
    group: "Foundations",
    label: "Type, shape & motion",
    blurb: "Text sizes, corners, spacing and how things move.",
    icon: ShapesIcon,
    pages: [
      { id: "type", label: "Type", page: Type },
      { id: "shape", label: "Shape", page: Shape },
      { id: "motion", label: "Motion", page: Motion },
    ],
  },
  {
    id: "actions",
    group: "Components",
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
    group: "Components",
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
    group: "Components",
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
    group: "Components",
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
    group: "Components",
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
  { id: "little", group: "Components", label: "Little things", blurb: "Keycaps, waveforms and small details.", icon: StarIcon, pages: [{ id: "little", label: "Little things", page: Little }] },
  { id: "icons", group: "Brand", label: "Icons", blurb: "About 6,000 icons, with our filled versions.", icon: GridIcon, pages: [{ id: "icons", label: "Icons", page: Icons }] },
  {
    id: "friends",
    group: "Brand",
    label: "The tangerines & friends",
    blurb: "The mascot pair, fruit friends and the cast.",
    art: TANGI,
    pages: [
      { id: "mascot", label: "The tangerines", page: Mascot },
      { id: "avatars", label: "Fruit friends", page: Avatars },
      { id: "cast", label: "Cast (exploring)", page: Cast },
    ],
  },
  { id: "words", group: "Brand", label: "Voice & words", blurb: "How Tangi talks, and the words we use.", icon: Message01Icon, pages: [{ id: "words", label: "Voice & words", page: Words }] },
  { id: "compare", group: "More", label: "Compare with shadcn", blurb: "Ours next to shadcn/ui.", icon: GitCompareIcon, pages: [{ id: "compare", label: "Compare with shadcn", page: Compare }] },
  { id: "archive", group: "More", label: "Archive", blurb: "Older looks we moved on from.", icon: Archive02Icon, pages: [{ id: "archive", label: "Archive", page: Archive }] },
];
const GROUPS = [...new Set(AREAS.map((a) => a.group))];

type Route = { area: Area; page: Leaf } | null;
/** `#/` is home; `#/colour/palette` opens an area's page. Old single-part links (`#/palette`, `#/cast`) still work. */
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
const href = (a: Area, p?: Leaf) => `#/${a.id}${p && a.pages.length > 1 ? `/${p.id}` : ""}`;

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

function Home() {
  return (
    <div className="ds-home mx-auto max-w-5xl px-8 py-12">
      <header className="mb-10 flex items-center gap-3">
        <img src={TANGI} alt="" className="size-10" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">Tangi design</h1>
          <p className="text-ink-dull text-sm">One look for every Tangi app · v{tokens.version}</p>
        </div>
        <ThemeButton />
      </header>
      {GROUPS.map((g) => (
        <section key={g} className="mb-8">
          <h2 className="tg-label mb-3">{g}</h2>
          <div className={`grid gap-3 ${g === "More" ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {AREAS.filter((a) => a.group === g).map((a) => (
              <a key={a.id} href={href(a)} className="ds-box bg-app-box rounded-card flex items-start gap-4 p-5 no-underline">
                <AreaMark area={a} />
                <span className="min-w-0">
                  <span className="text-ink block font-semibold">{a.label}</span>
                  <span className="text-ink-dull mt-0.5 block text-sm">{a.blurb}</span>
                  {a.pages.length > 1 && <span className="text-ink-faint mt-2 block text-xs">{a.pages.map((p) => p.label).join(" · ")}</span>}
                </span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** An area opened: the whole design system in the menu, as categories, with the open area expanded and the rest
 *  closed behind chevrons. The page slides in on the right. */
function Reader({ area, page }: { area: Area; page: Leaf }) {
  const main = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({ [area.id]: true });
  useEffect(() => setOpen((o) => (o[area.id] ? o : { ...o, [area.id]: true })), [area.id]);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
  }, [page]);
  const Page = page.page;
  return (
    <div className="flex h-screen">
      <aside className="ds-menu bg-sidebar border-sidebar-line flex w-64 shrink-0 flex-col border-r">
        <a href="#/" className="flex items-center gap-2.5 px-5 pt-5 pb-4 no-underline">
          <img src={TANGI} alt="" className="size-8" />
          <span className="text-ink text-[15px] font-bold tracking-tight">Tangi design</span>
        </a>
        <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-4" aria-label="Design system">
          {GROUPS.map((g) => (
            <div key={g}>
              <div className="tg-label px-3 pb-1">{g}</div>
              {AREAS.filter((a) => a.group === g).map((a) =>
                a.pages.length === 1 ? (
                  <a key={a.id} href={href(a)} className="tg-nav-item py-1.5 text-sm" aria-current={a.id === area.id ? "page" : undefined}>
                    <span className="ds-chev" />
                    {a.label}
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
                    </button>
                    {open[a.id] && (
                      <div className="border-sidebar-line ml-5 border-l pl-2">
                        {a.pages.map((p) => (
                          <a key={p.id} href={href(a, p)} className="tg-nav-item py-1.5 text-sm" aria-current={a.id === area.id && p.id === page.id ? "page" : undefined}>
                            {p.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ),
              )}
            </div>
          ))}
        </nav>
        <div className="border-sidebar-line flex items-center justify-between border-t px-4 py-3">
          <span className="text-ink-faint text-xs">v{tokens.version}</span>
          <ThemeButton />
        </div>
      </aside>
      <main ref={main} className="min-w-0 flex-1 overflow-y-auto">
        <div key={page.id} className="ds-page">
          <Suspense fallback={<div className="text-ink-faint p-10">Loading…</div>}>
            <Page />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export function Showcase() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    document.title = route ? `${route.page.label} · Tangi design system` : "Tangi design system";
  }, [route]);
  return (
    <>
      <TitleTips />
      <Toaster />
      {route ? <Reader area={route.area} page={route.page} /> : <Home />}
    </>
  );
}
