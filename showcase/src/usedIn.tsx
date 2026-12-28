import type { ReactNode } from "react";
import {
  Avatar,
  Button,
  Card,
  Chip,
  CodeBlock,
  Dialog,
  DayPicker,
  FlagLine,
  Gear,
  House,
  Keys,
  Microphone,
  PausePill,
  Progress,
  Rail,
  SearchField,
  Segmented,
  SiteEnd,
  Slider,
  Sparkle,
  Split,
  Switch,
  Table,
  Tangi,
  ThemeTile,
  ThemeTiles,
  TipDoodle,
  Toast,
  UsersThree,
  voiceCover,
} from "@tangi/design/react";
import componentsCss from "../../src/css/components.css?raw";
import piecesCss from "../../src/css/pieces.css?raw";
import footerTangerine from "../../assets/illustrations/tangi-studio/footer/footer-tangerine-15d.webp";
import { hasUnshownStyles, styleClasses, unshownComponents } from "./where-used";

const noop = () => {};

/** Showcase pages, the tg-* classes each one shows (its own pieces only, checked by visiting every page) and a tiny
 *  preview drawn with the same components. A class lives on one page: the one that explains it. */
export const USED_IN: { href: string; label: string; area: string; classes: string[]; preview: ReactNode }[] = [
  {
    href: "#/foundations/type",
    label: "Type",
    area: "Type, shape & motion",
    classes: ["page-title", "page-subtitle", "section-title", "ltr"],
    preview: (
      <div>
        <div className="tg-page-title">Voices</div>
        <div className="tg-page-subtitle">Yours, plus a few friends.</div>
      </div>
    ),
  },
  { href: "#/foundations/shortcuts", label: "Shortcuts", area: "Type, shape & motion", classes: ["keys"], preview: <Keys combo="mod+shift+k" /> },
  {
    href: "#/icons/icons",
    label: "Icons",
    area: "Icons",
    classes: ["icon-auto", "icon-fill", "icon-knock"],
    preview: (
      <div className="text-ink flex items-center gap-4">
        <Microphone size={22} />
        <Sparkle size={22} />
        <Gear size={22} />
      </div>
    ),
  },
  {
    href: "#/buttons/buttons",
    label: "Buttons",
    area: "Buttons",
    classes: ["button", "button-group", "choice-button", "dense"],
    preview: (
      <div className="flex gap-2">
        <Button>Go back</Button>
        <Button variant="primary">Make clip</Button>
      </div>
    ),
  },
  {
    href: "#/buttons/tiles",
    label: "Big choices",
    area: "Buttons",
    classes: ["theme-tile", "pick-tile", "pick-tiles", "layout-tile", "start-pill", "start-pills"],
    preview: (
      <ThemeTiles className="w-60" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
        <ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent-bright)" }} selected />
        <ThemeTile name="Blue" colors={{ strong: "var(--tangi-blue)" }} />
      </ThemeTiles>
    ),
  },
  {
    href: "#/inputs/inputs",
    label: "Text fields",
    area: "Inputs",
    classes: ["input", "field", "fit", "grow", "copy-field", "script-box", "search", "on-box"],
    preview: <input className="tg-input w-56" defaultValue="Morning notes" readOnly />,
  },
  {
    href: "#/inputs/pickers",
    label: "Choices",
    area: "Inputs",
    classes: ["checkbox", "switch", "segmented", "picker", "picked", "option", "option-check", "tabs", "slider", "labelled"],
    preview: (
      <div className="flex items-center gap-3">
        <Segmented label="Mode" value="light" onChange={noop} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
        <Switch defaultChecked readOnly />
      </div>
    ),
  },
  {
    href: "#/inputs/pickers",
    label: "Days",
    area: "Inputs",
    classes: ["day", "days"],
    preview: <DayPicker days={[21, 22, 23].map((day) => ({ date: new Date(2026, 11, day) }))} today={new Date(2026, 11, 21)} value={new Date(2026, 11, 21)} />,
  },
  {
    href: "#/menus/menus",
    label: "Menus & popovers",
    area: "Menus",
    classes: ["menu", "popover", "popover-footer", "language", "quality", "personal-use"],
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
  {
    href: "#/menus/menus",
    label: "Control popover",
    area: "Menus",
    classes: ["control-popover"],
    preview: <div className="tg-popover tg-control-popover w-52" style={{ position: "static" }}><div className="tg-control-popover__head"><span>Speed</span><span>1.00×</span></div><div className="tg-control-popover__body"><Slider value={50} aria-label="Speed" readOnly /></div></div>,
  },
  {
    href: "#/menus/menus",
    label: "Field popover",
    area: "Menus",
    classes: ["field-popover"],
    preview: <div className="tg-popover tg-field-popover w-52" style={{ position: "static" }}><div className="tg-menu__title">Pronunciation</div><div className="tg-menu__item">Tangi</div></div>,
  },
  { href: "#/messages/toasts", label: "Toasts", area: "Messages", classes: ["toast", "toaster", "messages", "toast-gallery"], preview: <Toast kind="success">Saved</Toast> },
  {
    href: "#/messages/dialogs",
    label: "Dialogs",
    area: "Messages",
    classes: ["dialog", "confirm", "backdrop", "drop"],
    preview: (
      <div className="tg-dialog w-56" style={{ padding: 16, boxShadow: "none" }}>
        <div className="font-semibold">Delete this clip?</div>
        <div className="text-ink-dull mt-1 text-xs">You can't undo this.</div>
      </div>
    ),
  },
  { href: "#/messages/tooltip", label: "Tooltips", area: "Messages", classes: ["tip"], preview: <span className="tg-tip">Copy</span> },
  {
    href: "#/messages/walkthrough",
    label: "Walkthrough",
    area: "Messages",
    classes: ["tips", "first-run", "splash", "welcome", "sketch", "sketch-button", "sketch-card", "sketch-chip", "sketch-line", "sketch-page"],
    preview: (
      <div className="flex items-center gap-3">
        <TipDoodle name="friend" size={56} />
        <div className="text-sm font-semibold">Before you start</div>
      </div>
    ),
  },
  {
    href: "#/navigation/navigation",
    label: "App frame",
    area: "Navigation",
    classes: ["app-frame", "page-panel", "rail", "slide-pill"],
    preview: (
      <Rail
        value="speak"
        onChange={noop}
        items={[
          { id: "speak", label: "Speak", icon: Microphone },
          { id: "voices", label: "Voices", icon: UsersThree },
          { id: "home", label: "Home", icon: House },
        ]}
        style={{ flexDirection: "row", width: "auto" }}
      />
    ),
  },
  {
    href: "#/navigation/navigation",
    label: "Showcase navigation",
    area: "Navigation",
    classes: ["frame", "label", "nav-item"],
    preview: <div className="tg-frame w-52 rounded-xl p-3"><div className="tg-label">Docs</div><div className="tg-nav-item mt-1">Voice & words</div></div>,
  },
  {
    href: "#/navigation/navigation",
    label: "Landing page footer",
    area: "Navigation",
    classes: ["site-end"],
    preview: <SiteEnd className="w-60" art={footerTangerine} line="columns" links={[
      { id: "preview-github", name: "GitHub", line: "Apps and code.", disabled: true },
      { id: "preview-supporters", name: "Supporters", line: "Be part of it.", disabled: true },
      { id: "preview-newsletter", name: "Newsletter", line: "When it ships.", disabled: true },
    ]} />,
  },
  {
    href: "#/content/cards",
    label: "Cards",
    area: "Content",
    classes: ["card", "folder", "folder-hover", "project-folder", "story", "empty"],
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
    area: "Content",
    classes: ["settings", "avatar", "avatar-wrap", "avatar-play", "avatar-play-wrap", "flag-line", "script-line", "script-lines"],
    preview: (
      <div className="bg-app-box flex w-60 items-center gap-3 rounded-3xl p-3">
        <Avatar src={voiceCover("serena", 4)} kind="cover" size={40} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-semibold">Serena</div>
          <div className="text-ink-dull flex min-w-0 items-center gap-1.5 text-sm">
            <span className="shrink-0">Warm ·</span>
            <FlagLine>Female</FlagLine>
          </div>
        </div>
      </div>
    ),
  },
  {
    href: "#/content/tables",
    label: "Tables",
    area: "Content",
    classes: ["table", "table-wrap"],
    preview: (
      <Table
        className="w-60"
        label="Clips"
        rowKey={(r) => r.name}
        columns={[
          { key: "name", label: "Name", render: (r: { name: string; length: string }) => r.name },
          { key: "length", label: "Length", render: (r: { name: string; length: string }) => r.length },
        ]}
        rows={[{ name: "Welcome", length: "0:12" }]}
      />
    ),
  },
  {
    href: "#/content/chips",
    label: "Chips & pills",
    area: "Content",
    classes: ["chip", "pause-pill", "feeling-pill", "said-pill"],
    preview: (
      <div className="flex items-center gap-2">
        <Chip variant="accent">Recommended</Chip>
        <Chip>Tue</Chip>
        <PausePill seconds={1} still />
      </div>
    ),
  },
  {
    href: "#/progress/progress",
    label: "Progress",
    area: "Progress",
    classes: ["progress", "progress-stack", "leaf-progress", "wave-dots", "busy-ring", "dot"],
    preview: (
      <div className="w-56">
        <Progress value={0.6} label="Downloading" />
      </div>
    ),
  },
  {
    href: "#/navigation/splits",
    label: "Split panes",
    area: "Navigation",
    classes: ["split", "resizing"],
    preview: (
      <div className="bg-app-box flex h-20 w-56 overflow-hidden rounded-xl">
        <Split defaultSize={80} min={60} max={150} style={{ flex: 1 }}>
          <div className="h-full" />
          <div className="h-full" />
        </Split>
      </div>
    ),
  },
  {
    href: "#/tools/code",
    label: "Code block",
    area: "Code block",
    classes: ["code", "code-box", "tk-comment", "tk-function", "tk-keyword", "tk-number", "tk-property", "tk-punct", "tk-string"],
    preview: <CodeBlock className="w-56" code={`const tangi = "hello";`} />,
  },

  { href: "#/motion-sound/motion-sound", label: "Motion & sound", area: "Docs", classes: ["tangi", "bars-in"], preview: <Tangi height={64} followPointer={false} /> },
];

