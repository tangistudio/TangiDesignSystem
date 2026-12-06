/** The audit badges: what Tangi Voice doesn't use, what's duplicated and what's left over.
 *  Showcase only. Turned on and off from the header. Update this list as decisions are made. */
import { useEffect, useState } from "react";

export type Tag = "unused" | "dupe" | "stale" | "off";
/** `see`: where the other one is ("#/area/page"), shown as a link. */
export type Finding = { tag: Tag; note: string; see?: [string, string] };

export const TAG_LABEL: Record<Tag, string> = { unused: "Not in Voice", dupe: "Duplicate", stale: "Leftover", off: "Inconsistent" };

/** Components, by export name. Checked Dec 5 against what Tangi Voice, Tangi Flags and Tangi Studio import from the
 *  package and use (Tweak doesn't use the package yet). */
export const COMPONENTS: Record<string, Finding> = {
  // Duplicates
  MenuPanel: { tag: "dupe", note: "A menu drawn in place. Menu does the same from a trigger; Voice still uses it for the pause menu (PauseText.tsx).", see: ["Menu", "#/menus/menus"] },
  MenuRow: { tag: "dupe", note: "Same as MenuItem. Voice still uses it (PauseText.tsx, ProjectSettings.tsx).", see: ["MenuItem", "#/menus/menus"] },
  MenuTitle: { tag: "dupe", note: "Same as MenuLabel.", see: ["MenuLabel", "#/menus/menus"] },
  Count: { tag: "dupe", note: "A grey tag, the same size as Chip; no app uses it. Segmented takes a count now.", see: ["Chip", "#/content/chips"] },
  LevelTag: { tag: "dupe", note: "A tag in a fixed colour for logs. Could be a Chip with a tone.", see: ["Chip", "#/content/chips"] },
  Card: { tag: "dupe", note: "The package has two names for this same white box: Card and Panel. They look exactly alike. Voice uses Panel (Speak's Tune box); no app uses Card. Keep one name." },
  // Leftovers
  Tile: { tag: "stale", note: "Deprecated: Big choices are ThemeTile, LayoutTile, PickTile and StartPill. Only an old Studio page still uses it." },
  Tabs: { tag: "stale", note: "Pill tabs are deprecated (Segmented has a count). Line tabs aren't shown and no app uses them." },
  RadioGroup: { tag: "stale", note: "Not shown and no app uses it: choose one is a Segmented or a Picker." },
  Select: { tag: "stale", note: "Never in forms (it opens the browser's menu). Use Picker." },
  SpeechBubble: { tag: "stale", note: "Deprecated: only a Voice Design option trial (MemoryRow) uses it. It lives in Figma." },
  Notice: { tag: "stale", note: "Deprecated: a heads-up is a toast." },
  // Not in Tangi Voice
  Chip: { tag: "unused", note: "Not in Tangi Voice. Tangi Studio uses it." },
  Table: { tag: "unused", note: "Not in Tangi Voice. Tangi Flags uses it." },
  PickTile: { tag: "unused", note: "From Tangi Flags, which still builds its own tiles (design/app.jsx)." },
  CopyField: { tag: "unused", note: "Not used by any app yet." },
  DayPicker: { tag: "unused", note: "Not used by any app yet." },
  Board: { tag: "unused", note: "Not used by any app yet." },
  GrowTextarea: { tag: "unused", note: "Voice uses FitTextarea for names instead; no app grows a text box with this yet." },
  ScriptBox: { tag: "unused", note: "Speak's script box is Voice's main box, but Voice draws it itself (PauseEditor.tsx, which also holds the pause pills), not with this one. Voice should switch to it." },
  Toolbar: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  Tree: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  Split: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  StatusBar: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  LogList: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  FilterBar: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  CodeBlock: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  LtrPill: { tag: "unused", note: "Keeps a size like 4.5 GB in order inside Farsi text. No app needs it yet." },
};

/** Colour tokens, by name. */
export const TOKENS: Record<string, Finding> = {};

/** Which pieces each showcase page shows, by page id. */
export const PAGE_ITEMS: Record<string, string[]> = {
  tiles: ["PickTile"],
  inputs: ["GrowTextarea", "ScriptBox", "CopyField"],
  menus: ["MenuPanel", "MenuRow", "MenuTitle"],
  cards: ["Card"],
  chips: ["Chip", "Count"],
  tables: ["Table"],
  logs: ["LogList", "FilterBar", "LevelTag"],
  board: ["Board"],
  workbench: ["Toolbar", "Tree", "Split", "StatusBar", "Table", "LogList", "FilterBar", "CodeBlock"],
  toolbars: ["Toolbar", "StatusBar"],
  tree: ["Tree"],
  splits: ["Split"],
  code: ["CodeBlock"],
  type: ["LtrPill"],
};

