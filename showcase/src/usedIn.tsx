import type { ReactNode } from "react";
import {
  BoardCard,
  Button,
  Card,
  Chip,
  CodeBlock,
  Count,
  Dialog,
  LevelTag,
  List,
  ListRow,
  Laptop,
  Microphone,
  Progress,
  Segmented,
  Skeleton,
  Sparkle,
  StatusBar,
  StatusItem,
  Switch,
  ThemeTile,
  ThemeTiles,
  Toast,
  Tree,
} from "@tangi/design/react";
import pear from "../../assets/avatars/pear.svg?url";

const noop = () => {};

/** Showcase pages, the tg-* classes they show (in sidebar order) and a tiny preview of each. */
export const USED_IN: { href: string; label: string; kind: string; classes: string[]; preview: ReactNode }[] = [
  {
    href: "#/foundations/type",
    label: "Type",
    kind: "Foundations",
    classes: ["page-title", "page-subtitle", "section-title", "display"],
    preview: (
      <div>
        <div className="tg-page-title">Voices</div>
        <div className="tg-page-subtitle">Yours, plus a few friends.</div>
      </div>
    ),
  },
  {
    href: "#/buttons/buttons",
    label: "Buttons",
    kind: "Buttons",
    classes: ["button"],
    preview: (
      <div className="flex gap-2">
        <Button variant="primary">Make clip</Button>
        <Button>Go back</Button>
      </div>
    ),
  },
  {
    href: "#/buttons/tiles",
    label: "Big choices",
    kind: "Buttons",
    classes: ["tile"],
    preview: <ThemeTiles className="w-40"><ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent-bright)" }} selected /></ThemeTiles>,
  },
  {
    href: "#/inputs/inputs",
    label: "Text fields",
    kind: "Inputs",
    classes: ["input", "field", "search", "copy-field", "slider"],
    preview: <input className="tg-input w-52" defaultValue="Morning notes" readOnly />,
  },
  {
    href: "#/inputs/pickers",
    label: "Choices",
    kind: "Inputs",
    classes: ["checkbox", "radio", "switch", "segmented", "select", "picker", "picked", "option", "option-check", "tabs"],
    preview: (
      <div className="flex items-center gap-3">
        <Segmented label="Mode" value="light" onChange={noop} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
        <Switch defaultChecked readOnly />
      </div>
    ),
  },
  {
    href: "#/content/lists",
    label: "Settings rows",
    kind: "Content",
    classes: ["settings"],
    preview: (
      <div className="bg-app-box flex w-56 items-center gap-3 rounded-2xl px-4 py-3">
        <div className="flex-1">
          <div className="text-sm font-medium">Ready sound</div>
          <div className="text-ink-dull text-xs">A little chime.</div>
        </div>
        <Switch defaultChecked readOnly />
      </div>
    ),
  },
  {
    href: "#/menus/menus",
    label: "Menus",
    kind: "Menus",
    classes: ["menu", "popover"],
    preview: (
      <div className="tg-popover tg-menu w-44">
        <div className="tg-menu__item">
          <span className="tg-menu__gap" />
          <span className="tg-menu__label">Rename</span>
        </div>
        <div className="tg-menu__item" data-highlighted="">
          <span className="tg-menu__gap" />
          <span className="tg-menu__label">Duplicate</span>
        </div>
      </div>
    ),
  },
  { href: "#/messages/toasts", label: "Toasts", kind: "Messages", classes: ["toast", "toast-gallery"], preview: <Toast kind="success">Saved</Toast> },
  {
    href: "#/messages/dialogs",
    label: "Dialogs",
    kind: "Messages",
    classes: ["dialog", "confirm"],
    preview: (
      <div className="tg-dialog w-56" style={{ padding: 16, boxShadow: "none" }}>
        <div className="font-semibold">Delete this clip?</div>
        <div className="text-ink-dull mt-1 text-xs">You can't undo this.</div>
      </div>
    ),
  },
  { href: "#/messages/tooltip", label: "Tooltips", kind: "Messages", classes: ["tip", "keys"], preview: <span className="tg-tip">Copy</span> },
  {
    href: "#/navigation/navigation",
    label: "Sidebar",
    kind: "Navigation",
    classes: ["nav-item", "frame", "page-panel"],
    preview: (
      <nav className="w-44">
        <a className="tg-nav-item" aria-current="page">
          <Microphone /> Speak
        </a>
        <a className="tg-nav-item">
          <Sparkle /> Voices
        </a>
      </nav>
    ),
  },
  {
    href: "#/content/cards",
    label: "Cards",
    kind: "Content",
    classes: ["card", "panel", "on-box", "on-page"],
    preview: (
      <Card className="w-52" style={{ padding: 16 }}>
        <div className="font-medium">Morning notes</div>
        <div className="text-ink-dull text-xs">2 clips</div>
      </Card>
    ),
  },
  {
    href: "#/content/lists",
    label: "Lists",
    kind: "Content",
    classes: ["row"],
    preview: (
      <List className="w-56">
        <ListRow meta="2 min ago">Morning notes</ListRow>
        <ListRow meta="Yesterday">Intro</ListRow>
      </List>
    ),
  },
  {
    href: "#/content/chips",
    label: "Chips",
    kind: "Content",
    classes: ["chip", "count", "dot", "level"],
    preview: (
      <div className="flex gap-2">
        <Chip variant="accent">Today</Chip>
        <Chip tone="green">Done</Chip>
        <Chip>Tue</Chip>
      </div>
    ),
  },
  {
    href: "#/content/board",
    label: "Board",
    kind: "Content",
    classes: ["board", "day"],
    preview: (
      <div className="w-52">
        <div className="text-ink-dull mb-2 text-xs font-medium">Today</div>
        <BoardCard>Write the intro</BoardCard>
      </div>
    ),
  },
  {
    href: "#/progress/progress",
    label: "Progress",
    kind: "Progress",
    classes: ["progress", "progress-row", "waveform"],
    preview: (
      <div className="w-56">
        <Progress value={0.6} label="Downloading" />
      </div>
    ),
  },
  {
    href: "#/progress/loading",
    label: "Loading",
    kind: "Progress",
    classes: ["skeleton"],
    preview: (
      <div className="flex w-48 flex-col gap-2">
        <Skeleton width="70%" />
        <Skeleton />
        <Skeleton width="50%" />
      </div>
    ),
  },
  {
    href: "#/tools/toolbars",
    label: "Toolbars",
    kind: "Tools",
    classes: ["toolbar", "statusbar"],
    preview: (
      <StatusBar className="w-56">
        <StatusItem tone="success">Ready</StatusItem>
        <StatusItem icon={Laptop}>Mac</StatusItem>
      </StatusBar>
    ),
  },
  {
    href: "#/tools/tree",
    label: "Tree",
    kind: "Tools",
    classes: ["tree"],
    preview: (
      <div className="w-48">
        <Tree label="Files" selected="b" expanded={["a"]} nodes={[{ id: "a", label: "Notes", children: [{ id: "b", label: "Intro.md" }, { id: "c", label: "Ideas.md" }] }]} />
      </div>
    ),
  },
  {
    href: "#/tools/splits",
    label: "Split panes",
    kind: "Tools",
    classes: ["split"],
    preview: (
      <div className="border-app-line bg-app-box flex h-20 w-56 overflow-hidden rounded-xl border">
        <div className="border-app-line w-1/3 border-r" />
        <div className="flex-1" />
      </div>
    ),
  },
  {
    href: "#/content/tables",
    label: "Tables",
    kind: "Content",
    classes: ["table"],
    preview: (
      <div className="border-app-line bg-app-box text-ink-dull flex w-56 flex-col overflow-hidden rounded-xl border text-tiny">
        <div className="border-app-line flex justify-between border-b px-3 py-1.5 font-semibold"><span>Name</span><span>Length</span></div>
        <div className="flex justify-between px-3 py-1.5"><span>Welcome message</span><span>0:12</span></div>
        <div className="flex justify-between px-3 py-1.5"><span>Podcast intro</span><span>1:04</span></div>
      </div>
    ),
  },
  {
    href: "#/tools/logs",
    label: "Logs & filters",
    kind: "Tools",
    classes: ["log", "messages"],
    preview: (
      <div className="bg-app-box text-ink-dull flex w-56 flex-col gap-1.5 rounded-xl p-3 font-mono text-tiny">
        <div className="flex items-center gap-2">
          <LevelTag level="info" /> strategy active
        </div>
        <div className="flex items-center gap-2">
          <LevelTag level="error" /> unexpected token
        </div>
      </div>
    ),
  },
  { href: "#/tools/code", label: "Code", kind: "Tools", classes: ["code"], preview: <CodeBlock className="w-56" code={`const tangi = "hello";`} /> },
  {
    href: "#/tools/dense",
    label: "Dense",
    kind: "Tools",
    classes: ["dense"],
    preview: (
      <List className="tg-dense w-56">
        <ListRow meta="12 KB">notes.txt</ListRow>
        <ListRow meta="4 KB">intro.md</ListRow>
      </List>
    ),
  },
  { href: "#/illustrations/illustrations", label: "Fruit friends", kind: "Visuals", classes: ["avatar"], preview: <img src={pear} width={48} height={48} className="tg-avatar tg-avatar--fruit" alt="" /> },
];

