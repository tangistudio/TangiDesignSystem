import { useEffect, useState } from "react";
import {
  ArrowClockwise,
  Button,
  CodeBlock,
  ContextMenu,
  ControlPopover,
  Copy,
  DropOverlay,
  useFileDrop,
  Dot,
  FilterBar,
  Folder,
  Gear,
  GrowTextarea,
  Info,
  LevelTag,
  LogList,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  PencilSimple,
  Play,
  Picker,
  PickerTrigger,
  Plus,
  Popover,
  SearchField,
  Segmented,
  SettingsGroup,
  SettingsRow,
  Skeleton,
  Slider,
  Spinner,
  Split,
  StatusBar,
  StatusItem,
  Switch,
  Table,
  Tabs,
  Toolbar,
  ToolbarSeparator,
  ToolbarSpacer,
  ToolbarStatus,
  Trash,
  Tree,
  Warning,
  WarningCircle,
  X,
  Check,
  type Level,
  type TreeNode,
} from "@tangi/design/react";
import { Icon, MoreHorizontalIcon, FileScriptIcon, Settings01Icon, SidebarLeftIcon, LayoutBottomIcon, Download04Icon } from "@tangi/design/icons";
import { FRIENDS } from "@tangi/design/react";
import { Example, Page } from "../ui";

const More = (p: { size?: number }) => <Icon icon={MoreHorizontalIcon} {...p} />;
const Script = (p: { size?: number }) => <Icon icon={FileScriptIcon} {...p} />;
const Yaml = (p: { size?: number }) => <Icon icon={Settings01Icon} {...p} />;

// ---------- Menus & popovers ----------

export function Menus() {
  const [speed, setSpeed] = useState(1);
  return (
    <Page title="Menus & popovers">
      <Example
        title="Menu"
        use="Actions on one thing, from a button or a right-click. Right-click the card."
        note="40 px rows with 16 px text and an ink wash on hover. Delete rows are red. A row can open a second menu."
      >
        <div className="flex flex-wrap items-center gap-8">
          <Menu label="Voice actions" trigger={<Button size="icon" aria-label="More" title="More"><More /></Button>}>
            <MenuItem icon={PencilSimple} onSelect={() => {}} keys="↵">
              Rename
            </MenuItem>
            <MenuItem icon={Copy} onSelect={() => {}} keys="⌘D">
              Duplicate
            </MenuItem>
            <MenuSub icon={Folder} label="Move to">
              <MenuLabel>Projects</MenuLabel>
              <MenuItem onSelect={() => {}}>Podcast intro</MenuItem>
              <MenuItem onSelect={() => {}}>Bedtime stories</MenuItem>
            </MenuSub>
            <MenuItem icon={Download04} disabled>
              Export (soon)
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={Trash} danger onSelect={() => {}}>
              Delete
            </MenuItem>
          </Menu>
          <ContextMenu
            label="Clip actions"
            nativeOnSelection
            menu={
              <>
                <MenuItem icon={Copy} onSelect={() => {}}>
                  Copy words
                </MenuItem>
                <MenuItem icon={PencilSimple} onSelect={() => {}}>
                  Use again
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon={Trash} danger onSelect={() => {}}>
                  Delete
                </MenuItem>
              </>
            }
          >
            <div tabIndex={0} className="bg-app-box flex w-72 cursor-default items-center gap-3 rounded-3xl p-4">
              <Button size="icon" aria-label="Play">
                <Play />
              </Button>
              <div className="min-w-0">
                <div className="text-sm font-medium">Welcome message</div>
                <div className="text-ink-dull text-xs">Serena · 0:12</div>
              </div>
            </div>
          </ContextMenu>
        </div>
      </Example>
      <Example title="Second menu: now or beside" use="Trial: open Move to in each. Now, the second menu overlaps its menu by about 10 px; beside, it sits 4 px from it. One of them stays.">
        <div className="flex flex-wrap items-center gap-10">
          {([false, true] as const).map((beside) => (
            <div key={String(beside)} className="flex flex-col items-start gap-2">
              <Menu label={beside ? "Beside" : "Now"} trigger={<Button size="icon" aria-label="More" title="More"><More /></Button>}>
                <MenuItem icon={PencilSimple} onSelect={() => {}}>
                  Rename
                </MenuItem>
                <MenuSub icon={Folder} label="Move to" beside={beside}>
                  <MenuItem onSelect={() => {}}>Podcast intro</MenuItem>
                  <MenuItem onSelect={() => {}}>Bedtime stories</MenuItem>
                </MenuSub>
                <MenuItem icon={Trash} danger onSelect={() => {}}>
                  Delete
                </MenuItem>
              </Menu>
              <span className="text-ink-dull text-xs">{beside ? "Beside, 4 px" : "Now, overlaps"}</span>
            </div>
          ))}
        </div>
      </Example>
      <Example
        title="Popover"
        use="One control like Speed, or pictures to pick from."
        note="One control: its name and value on top, the control under them, one action at the bottom. Its pill has no caret: it opens a control, not a list. Under something centred on its own (a big picture), the popover is centred too."
      >
        <div className="flex flex-wrap items-center gap-8">
          <ControlPopover
            label="Speed"
            value={`${speed.toFixed(2)}×`}
            trigger={({ open }) => <PickerTrigger variant="secondary" size="sm" prefix="Speed" caret={false} open={open} value={`${speed.toFixed(2)}×`} />}
            footer={{ note: "The clip keeps its speed until you make it again.", label: "Make it again", icon: <ArrowClockwise />, onClick: () => {} }}
          >
            <Slider value={speed * 100} min={50} max={200} step={5} onChange={(e) => setSpeed(+e.target.value / 100)} aria-label="Speed" style={{ width: "100%" }} />
          </ControlPopover>
          <Popover align="center" label="Picture" width={240} trigger={<button type="button" aria-label="Change picture" className="cursor-pointer rounded-full border-0 bg-transparent p-0"><img src={FRIENDS[4].url} alt="" width={64} height={64} /></button>}>
            <div className="grid grid-cols-4 gap-2">
              {FRIENDS.slice(0, 8).map((f) => (
                <img key={f.id} src={f.url} alt={f.name} width={40} height={40} />
              ))}
            </div>
          </Popover>
        </div>
      </Example>
    </Page>
  );
}
const Download04 = (p: { size?: number }) => <Icon icon={Download04Icon} {...p} />;

