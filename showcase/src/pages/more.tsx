import { useState } from "react";
import {
  Button,
  CodeBlock,
  ContextMenu,
  Copy,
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
  Picker,
  Plus,
  Popover,
  RadioGroup,
  SearchField,
  Segmented,
  SettingsGroup,
  SettingsRow,
  Skeleton,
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
  const [said, setSaid] = useState("Nothing yet");
  return (
    <Page title="Menus & popovers" intro="Menus, right-click menus and popovers. Arrow keys move and Esc closes.">
      <Example
        title="Menu" use="Actions on one thing, opened from a button." avoid="Picking one of many. Use a picker."
        note="40 px rows with 16 px text and an ink wash on hover. Delete rows are red. A row can open a second menu."
        code={`<Menu label="Voice actions" trigger={<Button size="icon" aria-label="More"><More /></Button>}>\n  <MenuItem icon={PencilSimple} onSelect={rename}>Rename</MenuItem>\n  <MenuSub icon={Copy} label="Use this voice in">…</MenuSub>\n  <MenuSeparator />\n  <MenuItem icon={Trash} danger onSelect={remove}>Delete</MenuItem>\n</Menu>`}
      >
        <div className="flex items-center gap-4">
          <Menu label="Voice actions" trigger={<Button size="icon" aria-label="More" title="More"><More /></Button>}>
            <MenuItem icon={PencilSimple} onSelect={() => setSaid("Rename")} keys="↵">
              Rename
            </MenuItem>
            <MenuItem icon={Copy} onSelect={() => setSaid("Duplicate")} keys="⌘D">
              Duplicate
            </MenuItem>
            <MenuSub icon={Folder} label="Move to">
              <MenuLabel>Projects</MenuLabel>
              <MenuItem onSelect={() => setSaid("Podcast intro")}>Podcast intro</MenuItem>
              <MenuItem onSelect={() => setSaid("Bedtime stories")}>Bedtime stories</MenuItem>
            </MenuSub>
            <MenuItem icon={Download04} disabled>
              Export (soon)
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={Trash} danger onSelect={() => setSaid("Delete")}>
              Delete
            </MenuItem>
          </Menu>
          <span className="text-ink-dull text-sm">Picked: {said}</span>
        </div>
      </Example>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Example title="Right-click menu" use="The same actions on right click." avoid="The only way to reach an action." code={`<ContextMenu label="Clip" nativeOnSelection menu={<>…MenuItems…</>}>\n  <div>…</div>\n</ContextMenu>`}>
          <ContextMenu
            label="Clip actions"
            nativeOnSelection
            menu={
              <>
                <MenuItem icon={Copy} onSelect={() => setSaid("Copy words")}>
                  Copy words
                </MenuItem>
                <MenuItem icon={PencilSimple} onSelect={() => setSaid("Use again")}>
                  Use again
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon={Trash} danger onSelect={() => setSaid("Delete clip")}>
                  Delete
                </MenuItem>
              </>
            }
          >
            <div tabIndex={0} className="border-app-divider text-ink-dull grid h-28 place-content-center rounded-2xl border border-dashed text-center text-sm select-text">
              <span>Right-click here.</span>
              <span>Select some words first to get the text menu.</span>
            </div>
          </ContextMenu>
        </Example>
        <Example title="Popover" use="A few settings or details." avoid="Actions or a list to pick from." code={`<Popover label="Speed" trigger={<Button>Speed</Button>}>…</Popover>`}>
          <Popover label="Speed" width={260} trigger={<Button>Speed</Button>}>
            {(close) => (
              <div className="flex flex-col gap-3">
                <div className="font-semibold">Speed</div>
                <p className="text-ink-dull m-0 text-sm">How fast the voice reads.</p>
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={close}>
                    Cancel
                  </Button>
                  <Button size="sm" variant="primary" onClick={close}>
                    Done
                  </Button>
                </div>
              </div>
            )}
          </Popover>
        </Example>
        <Example title="Centred under a picture" use="A menu from something centred on its own (a big picture)." avoid="Pills and buttons in a row: they line up at the start." code={`<Popover align="center" label="Picture" trigger={<button>…picture…</button>}>…</Popover>`}>
          <div className="flex justify-center">
            <Popover align="center" label="Picture" width={240} trigger={<button type="button" aria-label="Change picture" className="cursor-pointer rounded-full border-0 bg-transparent p-0"><img src={FRIENDS[4].url} alt="" width={64} height={64} /></button>}>
              <div className="grid grid-cols-4 gap-2">
                {FRIENDS.slice(0, 8).map((f) => (
                  <img key={f.id} src={f.url} alt={f.name} width={40} height={40} />
                ))}
              </div>
            </Popover>
          </div>
        </Example>
      </div>
    </Page>
  );
}
const Download04 = (p: { size?: number }) => <Icon icon={Download04Icon} {...p} />;