/** The pages whose components use any of these tg-* classes. */
export function usedIn(classes: string[]) {
  const set = new Set(classes.map((c) => c.replace(/^tg-/, "").replace(/^tk-.*/, "code")));
  return USED_IN.filter((p) => p.classes.some((c) => set.has(c)));
}

/** A pop-up with a small preview of every place a colour shows up. */
export function UsedInDialog({ name, classes, open, onClose }: { name: string; classes: string[]; open: boolean; onClose: () => void }) {
  const pages = usedIn(classes);
  return (
    <Dialog open={open} onClose={onClose} title={
        <span className="flex items-center gap-2">
          Where {name} is used <Count>{pages.length}</Count>
        </span>
      } width={960}>
      <div className="grid max-h-[60vh] gap-3 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((p) => (
          <a key={p.href} href={p.href} onClick={onClose} className="ds-tile no-underline">
            <div className="ds-tile__stage ds-tile__stage--small" aria-hidden="true" inert>
              {p.preview}
            </div>
            <div className="ds-tile__name">
              <span className="text-ink font-semibold">{p.label}</span>
              <span className="text-ink-faint text-md">{p.kind}</span>
              <span className="text-ink-faint ml-auto">→</span>
            </div>
          </a>
        ))}
      </div>
    </Dialog>
  );
}

