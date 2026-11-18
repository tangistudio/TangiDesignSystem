/** The audit badges: what Tangi Voice doesn't use, what's duplicated and what's left over.
 *  Showcase only. Turned on and off from the header. Update this list as decisions are made. */
import { useEffect, useState } from "react";

export type Tag = "unused" | "dupe" | "stale" | "off";
/** `see`: where the other one is ("#/area/page"), shown as a link. */
export type Finding = { tag: Tag; note: string; see?: [string, string] };

export const TAG_LABEL: Record<Tag, string> = { unused: "Not in Voice", dupe: "Duplicate", stale: "Leftover", off: "Inconsistent" };

/** Components, by export name. */
export const COMPONENTS: Record<string, Finding> = {
  // Duplicates
  Tile: { tag: "dupe", note: "Same job as StartPill, which won the review.", see: ["StartPill", "#/buttons/tiles"] },
  StartPill: { tag: "dupe", note: "Same job as Tile. Keep one.", see: ["Tile", "#/buttons/tiles"] },
  MenuPanel: { tag: "dupe", note: "A second way to build a menu. Menu does the same.", see: ["Menu", "#/menus/menus"] },
  MenuRow: { tag: "dupe", note: "Same as MenuItem.", see: ["MenuItem", "#/menus/menus"] },
  MenuTitle: { tag: "dupe", note: "Same as MenuLabel.", see: ["MenuLabel", "#/menus/menus"] },
  Tabs: { tag: "dupe", note: "Pill tabs look like Segmented.", see: ["Segmented", "#/inputs/pickers"] },
  TipKeys: { tag: "dupe", note: "Same as Keys, smaller.", see: ["Keys", "#/messages/tooltip"] },
  Count: { tag: "dupe", note: "A grey tag. Could be a Chip, so there's one tag.", see: ["Chip", "#/content/chips"] },
  LevelTag: { tag: "dupe", note: "A tag in a fixed colour for logs. Could be a Chip with a tone.", see: ["Chip", "#/content/chips"] },
  PersonalUse: { tag: "dupe", note: "A Chip with a tooltip.", see: ["Chip", "#/content/chips"] },
  Card: { tag: "dupe", note: "Same look as Panel.", see: ["Panel", "#/content/cards"] },
  Textarea: { tag: "dupe", note: "GrowTextarea does the same and grows.", see: ["GrowTextarea", "#/inputs/pickers"] },
  Select: { tag: "dupe", note: "Picker does the same, in our style.", see: ["Picker", "#/inputs/pickers"] },
  Waveform: { tag: "dupe", note: "WaveDots and RecordingBars also show sound.", see: ["RecordingBars", "#/progress/progress"] },
  ToastGallery: { tag: "dupe", note: "Toasts across apps shows the same, for every app.", see: ["Toasts across apps", "#/messages/toasts"] },
  // Leftovers
  SpeechBubble: { tag: "stale", note: "The apps dropped it. Voice still has one in MemoryRow." },
  // Not in Tangi Voice
  Chip: { tag: "unused", note: "Moosh Planner uses it." },
  Progress: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (ui.tsx), not this one." },
  CopyField: { tag: "unused", note: "Not used by any app yet." },
  DayPicker: { tag: "unused", note: "Planner piece, not used yet." },
  List: { tag: "unused", note: "Moosh Planner uses it." },
  ListRow: { tag: "unused", note: "Moosh Planner uses it." },
  Board: { tag: "unused", note: "Planner piece, not used yet." },
  SettingsGroup: { tag: "unused", note: "Voice still runs its own settings rows (Settings.tsx), not this one." },
  SettingsRow: { tag: "unused", note: "Voice still runs its own settings rows (Settings.tsx), not this one." },
  RadioGroup: { tag: "unused", note: "Not used by any app yet." },
  GrowTextarea: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (kit.tsx), not this one." },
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
  ThemeTile: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (Settings.tsx), not this one." },
  LayoutTile: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (layoutChoice.tsx), not this one." },
  Rail: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (AppShell.tsx), not this one." },
  StoryCard: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (Onboarding.tsx), not this one." },
  RecordingBars: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (Onboarding.tsx), not this one." },
  ScriptBox: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (PauseEditor.tsx), not this one." },
  FeelingsMenu: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (FeelingMenu.tsx), not this one." },
  ColonMenu: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (FeelingMenu.tsx), not this one." },
  QualityMenu: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (QualityPicker.tsx), not this one." },
  LanguageMenu: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (LanguagePicker.tsx), not this one." },
  Walkthrough: { tag: "unused", note: "Copied from Voice, but Voice still runs its original (RecordTips.tsx), not this one." },
  ScriptText: { tag: "unused", note: "Text that switches to Shabnam and right to left by itself when it holds Persian or Arabic. Voice does this its own way." },
  LtrPill: { tag: "unused", note: "Keeps a number, size or shortcut reading left to right inside right-to-left text. No app uses it yet." },
};

