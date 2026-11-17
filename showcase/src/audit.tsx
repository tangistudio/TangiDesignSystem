/** The audit badges: what Tangi Voice doesn't use, what's duplicated and what's left over.
 *  Showcase only. Turned on and off from the header. Update this list as decisions are made. */
import { useEffect, useState } from "react";

export type Tag = "unused" | "dupe" | "stale";
export type Finding = { tag: Tag; note: string };

export const TAG_LABEL: Record<Tag, string> = { unused: "Not in Voice", dupe: "Duplicate", stale: "Leftover" };

/** Components, by export name. */
export const COMPONENTS: Record<string, Finding> = {
  // Duplicates
  Tile: { tag: "dupe", note: "Same job as StartPill, which won the review." },
  StartPill: { tag: "dupe", note: "Same job as Tile. Keep one." },
  MenuPanel: { tag: "dupe", note: "A second way to build a menu. Menu does the same." },
  MenuRow: { tag: "dupe", note: "Same as MenuItem." },
  MenuTitle: { tag: "dupe", note: "Same as MenuLabel." },
  Tabs: { tag: "dupe", note: "Pill tabs look like Segmented." },
  TipKeys: { tag: "dupe", note: "Same as Keys, smaller." },
  PausePill: { tag: "dupe", note: "Its own pill shape. Could be a Chip." },
  FeelingPill: { tag: "dupe", note: "Its own pill shape. Could be a Chip." },
  PersonalUse: { tag: "dupe", note: "A Chip with a tooltip." },
  Card: { tag: "dupe", note: "Same look as Panel." },
  Textarea: { tag: "dupe", note: "GrowTextarea does the same and grows." },
  Select: { tag: "dupe", note: "Picker does the same, in our style." },
  Waveform: { tag: "dupe", note: "WaveDots and RecordingBars also show sound." },
  ToastGallery: { tag: "dupe", note: "Toasts across apps shows the same, for every app." },
  // Leftovers
  SpeechBubble: { tag: "stale", note: "The apps dropped it. Voice still has one in MemoryRow." },
  // Not in Tangi Voice
  Chip: { tag: "unused", note: "Moosh Planner uses it." },
  Count: { tag: "unused", note: "Not used by any app yet." },
  Progress: { tag: "unused", note: "Voice has its own progress bar." },
  CopyField: { tag: "unused", note: "Not used by any app yet." },
  DayPicker: { tag: "unused", note: "Planner piece, not used yet." },
  List: { tag: "unused", note: "Moosh Planner uses it." },
  ListRow: { tag: "unused", note: "Moosh Planner uses it." },
  Board: { tag: "unused", note: "Planner piece, not used yet." },
  SettingsGroup: { tag: "unused", note: "Voice has its own settings rows." },
  SettingsRow: { tag: "unused", note: "Voice has its own settings rows." },
  RadioGroup: { tag: "unused", note: "Not used by any app yet." },
  GrowTextarea: { tag: "unused", note: "Voice has its own." },
  Spinner: { tag: "unused", note: "Not used by any app yet." },
  Skeleton: { tag: "unused", note: "Not used by any app yet." },
  Toolbar: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  Tree: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  Split: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  StatusBar: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  Table: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  LogList: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  FilterBar: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  CodeBlock: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  ThemeTile: { tag: "unused", note: "Voice has its own theme tiles." },
  LayoutTile: { tag: "unused", note: "Voice has its own layout tiles." },
  Rail: { tag: "unused", note: "Voice has its own rail." },
  StoryCard: { tag: "unused", note: "Voice has its own." },
  RecordingBars: { tag: "unused", note: "Voice has its own." },
  ScriptBox: { tag: "unused", note: "Voice has its own." },
  FeelingsMenu: { tag: "unused", note: "Voice has its own." },
  ColonMenu: { tag: "unused", note: "Voice has its own." },
  QualityMenu: { tag: "unused", note: "Voice has its own." },
  LanguageMenu: { tag: "unused", note: "Voice has its own." },
  Walkthrough: { tag: "unused", note: "Voice has its own tips dialog." },
  ScriptText: { tag: "unused", note: "Voice has its own Persian helpers." },
  LtrPill: { tag: "unused", note: "Not used by any app yet." },
};

/** Colour tokens, by name. */
export const TOKENS: Record<string, Finding> = {
  sky: { tag: "stale", note: "Only for illustrations. Nothing uses it." },
  sidebar: { tag: "stale", note: "No app has a darker sidebar any more." },
  "sidebar-line": { tag: "stale", note: "No app has a darker sidebar any more." },
  "app-shade": { tag: "stale", note: "Shadow colour. We're removing shadows." },
  brown: { tag: "unused", note: "Only the big feature card." },
  "on-accent": { tag: "unused", note: "No words sit on the orange any more." },
  "ink-warning": { tag: "unused", note: "Nothing uses it yet." },
};

/** Which pieces each showcase page shows, by page id. */
export const PAGE_ITEMS: Record<string, string[]> = {
  tiles: ["Tile"],
  "picture-tiles": ["ThemeTile", "LayoutTile", "StartPill"],
  inputs: ["Textarea", "Select"],
  script: ["ScriptBox", "StoryCard", "RecordingBars"],
  pickers: ["Select"],
  tabs: ["Tabs", "RadioGroup", "GrowTextarea"],
  settings: ["SettingsGroup", "SettingsRow"],
  cards: ["Card", "SpeechBubble"],
  lists: ["List", "ListRow"],
  board: ["Board"],
  chips: ["Chip", "Count"],
  pills: ["PausePill", "FeelingPill", "Chip"],
  progress: ["Progress"],
  loading: ["Spinner", "Skeleton"],
  walkthrough: ["Walkthrough"],
  "rich-menus": ["MenuPanel", "MenuRow", "MenuTitle", "FeelingsMenu", "ColonMenu", "QualityMenu", "LanguageMenu", "PersonalUse"],
  tooltip: ["TipKeys"],
  toasts: ["ToastGallery"],
  rail: ["Rail"],
  workbench: ["Toolbar", "Tree", "Split", "StatusBar", "Table", "LogList", "FilterBar", "CodeBlock"],
  toolbars: ["Toolbar", "StatusBar"],
  tree: ["Tree"],
  splits: ["Split"],
  tables: ["Table", "LogList", "FilterBar"],
  code: ["CodeBlock"],
  little: ["CopyField", "Waveform", "SpeechBubble"],
  persian: ["ScriptText", "LtrPill"],
};

/** Whole pages that are leftovers or explorations. */
export const PAGES: Record<string, Finding> = {
  compare: { tag: "stale", note: "The shadcn comparison is done." },
  archive: { tag: "stale", note: "Old designs, kept as pictures." },
  cast: { tag: "stale", note: "An exploration, not part of the system." },
  dense: { tag: "unused", note: "For Tangi Tweak, not used yet." },
  "toasts-apps": { tag: "dupe", note: "Overlaps the Toasts page." },
  "rich-menus": { tag: "dupe", note: "Overlaps Menus & popovers." },
  "picture-tiles": { tag: "dupe", note: "Overlaps Tiles." },
  rail: { tag: "dupe", note: "Overlaps Navigation." },
  little: { tag: "stale", note: "A catch-all page. Its pieces belong elsewhere." },
};

export const pageFindings = (id: string): [string, Finding][] => [
  ...(PAGES[id] ? [["This page", PAGES[id]] as [string, Finding]] : []),
  ...(PAGE_ITEMS[id] ?? []).filter((n) => COMPONENTS[n]).map((n) => [n, COMPONENTS[n]] as [string, Finding]),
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