// ---------- Settings, tabs, radios, growing text ----------

export function SettingsPage() {
  const [mode, setMode] = useState<"system" | "light" | "dark">("system");
  const [sounds, setSounds] = useState(true);
  return (
    <Page title="Settings" intro="Titled groups of rows: a label and one line of hint on the left, the control on the right.">
      <Example code={`<SettingsGroup title="Look">\n  <SettingsRow label="Ready sound" hint="A little chime when a clip is ready.">\n    <Switch … />\n  </SettingsRow>\n</SettingsGroup>`}>
        <SettingsGroup title="Look" description="How Tangi looks on this Mac.">
          <SettingsRow label="Mode" hint="Follow your Mac or pick one.">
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
          <SettingsRow label="Ready sound" hint="A little chime when a clip is ready.">
            <Switch checked={sounds} onChange={(e) => setSounds(e.target.checked)} aria-label="Ready sound" />
          </SettingsRow>
          <SettingsRow label="Microphone" hint="Used for new voices.">
            <Picker label="Microphone" value="default" onChange={() => {}} options={[{ value: "default", label: "System default" }]} />
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup title="Your files">
          <SettingsRow label="Delete all my data" hint="Your voices, clips and projects, from this Mac.">
            <Button variant="danger">
              <Trash /> Delete…
            </Button>
          </SettingsRow>
        </SettingsGroup>
      </Example>
    </Page>
  );
}

export function TabsPage() {
  const [tab, setTab] = useState<"log" | "network" | "problems">("log");
  const [tab2, setTab2] = useState<"all" | "mine">("all");
  const [quality, setQuality] = useState<"faster" | "best" | "studio">("best");
  const [script, setScript] = useState("Hi! It's me.\nThe real me, not my clone… yet.");
  return (
    <Page title="Tabs, radios & text" intro="Tabs switch views, radios show a few choices, text boxes grow as you type.">
      <div className="grid gap-4 md:grid-cols-2">
        <Example title="Tabs: line" use="Switching views in a panel or tool." avoid="Choices that change a setting." note="For panels and tools." code={`<Tabs label="Panel" value={tab} onChange={setTab} tabs={[{ value: "log", label: "Log", count: 3 }, …]}>…</Tabs>`}>
          <Tabs
            label="Panel"
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "log", label: "Log", count: 3 },
              { value: "network", label: "Network" },
              { value: "problems", label: "Problems" },
            ]}
            actions={<Button size="xs" variant="ghost">Clear</Button>}
          >
            <p className="text-ink-dull m-0 text-sm">The {tab} panel.</p>
          </Tabs>
        </Example>
        <Example title="Tabs: pill" use="Switching sections of a page." avoid="More than five sections." note="For a page section." code={`<Tabs variant="pill" …/>`}>
          <Tabs
            label="Voices"
            variant="pill"
            value={tab2}
            onChange={setTab2}
            tabs={[
              { value: "all", label: "All voices" },
              { value: "mine", label: "Mine", count: 4 },
            ]}
          >
            <p className="text-ink-dull m-0 text-sm">{tab2 === "all" ? "Every voice." : "Only yours."}</p>
          </Tabs>
        </Example>
        <Example title="Radio group" use="Two to five choices that need a hint." avoid="Long lists. Use a picker." note="2 to 5 choices, all visible, each with one line of hint. Arrow keys move." code={`<RadioGroup label="Quality" value={q} onChange={setQ} options={[{ value: "best", label: "Best", hint: "…" }]} />`}>
          <RadioGroup
            label="Quality"
            value={quality}
            onChange={setQuality}
            options={[
              { value: "faster", label: "Faster", hint: "Quick to make, good for drafts." },
              { value: "best", label: "Best", hint: "Clear and natural." },
              { value: "studio", label: "Studio", hint: "Slowest, the most like you.", disabled: false },
            ]}
          />
        </Example>
        <Example title="Growing text box" note="From 2 lines up to 8, then it scrolls." code={`<GrowTextarea value={v} onChange={…} minRows={2} maxRows={8} />`}>
          <GrowTextarea value={script} onChange={(e) => setScript(e.target.value)} minRows={2} maxRows={8} aria-label="Script" />
        </Example>
      </div>
    </Page>
  );
}