// ---------- Settings, tabs, radios, growing text ----------

/** Settings rows: a titled group, each row a label and hint on the left, the control on the right. Lives with the lists. */
export function SettingsRowsExample() {
  const [mode, setMode] = useState<"system" | "light" | "dark">("system");
  const [sounds, setSounds] = useState(true);
  const [clean, setClean] = useState(true);
  return (
    <Example title="Settings rows" use="A settings screen: groups with a title, each row a label and one line of hint, the control on the right.">
        <SettingsGroup title="Look">
          <SettingsRow label="Mode" hint="Follows your Mac, light right now.">
            <Segmented
              label="Mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
            />
          </SettingsRow>
          <SettingsRow label="Sound" hint="A chime when a clip is ready.">
            <Switch checked={sounds} onChange={(e) => setSounds(e.target.checked)} aria-label="Sound" />
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup title="Microphone">
          <SettingsRow label="Clean up noise and echo" hint="Turns down fans, hiss and room echo.">
            <Switch checked={clean} onChange={(e) => setClean(e.target.checked)} aria-label="Clean up noise and echo" />
          </SettingsRow>
        </SettingsGroup>
    </Example>
  );
}

/** The window as a drop zone: drag a picture onto this page, or show it for a moment. */
export function DropZoneExample() {
  const [got, setGot] = useState<string>();
  const [peek, setPeek] = useState(false);
  const dragging = useFileDrop({ fits: (t) => t.startsWith("image/"), onFile: (f) => setGot(f.name) });
  useEffect(() => {
    if (!peek) return;
    const t = setTimeout(() => setPeek(false), 1800);
    return () => clearTimeout(t);
  }, [peek]);
  return (
    <Example title="Drop zone over the window" use="Dropping a file anywhere: a document on Projects, a photo for a voice's picture. Drag a picture onto this page.">
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => setPeek(true)}>Show it</Button>
        <span className="text-ink-dull text-sm">{got ? `Dropped ${got}` : "Files that don't fit get the not-allowed cursor and no cover."}</span>
      </div>
      <DropOverlay show={dragging || peek} title="Drop a photo for your voice" what="PNG, JPG or HEIC" />
    </Example>
  );
}