/** Deprecated pieces still shipped so old code keeps working. */
export const LEFTOVER = ["waveform", "panel", "row", "list", "bubble", "spinner"];
/** Kept in the package, but intentionally not shown in the showcase. */
const OMITTED = ["toolbar", "statusbar", "tree", "peel-card", "peel-dark", "peel-light"];
/** CSS helpers and internal variants are not standalone components. Keep them out of the missing-component audit,
 *  but don't claim they have an example: Where used can still say when related styles aren't shown. */
const HELPERS = ["accent-ink", "card-hover", "display", "field-box", "hand", "labelled-row", "menu-pair", "note", "on-page", "slide-mark"];

/** Every tg-* class the stylesheets draw. */
export const CSS_CLASSES = styleClasses(componentsCss + "\n" + piecesCss);
const SHOWN_CLASSES = USED_IN.flatMap((page) => page.classes);

/** Unmapped component classes, excluding explicitly documented helpers and intentionally unshown pieces. */
export const UNSHOWN = unshownComponents(CSS_CLASSES, SHOWN_CLASSES, [...LEFTOVER, ...OMITTED, ...HELPERS]);

/** Tell the truth when a token also touches a package style without a showcase example. */
export const hasUnshownUsage = (classes: string[]) => hasUnshownStyles(classes, CSS_CLASSES, SHOWN_CLASSES);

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
          Where {name} is used <Chip>{pages.length}</Chip>
        </span>
      } width={960}>
      <p className="text-ink-dull mb-4 text-sm">Examples in the showcase, not a scan of every app.{hasUnshownUsage(classes) && " Some related package styles aren't shown here."}</p>
      <div className="grid max-h-[60vh] gap-3 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((p) => (
          <a key={`${p.href}:${p.label}`} href={p.href} onClick={onClose} className="ds-tile no-underline">
            <div className="ds-tile__stage ds-tile__stage--small" aria-hidden="true" inert>
              {p.preview}
            </div>
            <div className="ds-tile__name">
              <span className="text-ink font-semibold">{p.label}</span>
              {p.area !== p.label && <span className="text-ink-faint text-md">{p.area}</span>}
              <span className="text-ink-faint ml-auto">→</span>
            </div>
          </a>
        ))}
      </div>
    </Dialog>
  );
}

