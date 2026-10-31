import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from "react";
import { Button, CaretDown, CaretRight, Moon, Sun, TitleTips, Toaster, useTheme } from "@tangi/design/react";
import { tokens } from "@tangi/design/tokens";
import { Motion, Shape, Type } from "./pages/foundations";
import { Brand, Interface, Overview, Palette } from "./pages/colour";
import { BoardPage, Buttons, Cards, Chips, Dialogs, Inputs, Little, Lists, Navigation, Pickers, ProgressPage, Tiles, Tooltips } from "./pages/components";
import { Avatars, Mascot } from "./pages/mascot";
import { Cast } from "./pages/cast";
import { Words } from "./pages/words";
import { Toasts } from "./pages/toasts";

const Icons = lazy(() => import("./pages/icons"));
// shadcn/ui copies, for deciding what to adopt. Loaded only when opened.
const Compare = lazy(() => import("./pages/compare").then((m) => ({ default: m.Compare })));

type Leaf = { id: string; label: string; page: ComponentType };
type Branch = { id: string; label: string; children: Leaf[] };
type Item = Leaf | Branch;
const NAV: { label: string; items: Item[] }[] = [
  { label: "Overview", items: [{ id: "tangi", label: "Tangi", page: Overview }] },
  {
    label: "Foundations",
    items: [
      {
        id: "colour",
        label: "Colour",
        children: [
          { id: "brand", label: "Brand", page: Brand },
          { id: "interface", label: "Interface", page: Interface },
          { id: "palette", label: "Palette", page: Palette },
        ],
      },
      { id: "type", label: "Type", page: Type },
      { id: "shape", label: "Shape", page: Shape },
      { id: "motion", label: "Motion", page: Motion },
    ],
  },
  {
    label: "Components",
    items: [
      {
        id: "actions",
        label: "Actions",
        children: [
          { id: "buttons", label: "Buttons", page: Buttons },
          { id: "tiles", label: "Tiles", page: Tiles },
        ],
      },
      {
        id: "forms",
        label: "Forms & pickers",
        children: [
          { id: "inputs", label: "Inputs & fields", page: Inputs },
          { id: "pickers", label: "Pickers", page: Pickers },
        ],
      },
      {
        id: "content",
        label: "Content",
        children: [
          { id: "cards", label: "Cards & panels", page: Cards },
          { id: "lists", label: "Lists", page: Lists },
          { id: "board", label: "Board", page: BoardPage },
          { id: "chips", label: "Chips, counts & dots", page: Chips },
          { id: "progress", label: "Progress", page: ProgressPage },
        ],
      },
      {
        id: "overlays",
        label: "Overlays & navigation",
        children: [
          { id: "dialogs", label: "Dialogs", page: Dialogs },
          { id: "tooltip", label: "Tooltip", page: Tooltips },
          { id: "toasts", label: "Toasts", page: Toasts },
          { id: "navigation", label: "Navigation", page: Navigation },
        ],
      },
      { id: "little", label: "Little things", page: Little },
      { id: "compare", label: "Compare with shadcn", page: Compare },
    ],
  },
  {
    label: "Brand",
    items: [
      { id: "icons", label: "Icons", page: Icons },
      { id: "mascot", label: "The tangerines", page: Mascot },
      { id: "avatars", label: "Fruit friends", page: Avatars },
      { id: "cast", label: "Cast (exploring)", page: Cast },
      { id: "words", label: "Voice & words", page: Words },
    ],
  },
];

type Flat = Leaf & { parent?: string };
const leaves: Flat[] = NAV.flatMap((g) => g.items.flatMap((i): Flat[] => ("children" in i ? i.children.map((c) => ({ ...c, parent: i.id })) : [i])));
const readRoute = () => {
  const id = location.hash.replace(/^#\/?/, "").split("/").pop() || "tangi";
  return leaves.some((l) => l.id === id) ? id : "tangi";
};

export function Showcase() {
  const { theme, toggle } = useTheme();
  const [route, setRoute] = useState(readRoute);
  const current = leaves.find((l) => l.id === route)!;
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(NAV.flatMap((g) => g.items.filter((i) => "children" in i).map((i) => [i.id, true]))));
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const on = () => setRoute(readRoute());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
    document.title = `${current.label} · Tangi design system`;
  }, [current]);

  const href = (l: { id: string; parent?: string }) => `#/${l.parent ? `${l.parent}/` : ""}${l.id}`;
  const Page = current.page;
  return (
    <div className="flex h-screen">
      <aside className="bg-sidebar border-sidebar-line flex w-64 shrink-0 flex-col border-r">
        <a href="#/tangi" className="flex items-center gap-2.5 px-5 pt-5 pb-4">
          <img src="/tangi-small.svg" alt="" className="size-8" />
          <span className="leading-tight">
            <span className="block text-[15px] font-bold tracking-tight">Tangi design</span>
            <span className="text-ink-faint text-xs">v{tokens.version}</span>
          </span>
        </a>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4" aria-label="Design system">
          {NAV.map((g) => (
            <div key={g.label}>
              <div className="tg-label px-3 pb-1">{g.label}</div>
              {g.items.map((item) =>
                "children" in item ? (
                  <div key={item.id}>
                    <button
                      className="tg-nav-item w-full cursor-pointer border-0 bg-transparent text-left text-sm"
                      aria-expanded={open[item.id]}
                      onClick={() => setOpen((o) => ({ ...o, [item.id]: !o[item.id] }))}
                    >
                      {open[item.id] ? <CaretDown /> : <CaretRight />}
                      {item.label}
                    </button>
                    {open[item.id] && (
                      <div className="border-sidebar-line ml-5 border-l pl-2">
                        {item.children.map((c) => (
                          <a key={c.id} href={href({ id: c.id, parent: item.id })} className="tg-nav-item py-1.5 text-sm" aria-current={route === c.id ? "page" : undefined}>
                            {c.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <a key={item.id} href={href(item)} className="tg-nav-item py-1.5 text-sm" aria-current={route === item.id ? "page" : undefined}>
                    {item.label}
                  </a>
                ),
              )}
            </div>
          ))}
        </nav>
        <div className="border-sidebar-line flex items-center justify-between border-t px-4 py-3">
          <span className="text-ink-dull text-xs">{theme === "dark" ? "Dark · Mocha" : "Light · Apricot"}</span>
          <Button size="icon" variant="ghost" onClick={toggle} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
        </div>
      </aside>
      <TitleTips />
      <Toaster />
      <main ref={main} className="min-w-0 flex-1 overflow-y-auto">
        <Suspense fallback={<div className="text-ink-faint p-10">Loading…</div>}>
          <Page />
        </Suspense>
      </main>
    </div>
  );
}