/** A text box that grows as you type: lives with the text fields. */
export function GrowTextExample() {
  const [script, setScript] = useState("Hi! It's me.\nThe real me, not my clone… yet.");
  return (
    <Example title="Growing text box" use="From 2 lines up to 8, then it scrolls.">
      <GrowTextarea value={script} onChange={(e) => setScript(e.target.value)} minRows={2} maxRows={8} aria-label="Script" />
    </Example>
  );
}

export function Loading() {
  return (
    <Page title="Loading">
      <div className="grid gap-4 md:grid-cols-2">
        <Example title="Spinner" use="Short waits, with words.">
          <div className="flex flex-wrap items-center gap-4">
            <Button disabled>
              <Spinner size={16} /> Saving…
            </Button>
            <span className="text-ink-dull inline-flex items-center gap-2 text-sm">
              <Spinner size={14} /> Starting the voice engine…
            </span>
          </div>
        </Example>
        <Example title="Busy dot" use="A live status that's working right now. A plain dot is enough for on or off.">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <span className="inline-flex items-center gap-2">
              <Dot tone="green" /> Ready
            </span>
            <span className="inline-flex items-center gap-2">
              <Dot busy /> Waking up
            </span>
            <span className="inline-flex items-center gap-2">
              <Dot tone="green" busy /> Speaking
            </span>
          </div>
        </Example>
        <Example title="Skeleton" use="Content that is about to appear." note="Match the real layout's sizes.">
          <div className="flex flex-col gap-4">
            {[0, 1].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton width={40} height={40} round />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton width="55%" />
                  <Skeleton width="80%" height={12} />
                </div>
              </div>
            ))}
          </div>
        </Example>
      </div>
    </Page>
  );
}

// ---------- Tools ----------

const FILES: TreeNode[] = [
  {
    id: "root",
    label: "Tangi Tweak",
    children: [
      { id: "settings", label: "settings.yaml", icon: Yaml, faint: true },
      { id: "replace", label: "Replace a fetch/XHR response.ts", icon: Script },
      { id: "cors", label: "CORS unlock.ts", icon: Script },
      { id: "dom", label: "DOM title changes.ts", icon: Script },
      { id: "lib", label: "library", children: [{ id: "helpers", label: "helpers.ts", icon: Script }] },
    ],
  },
];
const CODE = `// Try it: open https://dummyjson.com/users/1
wt.about("Replace the users API response");

wt.replaceResponse("*://dummyjson.com/users/:id", (ctx) => ({
  id: Number(ctx.groups.id),
  name: "Mocked User",
  role: "admin",
}));`;
const LOG: { id: string; time: string; level: Level; text: string; source?: string }[] = [
  { id: "1", time: "1:52:50", level: "info", source: "debugger", text: 'Strategy active for "Replace a fetch/XHR response"' },
  { id: "2", time: "1:52:51", level: "debug", source: "network", text: "GET https://dummyjson.com/users/1 matched" },
  { id: "3", time: "1:52:51", level: "warn", source: "network", text: "Response body is larger than 1 MB; showing the first part" },
  { id: "4", time: "1:52:53", level: "error", source: "compile", text: "CORS unlock.ts: Unexpected token at line 4" },
];
const REQUESTS = [
  { id: "a", method: "GET", status: 200, url: "https://dummyjson.com/users/1", type: "fetch", time: "42 ms" },
  { id: "b", method: "POST", status: 201, url: "https://api.example.com/v1/clips", type: "xhr", time: "120 ms" },
  { id: "c", method: "GET", status: 404, url: "https://cdn.example.com/missing.png", type: "img", time: "18 ms" },
];

export function ToolbarsPage() {
  const [on, setOn] = useState(true);
  return (
    <Page title="Toolbar & status bar">
      <Example
        pad={false}
      >
        <div className="tg-dense">
          <Toolbar label="Editor">
            <label className="text-ink-dull flex items-center gap-2 text-xs">
              <Switch checked={on} onChange={(e) => setOn(e.target.checked)} /> Enabled
            </label>
            <ToolbarSpacer />
            <ToolbarStatus>
              saved <Check size={14} />
            </ToolbarStatus>
            <Button size="sm" variant="primary">
              Save
            </Button>
            <ToolbarSeparator />
            <Button size="icon" variant="ghost" aria-label="Side list" title="Side list">
              <Icon icon={SidebarLeftIcon} />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Bottom panel" title="Bottom panel">
              <Icon icon={LayoutBottomIcon} />
            </Button>
          </Toolbar>
          <div className="text-ink-faint grid h-24 place-items-center text-sm">…</div>
          <StatusBar>
            <StatusItem icon={WarningCircle} tone="error" onClick={() => {}} title="Problems">
              1
            </StatusItem>
            <StatusItem icon={Warning} tone="warning" onClick={() => {}} title="Warnings">
              2
            </StatusItem>
            <StatusItem icon={Info}>4 scripts on</StatusItem>
            <span className="flex-1" />
            <StatusItem>TypeScript</StatusItem>
          </StatusBar>
        </div>
      </Example>
    </Page>
  );
}