/** Colour tokens, by name. */
export const TOKENS: Record<string, Finding> = {
  "on-accent": { tag: "unused", note: "No words sit on the orange any more." },
};

/** Which pieces each showcase page shows, by page id. */
export const PAGE_ITEMS: Record<string, string[]> = {
  tiles: ["Tile", "ThemeTile", "LayoutTile", "StartPill"],
  inputs: ["Textarea", "Select", "ScriptBox", "StoryCard", "RecordingBars", "CopyField"],
  pickers: ["Select", "Tabs", "RadioGroup", "GrowTextarea"],
  settings: ["SettingsGroup", "SettingsRow"],
  menus: ["MenuPanel", "MenuRow", "MenuTitle", "FeelingsMenu", "ColonMenu", "QualityMenu", "LanguageMenu", "PersonalUse"],
  toasts: ["ToastGallery"],
  notices: ["SpeechBubble"],
  tooltip: ["TipKeys"],
  walkthrough: ["Walkthrough"],
  navigation: ["Rail"],
  cards: ["Card"],
  lists: ["List", "ListRow"],
  chips: ["Chip", "Count", "PausePill", "FeelingPill"],
  tables: ["Table", "LogList", "FilterBar", "LevelTag"],
  board: ["Board"],
  progress: ["Progress", "Waveform"],
  loading: ["Spinner", "Skeleton"],
  workbench: ["Toolbar", "Tree", "Split", "StatusBar", "Table", "LogList", "FilterBar", "CodeBlock"],
  toolbars: ["Toolbar", "StatusBar"],
  tree: ["Tree"],
  splits: ["Split"],
  code: ["CodeBlock"],
  rtl: ["ScriptText", "LtrPill"],
};

/** Inconsistencies found on Nov 17: things that disagree with each other or with GUIDELINES, by page id. */
export const PAGE_ISSUES: Record<string, [string, Finding][]> = {
  menus: [["Menu corners", { tag: "off", note: "The menu box has its own 20 px corners; every other surface uses a radius token (lg 16, xl 22)." }]],
  pickers: [["Segmented corners", { tag: "off", note: "Each option has 9 px corners, which isn't a token. The control around it uses md (12)." }]],
  tree: [["Row corners", { tag: "off", note: "Tree rows have 10 px corners; list and menu rows use other sizes. Rows should share one." }]],
  loading: [["Skeleton corners", { tag: "off", note: "8 px, not a token." }]],
  tooltip: [["Key cap corners", { tag: "off", note: "Keys inside a tooltip are 7 px; Keys elsewhere use md (12). One key cap." }]],
  dialogs: [["Shadow", { tag: "off", note: "Dialogs and menus have drop shadows. You prefer flat; open on the Review tab." }]],
  chips: [["Three tag shapes", { tag: "off", note: "Chip, Count and LevelTag are each a small boxed word. Corners now match (6 px); sizes and padding still differ." }]],
};

/** Whole pages that are leftovers or explorations. */
export const PAGES: Record<string, Finding> = {
  cast: { tag: "stale", note: "An exploration, not part of the system." },
  dense: { tag: "unused", note: "For Tangi Tweak, not used yet." },
};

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