export function Loading() {
  return (
    <Page title="Loading" intro="A spinner for short waits, with words. Skeletons where content is about to appear.">
      <div className="grid gap-4 md:grid-cols-2">
        <Example title="Spinner" use="Short waits, with words." avoid="Content that is about to appear. Use a skeleton." code={`<Button disabled><Spinner /> Saving…</Button>`}>
          <div className="flex flex-wrap items-center gap-4">
            <Button disabled>
              <Spinner size={16} /> Saving…
            </Button>
            <span className="text-ink-dull inline-flex items-center gap-2 text-sm">
              <Spinner size={14} /> Starting the voice engine…
            </span>
          </div>
        </Example>
        <Example title="Skeleton" use="Content that is about to appear." avoid="Waits with no layout yet." note="Match the real layout's sizes." code={`<Skeleton width={40} height={40} round />  <Skeleton width="60%" />`}>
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
    <Page title="Toolbar & status bar" intro="The top and bottom strips of a tool window. Compact, quiet, one main action.">
      <Example
        code={`<Toolbar label="Editor">\n  <Switch … /> Enabled\n  <ToolbarSpacer />\n  <ToolbarStatus>saved <Check /></ToolbarStatus>\n  <Button size="sm" variant="primary">Save</Button>\n</Toolbar>\n<StatusBar>\n  <StatusItem icon={WarningCircle} tone="error">0</StatusItem>\n</StatusBar>`}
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
    <Page title="Tree" intro="A file list or outline. Folders open and close; one row is selected; open files get a ×.">
      <Example code={`<Tree label="Files" nodes={files} selected={id} onSelect={setId} onClose={closeFile} />`}>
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
    <Page title="Tables, logs & filters" intro="Compact rows for data. Level tags, search highlights and a filter bar on top.">
      <Example
        title="Log with a filter bar"
        code={`<FilterBar>\n  <SearchField placeholder="Find…" />\n  <Picker label="Level" … />\n  <Button size="sm" variant="ghost">Clear</Button>\n</FilterBar>\n<LogList entries={entries} query={q} />`}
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
        <Example title="Table" code={`<Table label="Requests" columns={cols} rows={rows} rowKey={(r) => r.id} selected={id} onRowClick={…} />`}>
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
      <div className="mt-4 flex flex-wrap gap-2">
        {(["debug", "info", "warn", "error"] as Level[]).map((l) => (
          <LevelTag key={l} level={l} />
        ))}
      </div>
    </Page>
  );
}

export function CodePage() {
  return (
    <Page title="Code" intro="Tangi's code colours, for snippets and code editors, in light and dark. Monaco: monacoTheme().">
      <Example code={`<CodeBlock code={source} lineNumbers />\nmonaco.editor.defineTheme("tangi", monacoTheme())`}>
        <CodeBlock code={CODE} lineNumbers />
      </Example>
    </Page>
  );
}

export function SplitsPage() {
  return (
    <Page title="Split panes" intro="Drag the line (or focus it and use the arrow keys) to resize. Nest them for three panes.">
      <Example code={`<Split defaultSize={240} min={160} max={420}>\n  <Tree … />\n  <Split direction="column" defaultSize={200}>…</Split>\n</Split>`} pad={false}>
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
    <Page title="Workbench" intro="All the tool pieces together, dense, the way Tangi Tweak would use them.">
      <Workbench />
    </Page>
  );
}

export function DensityPage() {
  return (
    <Page title="Dense" intro='Tool screens are tighter. Put class="tg-dense" on a container; app screens stay roomy.'>
      <div className="grid gap-4 md:grid-cols-2">
        {[false, true].map((dense) => (
          <Example key={String(dense)} title={dense ? "Dense (tools)" : "Regular (apps)"} code={dense ? `<div className="tg-dense">…</div>` : `…`}>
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