export function TreePage() {
  const [sel, setSel] = useState("replace");
  return (
    <Page title="Tree">
      <Example>
        <div className="bg-sidebar max-w-sm rounded-2xl">
          <Tree label="Files" nodes={FILES} selected={sel} onSelect={setSel} onClose={() => {}} />
        </div>
      </Example>
    </Page>
  );
}

export function TablesPage() {
  const [q, setQ] = useState("users");
  const [lvl, setLvl] = useState("all");
  const [sel, setSel] = useState("a");
  const shown = LOG.filter((e) => lvl === "all" || e.level === lvl);
  return (
    <Page title="Tables, logs & filters">
      <Example
        title="Log with a filter bar"
        pad={false}
      >
        <div className="border-app-line border-b p-3">
          <FilterBar>
            <SearchField placeholder="Find…" value={q} onChange={(e) => setQ(e.target.value)} />
            <Picker
              label="Level"
              variant="outline"
              value={lvl}
              onChange={setLvl}
              options={[
                { value: "all", label: "All levels" },
                { value: "info", label: "Info" },
                { value: "warn", label: "Warn" },
                { value: "error", label: "Error" },
              ]}
            />
            <span className="flex-1" />
            <Button size="sm" variant="ghost" onClick={() => setQ("")}>
              Clear
            </Button>
          </FilterBar>
        </div>
        <LogList entries={shown} query={q} />
      </Example>
      <div className="mt-4">
        <Example title="Table">
          <Table
            label="Requests"
            rows={REQUESTS}
            rowKey={(r) => r.id}
            selected={sel}
            onRowClick={(r) => setSel(r.id)}
            columns={[
              { key: "method", label: "Method", width: 80 },
              { key: "status", label: "Status", width: 80, render: (r) => <span className={r.status >= 400 ? "text-red-ink" : ""}>{r.status}</span> },
              { key: "url", label: "URL", mono: true },
              { key: "type", label: "Type", width: 80 },
              { key: "time", label: "Time", width: 80, align: "right" },
            ]}
          />
        </Example>
      </div>
      <Example title="Row actions on hover" use="Every row has the same few actions: they show on the row you point at, so the table stays calm.">
        <Table
          label="Recordings"
          rows={[
            { id: "a", name: "Welcome message", voice: "Serena", length: "0:12" },
            { id: "b", name: "Podcast intro", voice: "Ryan", length: "1:04" },
            { id: "c", name: "Bedtime story", voice: "Tangi", length: "3:40" },
          ]}
          rowKey={(r) => r.id}
          columns={[
            { key: "name", label: "Name" },
            { key: "voice", label: "Voice", width: 120 },
            { key: "length", label: "Length", width: 90, align: "right" },
          ]}
          rowActions={(r) => (
            <>
              <Button size="icon-sm" variant="ghost" aria-label={`Copy ${r.name}`} title="Copy">
                <Copy />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label={`Rename ${r.name}`} title="Rename">
                <PencilSimple />
              </Button>
              <Button size="icon-sm" variant="ghost" aria-label={`Delete ${r.name}`} title="Delete">
                <Trash />
              </Button>
            </>
          )}
        />
      </Example>
      <Example title="Level tags" use="How serious a log line is.">
        <div className="flex flex-wrap gap-2">
          {(["debug", "info", "warn", "error"] as Level[]).map((l) => (
            <LevelTag key={l} level={l} />
          ))}
        </div>
      </Example>
    </Page>
  );
}

export function CodePage() {
  return (
    <Page title="Code">
      <Example>
        <CodeBlock code={CODE} lineNumbers />
      </Example>
    </Page>
  );
}

