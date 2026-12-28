/** The audit badges: what Tangi Voice doesn't use, what's duplicated and what's left over.
 *  Showcase only. Turned on and off from the header. Update this list as decisions are made. */
import { useEffect, useState } from "react";
import { UNSHOWN } from "./usedIn";

export type Tag = "unused" | "dupe" | "stale" | "off";
/** `see`: where the other one is ("#/area/page"), shown as a link. */
export type Finding = { tag: Tag; note: string; see?: [string, string] };

export const TAG_LABEL: Record<Tag, string> = { unused: "Not in Voice", dupe: "Duplicate", stale: "Leftover", off: "Inconsistent" };

/** Components, by export name. Checked Dec 5 against what Tangi Voice, Tangi Flags and Tangi Studio import from the
 *  package and use (Tweak doesn't use the package yet). */
export const COMPONENTS: Record<string, Finding> = {
  // Leftovers
  SpeechBubble: { tag: "stale", note: "Deprecated: only a Voice Design option trial (MemoryRow) uses it. It lives in Figma." },
  // Not in Tangi Voice
  Table: { tag: "unused", note: "Not in Tangi Voice. Tangi Flags uses it." },
  PickTile: { tag: "unused", note: "From Tangi Flags, which still builds its own tiles (design/app.jsx)." },
  CopyField: { tag: "unused", note: "Not used by any app yet." },
  DayPicker: { tag: "unused", note: "Not used by any app yet." },
  GrowTextarea: { tag: "unused", note: "Voice uses FitTextarea for names instead; no app grows a text box with this yet." },
  Split: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  CodeBlock: { tag: "unused", note: "For Tangi Tweak, not used yet." },
};

/** Colour tokens, by name. */
export const TOKENS: Record<string, Finding> = {
  "accent-faint": { tag: "unused", note: "Nothing uses it: not the package, not any app (checked Dec 6)." },
  "accent-deep": { tag: "unused", note: "Nothing uses it: not the package, not any app (checked Dec 6)." },
};

/** Which pieces each showcase page shows, by page id. */
export const PAGE_ITEMS: Record<string, string[]> = {
  tiles: ["PickTile"],
  inputs: ["GrowTextarea", "CopyField"],
  tables: ["Table"],
  splits: ["Split"],
  code: ["CodeBlock"],
};

/** Things that disagree with each other or with GUIDELINES, by page id (checked Dec 5). */
export const PAGE_ISSUES: Record<string, [string, Finding][]> = {
  // Keep the audit useful if a future component is added without a showcase example.
  ...(UNSHOWN.length ? { interface: [["Examples to add", { tag: "off", note: `${UNSHOWN.length} component ${UNSHOWN.length === 1 ? "style has" : "styles have"} no showcase example yet. This only affects the “Where it's used” previews, not the apps.` }] as [string, Finding]] } : {}),
  menus: [
    ["Menu box", { tag: "off", note: "Menus from a button (Menu, right-click) have 6 px inside; pickers have 8 px. So a menu's words start 46 px from its edge, a picker's 48 px. (Corners now match: 24 px.)" }],
  ],
  pickers: [
    ["Picked in a segmented control", { tag: "off", note: "The picked option is white (app-box); everywhere else the picked thing is app-selected (rows, nav, start pills)." }],
  ],
  tables: [],
  chips: [
    ["Second title", { tag: "off", note: "This page has a second big page title partway down (two pages joined). Other pages use one title." }],
  ],
  tooltip: [
    ["Example without a title", { tag: "off", note: "An example here has no title, so it reads differently from every other example card." }],
  ],
};

/** Whole pages that are leftovers or explorations. */
export const PAGES: Record<string, Finding> = {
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
  "Menu box": ".tg-menu",
  "Row height with a face": "Pictures at the start of a row",

  "Picked in a segmented control": ".tg-segmented",

  Chip: ".tg-chip",
  Card: ".tg-card",
  Table: ".tg-table",
  PickTile: "Picture tiles",
  CopyField: ".tg-copy-field",
  GrowTextarea: ".tg-grow",
  Split: ".tg-split",
  CodeBlock: ".tg-code",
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
