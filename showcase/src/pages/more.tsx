import { useEffect, useState } from "react";
import {
  Button,
  CodeBlock,
  ContextMenu,
  ControlPopover,
  FieldPopover,
  MenuRow,
  Slider,
  Copy,
  DropOverlay,
  useFileDrop,
  Dot,
  Folder,
  GrowTextarea,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  PencilSimple,
  Play,
  Picker,
  Popover,
  Segmented,
  SettingsGroup,
  SettingsRow,
  BusyRing,
  WaveDots,
  Split,
  Switch,
  Table,
  EmptyState,
  BlankFlagArt,
  Trash,
} from "@tangi/design/react";
import { Icon, MoreHorizontalIcon, SidebarLeftIcon, LayoutBottomIcon, Download04Icon } from "@tangi/design/icons";
import { FRIENDS } from "@tangi/design/react";
import { Example, Page } from "../ui";

const More = (p: { size?: number }) => <Icon icon={MoreHorizontalIcon} {...p} />;

// ---------- Menus & popovers ----------

export function Menus() {
  const [speed, setSpeed] = useState(1);
  const [pronunciation, setPronunciation] = useState("Tangi");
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
      <Example
        title="Popover"
        use="Pictures to pick from, like a voice's picture."
        note="Under something centred on its own (a big picture), the popover is centred too."
      >
        <div className="flex flex-wrap items-center gap-8">
          <Popover align="center" label="Picture" width={240} trigger={<button type="button" aria-label="Change picture" className="cursor-pointer rounded-full border-0 bg-transparent p-0"><img src={FRIENDS[4].url} alt="" width={64} height={64} /></button>}>
            <div className="grid grid-cols-4 gap-2">
              {FRIENDS.slice(0, 8).map((f) => (
                <img key={f.id} src={f.url} alt={f.name} width={40} height={40} />
              ))}
            </div>
          </Popover>
        </div>
      </Example>
      <Example title="A setting or field opens a popover" use="A small control opens from a pill; a field can open a wider list.">
        <div className="flex flex-wrap items-start gap-4">
          <ControlPopover label="Speed" value={`${speed.toFixed(2)}×`} trigger={<Button>Speed {speed.toFixed(2)}×</Button>}>
            <Slider min={0.5} max={1.5} step={0.05} value={speed} onChange={(e) => setSpeed(+e.target.value)} aria-label="Speed" />
          </ControlPopover>
          <div className="w-64 max-w-full">
            <FieldPopover label="Pronunciation" value={pronunciation} title="Pronunciation">
              {(close) => ["Tangi", "Tangerine"].map((word) => <MenuRow key={word} selected={word === pronunciation} onClick={() => { setPronunciation(word); close(); }}>{word}</MenuRow>)}
            </FieldPopover>
          </div>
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
    <Example title="Drop zone over the window" use="Dropping a file, like a document or a photo. Files that don't fit get no cover. Try dragging a photo onto this page.">
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => setPeek(true)}>Show it</Button>
        {got && <span className="text-ink-dull text-sm">Dropped {got}</span>}
      </div>
      <DropOverlay show={dragging || peek} title="Drop a photo for your voice" what="PNG, JPG or HEIC" />
    </Example>
  );
}

/** A text box that grows as you type: lives with the text fields. */
export function GrowTextExample() {
  const [script, setScript] = useState("Hi! It's me.\nThe real me, not my clone… yet.");
  return (
    <Example title="Growing text box" note="It grows by itself as you type: from 2 lines up to 8, then it scrolls. Type a few lines." use="Something people write that can be short or long, like a voice's script.">
      <GrowTextarea value={script} onChange={(e) => setScript(e.target.value)} minRows={2} maxRows={8} aria-label="Script" />
    </Example>
  );
}

export function LoadingExamples() {
  const [progress, setProgress] = useState(0.15);
  useEffect(() => {
    const timer = setInterval(() => setProgress((p) => p >= 0.9 ? 0.15 : p + 0.05), 500);
    return () => clearInterval(timer);
  }, []);
  return (
      <div className="grid gap-4 md:grid-cols-2">
        <Example title="Circular progress" use="A filling ring for a short wait, with words. It never spins; without a measured value it fills at an estimated pace.">
          <div className="flex flex-wrap items-center gap-4">
            <Button busy progress={progress}>Saving…</Button>
            <span className="text-ink-dull inline-flex items-center gap-2 text-sm">
              <BusyRing size={14} progress={progress} /> Starting the voice engine…
            </span>
          </div>
        </Example>
        <Example title="Waiting dots" use="After a waiting word, like Check again while Tangi Voice checks for free space.">
          <Button disabled><span aria-label="Checking…">Checking<WaveDots /></span></Button>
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
      </div>
  );
}

// ---------- Tools ----------

const CODE = `// Try it: open https://dummyjson.com/users/1
wt.about("Replace the users API response");

wt.replaceResponse("*://dummyjson.com/users/:id", (ctx) => ({
  id: Number(ctx.groups.id),
  name: "Mocked User",
  role: "admin",
}));`;
/** Tables of things people own (recordings, flags): the row actions show on the row you point at; an empty table
 *  keeps its headers. */
export function TablesPage() {
  return (
    <Page title="Tables">
      <Example title="Table" use="Words left, numbers right, the last column on the right edge. 24 px at both edges, 32 px between columns. A row's buttons show after its name when you point at it.">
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
      <Example title="Empty table" note="Inside the table's frame, under its headers. One primary action.">
        <Table
          label="Flags"
          rows={[] as { code: string }[]}
          rowKey={(r) => r.code}
          columns={[
            { key: "name", label: "Country / territory" },
            { key: "size", label: "Size", align: "right", width: 100 },
            { key: "s16", label: "16 px", align: "center", width: 80 },
            { key: "s48", label: "48 px", align: "center", width: 80 },
          ]}
          empty={<EmptyState inline art={<BlankFlagArt />} title="No flag called “xyz”." action={<Button variant="primary">Ask us to add it</Button>} />}
        />
      </Example>
    </Page>
  );
}

export function CodePage() {
  return (
    <Page title="Code block">
      <Example title="Code to copy" use="Commands and text people paste somewhere else, like Get started. A copy button, no line numbers; a long one folds after 21 lines.">
        <CodeBlock code={"pnpm add github:saboursepideh/tangi-design-system\nnpx tangi-design update"} copy />
      </Example>
      <Example title="Code in a tool" use="Reading code inside a tool, like Tangi Tweak. Line numbers, so people can point at a line.">
        <CodeBlock code={CODE} lineNumbers />
      </Example>
    </Page>
  );
}

export function SplitsPage() {
  return (
    <Page title="Split panes">
      <Example title="Side by side" use="Drag the divider or use the arrow keys to resize the panes." pad={false}>
        <Split label="Resize side by side panes" defaultSize={200} min={100} max={300} style={{ height: 180 }}>
          <div className="text-ink-dull grid h-full place-items-center text-sm">First pane</div>
          <div className="text-ink-dull grid h-full place-items-center text-sm">Second pane</div>
        </Split>
      </Example>
      <Example title="One above the other" use="Use a vertical split for panes stacked top to bottom." pad={false}>
        <Split direction="column" label="Resize stacked panes" defaultSize={120} min={60} max={180} style={{ height: 240 }}>
          <div className="text-ink-dull grid h-full place-items-center text-sm">First pane</div>
          <div className="text-ink-dull grid h-full place-items-center text-sm">Second pane</div>
        </Split>
      </Example>
    </Page>
  );
}