/** Things that disagree with each other or with GUIDELINES, by page id (checked Dec 5). */
export const PAGE_ISSUES: Record<string, [string, Finding][]> = {
  menus: [["Menu corners", { tag: "off", note: "The menu box has its own 20 px corners; every other surface uses a radius token (lg 16, xl 22)." }]],
  tree: [["Row corners", { tag: "off", note: "Tree rows have 10 px corners; list and menu rows use other sizes. Rows should share one." }]],
};

/** Whole pages that are leftovers or explorations. */
export const PAGES: Record<string, Finding> = {
  cast: { tag: "stale", note: "An exploration, not part of the system." },
  dense: { tag: "unused", note: "For Tangi Tweak, not used yet." },
};

/** Where each piece is shown on its page: an example's title, or a class only that piece draws. Clicking a finding's
 *  name (or its "See …" link) scrolls to that example and outlines it for a moment. */
export const AT: Record<string, string> = {
  Menu: "Menu",
  MenuItem: "Menu",
  MenuLabel: "Menu",
  MenuPanel: "Something at the end of a row",
  MenuRow: "Something at the end of a row",
  MenuTitle: "Something at the end of a row",
  "Menu corners": ".tg-menu",
  Chip: ".tg-chip",
  Count: ".tg-count",
  LevelTag: ".tg-level",
  Card: ".tg-card",
  Table: ".tg-table",
  PickTile: "Picture tiles",
  CopyField: ".tg-copy-field",
  GrowTextarea: ".tg-grow",
  ScriptBox: ".tg-script-box",
  Board: ".tg-board",
  Toolbar: ".tg-toolbar",
  Tree: ".tg-tree",
  "Row corners": ".tg-tree",
  Split: ".tg-split",
  StatusBar: ".tg-statusbar",
  LogList: ".tg-log",
  FilterBar: ".tg-filter-bar",
  CodeBlock: ".tg-code",
  LtrPill: ".tg-ltr",
};

const findExample = (at: string) => {
  const examples = [...document.querySelectorAll<HTMLElement>("main .ds-example")];
  if (/^[.[#]/.test(at)) return examples.find((e) => e.querySelector(at));
  return examples.find((e) => e.querySelector(".border-b .font-semibold")?.textContent?.trim() === at);
};

/** Opens `href` if it's another page, then scrolls to the example that shows `at` and outlines it. */
export function goTo(at: string | undefined, href?: string) {
  if (href && location.hash !== href) location.hash = href;
  if (!at) return;
  const started = performance.now();
  const look = () => {
    const el = findExample(at);
    if (!el) return void (performance.now() - started < 2500 && requestAnimationFrame(look));
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("ds-flash");
    void el.offsetWidth;
    el.classList.add("ds-flash");
    setTimeout(() => el.classList.remove("ds-flash"), 1600);
  };
  requestAnimationFrame(look);
}

export const pageFindings = (id: string): [string, Finding][] => [
  ...(PAGES[id] ? [["This page", PAGES[id]] as [string, Finding]] : []),
  ...(PAGE_ITEMS[id] ?? []).filter((n) => COMPONENTS[n]).map((n) => [n, COMPONENTS[n]] as [string, Finding]),
  ...(PAGE_ISSUES[id] ?? []),
];
export const pageTags = (id: string) => [...new Set(pageFindings(id).map(([, f]) => f.tag))];

const KEY = "tangi-showcase:audit";
const listeners = new Set<(on: boolean) => void>();
export function useAudit() {
  const [on, setOn] = useState(() => localStorage.getItem(KEY) === "1");
  useEffect(() => {
    listeners.add(setOn);
    return () => void listeners.delete(setOn);
  }, []);
  const toggle = () => {
    const next = !on;
    localStorage.setItem(KEY, next ? "1" : "0");
    listeners.forEach((l) => l(next));
  };
  return [on, toggle] as const;
}

export function AuditBadge({ tag, title }: { tag: Tag; title?: string }) {
  return (
    <span className={`ds-audit ds-audit--${tag}`} title={title}>
      {TAG_LABEL[tag]}
    </span>
  );
}