export function SplitsPage() {
  return (
    <Page title="Split panes">
      <Example pad={false}>
        <Workbench height={360} />
      </Example>
    </Page>
  );
}

/** Everything together, the way a tool like Tangi Tweak would use it. */
export function Workbench({ height = 560 }: { height?: number }) {
  const [sel, setSel] = useState("replace");
  const [tab, setTab] = useState<"log" | "network">("log");
  const [q, setQ] = useState("");
  const [on, setOn] = useState(true);
  return (
    <div className="tg-dense bg-app-box flex flex-col overflow-hidden rounded-2xl" style={{ height }}>
      <Split defaultSize={250} min={180} max={420} style={{ flex: 1 }}>
        <div className="bg-sidebar h-full">
          <Toolbar label="Explorer">
            <span className="tg-label">Explorer</span>
            <ToolbarSpacer />
            <Button size="icon" variant="ghost" aria-label="New script" title="New script">
              <Plus />
            </Button>
            <Button size="icon" variant="ghost" aria-label="Settings" title="Settings">
              <Gear />
            </Button>
          </Toolbar>
          <Tree label="Files" nodes={FILES} selected={sel} onSelect={setSel} onClose={() => {}} />
        </div>
        <Split direction="column" defaultSize={Math.round(height * 0.5)} min={120} max={height - 120}>
          <div className="flex h-full flex-col">
            <Toolbar label="Editor">
              <label className="text-ink-dull flex items-center gap-2 text-xs">
                <Switch checked={on} onChange={(e) => setOn(e.target.checked)} /> Enabled
              </label>
              <ToolbarSpacer />
              <ToolbarStatus>
                saved <Check size={14} />
              </ToolbarStatus>
              <Button size="sm" variant="primary">
                Save
              </Button>
            </Toolbar>
            <CodeBlock code={CODE} lineNumbers className="flex-1 rounded-none" />
          </div>
          <div className="flex h-full flex-col">
            <div className="px-3">
              <Tabs
                label="Panel"
                value={tab}
                onChange={setTab}
                tabs={[
                  { value: "log", label: "Log", count: LOG.length },
                  { value: "network", label: "Network" },
                ]}
                actions={
                  <FilterBar>
                    <SearchField placeholder="Find…" value={q} onChange={(e) => setQ(e.target.value)} />
                    <Button size="xs" variant="ghost" aria-label="Clear" title="Clear" onClick={() => setQ("")}>
                      <X />
                    </Button>
                  </FilterBar>
                }
              />
            </div>
            <div className="min-h-0 flex-1 overflow-auto">
              {tab === "log" ? (
                <LogList entries={LOG} query={q} />
              ) : (
                <Table
                  label="Requests"
                  rows={REQUESTS.filter((r) => r.url.includes(q))}
                  rowKey={(r) => r.id}
                  columns={[
                    { key: "method", label: "Method", width: 70 },
                    { key: "status", label: "Status", width: 70 },
                    { key: "url", label: "URL", mono: true },
                    { key: "time", label: "Time", width: 70, align: "right" },
                  ]}
                />
              )}
            </div>
          </div>
        </Split>
      </Split>
      <StatusBar>
        <StatusItem icon={WarningCircle} tone="error">
          1
        </StatusItem>
        <StatusItem icon={Warning} tone="warning">
          1
        </StatusItem>
        <span className="flex-1" />
        <StatusItem>TypeScript</StatusItem>
      </StatusBar>
    </div>
  );
}

export function WorkbenchPage() {
  return (
    <Page title="Workbench">
      <Example title="Workbench" use="All the tool pieces together, the way Tangi Tweak uses them." pad={false}>
        <Workbench />
      </Example>
    </Page>
  );
}

export function DensityPage() {
  return (
    <Page title="Dense">
      <div className="grid gap-4 md:grid-cols-2">
        {[false, true].map((dense) => (
          <Example key={String(dense)} title={dense ? "Dense (tools)" : "Regular (apps)"}>
            <div className={dense ? "tg-dense flex flex-col gap-3" : "flex flex-col gap-3"}>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary">Save</Button>
                <Button>Cancel</Button>
                <Button size="icon" aria-label="Settings" title="Settings">
                  <Gear />
                </Button>
              </div>
              <SearchField placeholder="Find…" />
            </div>
          </Example>
        ))}
      </div>
    </Page>
  );
}
