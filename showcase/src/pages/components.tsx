import { useState, type ReactNode } from "react";
import {
  EyeSlash,
  CopyField,
  Notice,
  Slider,
  WaveDots,
  ButtonGroup,
  Board,
  BoardCard,
  BoardColumn,
  Button,
  Card,
  Checkbox,
  OptionCheck,
  Chip,
  ConfirmButton,
  Count,
  DayPicker,
  Dialog,
  Dot,
  EmptyState,
  ClipJarArt,
  BlankFlagArt,
  TwoTangerinesMicArt,
  FolderScriptArt,
  Field,
  Input,
  Keys,
  List,
  ListRow,
  PageHeader,
  Panel,
  Progress,
  SearchField,
  Segmented,
  Select,
  SpeechBubble,
  Switch,
  TangiPair,
  Textarea,
  Table,
  Tile,
  Waveform,
  Option,
  Picked,
  ConfirmDialog,
  Sun,
  Moon,
  Picker,
  ScriptLine,
  ScriptLines,
  Tooltip,
  Voice,
  SaveAudio,
  ArrowLeft,
  ArrowRight,
  Check,
  Laptop,
  Microphone,
  Plus,
  Sparkle,
  Stop,
  Trash,
  UploadSimple,
  Copy,
  DownloadSimple,
  PencilSimple,
  Play,
  WarningCircle,
  FitInput,
} from "@tangi/design/react";
import { Icon, CalendarCheckIn01Icon, DashboardSquare01Icon, LeftToRightListBulletIcon, KanbanIcon } from "@tangi/design/icons";
import { FeelingPill } from "@tangi/design/react";
import { Example, Page, Section, Tokens } from "../ui";
import { AvatarKinds } from "./mascot";

const Cal = () => <Icon icon={CalendarCheckIn01Icon} size={12} />;

type Kind = { v: "primary" | "secondary" | "outline" | "ghost" | "link" | "danger"; name: string; use: string; label: string; icon: ReactNode };
const KINDS: Kind[] = [
  { v: "primary", name: "Primary", use: "The one main action.", label: "Start recording", icon: <Microphone /> },
  { v: "secondary", name: "Secondary", use: "Everything else.", label: "Go back", icon: <ArrowLeft /> },
  { v: "outline", name: "Outline", use: "A quieter choice on the page.", label: "Export", icon: <DownloadSimple /> },
  { v: "ghost", name: "Ghost", use: "Icon buttons in a toolbar.", label: "Rename", icon: <PencilSimple /> },
  { v: "link", name: "Link", use: "An action in a sentence.", label: "Open settings", icon: null },
  { v: "danger", name: "Danger", use: "Deleting, in a confirm.", label: "Delete", icon: <Trash /> },
];
const kindColumns = [
  {
    key: "kind",
    label: "Kind",
    width: 230,
    render: (k: Kind) => (
      <div>
        <div>{k.name}</div>
        <div className="text-ink-dull text-xs font-normal">{k.use}</div>
      </div>
    ),
  },
  { key: "plain", label: "Plain", width: 200, render: (k: Kind) => <Button variant={k.v}>{k.label}</Button> },
  { key: "icon", label: "With an icon", width: 220, render: (k: Kind) => k.icon && <Button variant={k.v}>{k.icon} {k.label}</Button> },
  { key: "off", label: "Disabled", render: (k: Kind) => <Button variant={k.v} disabled>{k.label}</Button> },
];

const SIZES: { size: "lg" | "md" | "sm" | "xs"; icon: "icon-lg" | "icon" | "icon-sm" | "icon-xs"; label: string; px: number }[] = [
  { size: "lg", icon: "icon-lg", label: "Large", px: 36 },
  { size: "md", icon: "icon", label: "Medium", px: 34 },
  { size: "sm", icon: "icon-sm", label: "Small", px: 30 },
  { size: "xs", icon: "icon-xs", label: "Extra small", px: 24 },
];

export function Buttons() {
  return (
    <Page title="Buttons">
      <Section title="Kinds">
        <Table label="Button kinds" columns={kindColumns} rows={KINDS} rowKey={(k) => k.v} />
      </Section>

      <Section title="Sizes">
        <Table
          label="Button sizes"
          rows={SIZES}
          rowKey={(r) => r.size}
          columns={[
            { key: "size", label: "Size", width: 230, render: (r) => <div>{r.label}<div className="text-ink-dull text-xs font-normal">{r.px} px</div></div> },
            { key: "text", label: "With words", width: 200, render: (r) => <Button size={r.size}>{r.label}</Button> },
            { key: "icon", label: "Icon only", render: (r) => <Button size={r.icon} aria-label="Play"><Play /></Button> },
          ]}
        />
      </Section>

      <Section title="In context">
        <div className="grid gap-4 md:grid-cols-2">
          <Example title="Two buttons together" note="The other one first, the main one last.">
            <div className="flex min-h-40 items-center justify-center">
              <div className="bg-app-box w-80 rounded-3xl p-5">
                <div className="font-semibold">A new Tangi Voice is ready</div>
                <div className="text-ink-dull mt-1 text-sm">It takes a minute and keeps your voices.</div>
                <div className="mt-4 flex justify-end gap-2">
                  <Button>Later</Button>
                  <Button variant="primary">Update now</Button>
                </div>
              </div>
            </div>
          </Example>
          <Example title="Icon before or after" note="Before the words. After only for an arrow that means next.">
            <div className="flex min-h-40 flex-wrap items-center justify-center gap-3">
              <Button variant="primary">
                <Microphone /> Start recording
              </Button>
              <Button variant="primary">
                Make it <ArrowRight />
              </Button>
            </div>
          </Example>
          <Example title="Ghost in a toolbar" note="Many small actions side by side.">
            <div className="flex min-h-40 items-center justify-center">
              <div className="bg-app-box flex w-full items-center gap-3 rounded-3xl p-4">
                <Button size="icon" aria-label="Play">
                  <Play />
                </Button>
                <div className="flex-1">
                  <div className="text-sm font-medium">Welcome message</div>
                  <div className="text-ink-dull text-xs">Serena · 0:12</div>
                </div>
                <Button size="icon" variant="ghost" aria-label="Rename" title="Rename">
                  <PencilSimple />
                </Button>
                <Button size="icon" variant="ghost" aria-label="Copy" title="Copy">
                  <Copy />
                </Button>
                <Button size="icon" variant="ghost" aria-label="Delete" title="Delete">
                  <Trash />
                </Button>
              </div>
            </div>
          </Example>
          <Example title="Button group" note="A few actions on the same thing.">
            <div className="flex min-h-40 flex-wrap items-center justify-center gap-3">
              <ButtonGroup>
                <Button variant="outline">
                  <DownloadSimple /> Export
                </Button>
                <Button variant="outline">
                  <Copy /> Duplicate
                </Button>
                <Button variant="outline">
                  <Trash /> Delete
                </Button>
              </ButtonGroup>
            </div>
          </Example>
          <div className="md:col-span-2">
          <Example title="Link in a sentence" note="An action that reads as part of the text.">
            <div className="flex min-h-24 items-center justify-center">
              <p className="text-ink-dull m-0 text-sm">
                Your Mac is almost full. <Button variant="link">Open settings</Button>
              </p>
            </div>
          </Example>
          </div>
        </div>
      </Section>
    </Page>
  );
}

export function Tiles() {
  const [peek, setPeek] = useState("Record");
  return (
    <Page title="Big choices" intro="A big choice between a few ways to start.">
      <Example use="A first step with a few ways in." avoid="Everyday actions. Use buttons." code={`<Tile icon={Microphone} label="Record" description="Read it out loud" />`}>
        <div className="flex flex-wrap gap-3">
          {(
            [
              [Microphone, "Record", "Read it out loud"],
              [Laptop, "System audio", undefined],
              [UploadSimple, "Upload", "Got a clip already?"],
            ] as const
          ).map(([I, l, d]) => (
            <Tile key={l} icon={I} label={l} description={d} active={peek === l} onMouseEnter={() => setPeek(l)} />
          ))}
        </div>
      </Example>
    </Page>
  );
}

export function Cards() {
  return (
    <Page title="Cards" intro="Panels hold content. Empty states bring the tangerines.">
      <div className="grid gap-4 md:grid-cols-2">
        <Example title="Panel" code={`<Panel>…</Panel>`}>
          <Panel>
            <h3 className="tg-section-title">This week</h3>
            <p className="text-ink-dull mt-1 text-sm">app-box, 1 px app-line border, 24 px radius, 20 px padding.</p>
          </Panel>
        </Example>
        <Example title="Feature card" code={`<Card>…</Card>  // Tailwind: brown-card`}>
          <Card>
            <h3 className="tg-section-title">Made on your Mac</h3>
            <p className="mt-1 text-sm opacity-80">No accounts, no cloud, no tracking.</p>
          </Card>
        </Example>
      </div>
      <Example title="Page header" code={`<PageHeader title="Voices" description="Your voices and a few to start with." actions={<Button>…</Button>} />`}>
        <PageHeader title="Voices" description="Your voices and a few to start with." actions={<Button variant="primary"><Plus /> New voice</Button>} />
      </Example>
      <Example
        title="Empty state"
        use="A screen with nothing in it yet."
        avoid="Errors."
        note="On its own it fills the page's height. Inside a section of a page, use inline. A doodle in art replaces the tangerines; each keeps its own height."
        code={`<EmptyState title="Start your first project" art={<FolderScriptArt />} action={<Button variant="primary">…</Button>}>…</EmptyState>\n<EmptyState inline art={<ClipJarArt />} title="No clips" />`}
      >
        <div className="grid gap-6 md:grid-cols-2">
          <EmptyState inline art={<ClipJarArt />} title="No clips" />
          <EmptyState inline art={<TwoTangerinesMicArt />} title="No voices" />
          <EmptyState inline art={<FolderScriptArt />} title="No projects" />
          <EmptyState inline art={<BlankFlagArt />} title="No match" />
        </div>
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

function FitExample() {
  const [title, setTitle] = useState("Podcast intro");
  const [name, setName] = useState("Serena");
  return (
    <Example title="Edit in place" note="A name or title that looks like text until you point at it. As wide as its words." code={`<FitInput look="title" value={title} onChange={(e) => setTitle(e.target.value)} />`}>
      <div className="grid gap-2">
        <FitInput look="title" aria-label="Project name" className="text-2xl font-bold" value={title} onChange={(e) => setTitle(e.target.value)} />
        <FitInput aria-label="Voice name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
    </Example>
  );
}

export function Inputs() {
  const [on, setOn] = useState(true);
  return (
    <Page title="Text fields" intro="A label above, a hint or error below.">
      <FitExample />
      <Example
        title="Field"
        code={`<Field label="Task"><Input /></Field>\n<Field label="A note" optional><Textarea /></Field>\n<Field label="Project"><Select>…</Select></Field>`}
      >
        <div className="grid max-w-xl gap-4">
          <Field label="Task">
            <Input defaultValue="Polish the end-to-end flow" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Project">
              <Select defaultValue="excel">
                <option value="excel">Excel Canvas</option>
                <option value="home">Home & family</option>
              </Select>
            </Field>
            <Field label="When" hint="Leave it for when there's room.">
              <Select defaultValue="mon">
                <option value="mon">Monday, Oct 19</option>
                <option value="room">When there's room</option>
              </Select>
            </Field>
          </div>
          <Field label="A note" optional>
            <Textarea placeholder="Anything to remember?" />
          </Field>
        </div>
      </Example>
      <div className="grid gap-4 md:grid-cols-2">
        <Example title="Search" code={`<SearchField placeholder="Find a task…" />`}>
          <SearchField placeholder="Find a task…" />
        </Example>
        <Example title="Checkbox & switch" use="Switch for settings, checkbox for list items." avoid="A choice that needs a hint. Use an option check." code={`<Checkbox />  <Switch />`}>
          <div className="flex flex-col gap-3 text-sm">
            <label className="flex items-center gap-2">
              <Checkbox defaultChecked /> Give Heidi a shower
            </label>
            <label className="flex items-center gap-2">
              <Checkbox /> Do the laundry
            </label>
            <label className="flex items-center gap-2">
              <Switch checked={on} onChange={(e) => setOn(e.target.checked)} /> Start with the week view
            </label>
          </div>
        </Example>
      </div>
      <OptionCheckExample />
    </Page>
  );
}

function OptionCheckExample() {
  const [models, setModels] = useState(false);
  return (
    <Example
      title="Option check" use="A choice inside a dialog or panel." avoid="A list of settings. Use a switch."
      note="A choice inside a dialog or panel. Sizes go in the second line, so the title never wraps."
      code={`<OptionCheck checked={models} onChange={setModels}\n  title="Also remove the voice models"\n  hint="Frees 13.6 GB. They download again if you make a voice later." />`}
    >
      <div className="max-w-md">
        <OptionCheck checked={models} onChange={setModels} title="Also remove the voice models" hint="Frees 13.6 GB. They download again if you make a voice later." />
      </div>
    </Example>
  );
}

const AV = (n: string) => new URL(`../../../assets/avatars/${n}.svg`, import.meta.url).href;

function VoicePickerExample() {
  const [voice, setVoice] = useState("serena");
  return (
    <Example
      title="Picker with groups, pictures and two lines"
      note="Your voices first; the AI voices fold open. Each row has a picture and what it sounds like."
      use="Picking a voice, a person or anything with a face."
      code={`<Picker label="Voice" value={voice} onChange={setVoice} options={[]}
  groups={[{ title: "Your voices", options: mine }, { title: "AI voices", options: ai, foldable: true }]}
  footer={(close) => <button className="tg-picker__action" onClick={close}>New voice</button>} />`}
    >
      <Picker
        label="Voice"
        value={voice}
        onChange={setVoice}
        align="start"
        variant="outline"
        menuWidth={320}
        options={[]}
        groups={[
          { title: "Your voices", options: [{ value: "serena", label: "Serena", avatar: AV("tangerine-cool"), description: "Recorded Nov 12 · English" }] },
          {
            title: "AI voices",
            foldable: true,
            options: [
              { value: "pear", label: "Ryan", avatar: AV("pear"), description: "Dynamic, with real rhythm · English" },
              { value: "plum", label: "Aiden", avatar: AV("plum"), description: "Sunny and clear · American English" },
              { value: "quiet", label: "Hum", avatar: <span style={{ display: "block", width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#f4bd99,#aa8dde)" }} />, description: "Made from a silent recording", disabled: true, disabledReason: "This recording was silent. Record it again.", trailing: <WarningCircle style={{ color: "var(--tangi-status-error)" }} /> },
            ],
          },
        ]}
        footer={(close) => (
          <button type="button" className="tg-picker__action" onClick={close}>
            <Plus /> New voice
          </button>
        )}
      />
    </Example>
  );
}

function ManyPickerExample() {
  const [left, setLeft] = useState(["headings", "labels"]);
  return (
    <Example
      title="Pick several"
      note="The same menu, rows and tick as any Picker. Clicking toggles a row and the menu stays open. The trigger sums up the picks."
      use="Several on/off choices in a toolbar (what to leave out of an import)."
      avoid="One choice. Use the plain Picker."
      code={`<Picker multiple label="Leave out" title="Leave out" variant="outline" leading={<EyeSlash />}\n  value={left} onChange={setLeft} options={[{ value: "headings", label: "Headings" }, …]} />`}
    >
      <Picker
        multiple
        label="Leave out"
        title="Leave out"
        variant="outline"
        align="start"
        menuWidth={220}
        leading={<EyeSlash />}
        none="Nothing"
        value={left}
        onChange={setLeft}
        options={[
          { value: "headings", label: "Headings" },
          { value: "labels", label: "Labels" },
          { value: "captions", label: "Captions" },
          { value: "footnotes", label: "Footnotes" },
        ]}
      />
    </Example>
  );
}

function FieldPickerExample() {
  const [quality, setQuality] = useState("natural");
  const options = [
    { value: "quick", label: "Quick" },
    { value: "natural", label: "Natural" },
  ];
  return (
    <Example
      title="Field picker and a word before the value"
      note="A full-width row in a form, its menu as wide as it. A quieter word before the value makes a small chip. Both can carry a tooltip."
      use="A choice in a form or a settings column; a compact setting in a row of chips."
      code={`<Picker variant="field" label="Quality" value={q} onChange={setQ} options={options} tooltip="Bigger models. For 16 GB Macs and up." />\n<Picker size="sm" prefix="Quality" label="Quality" value={q} onChange={setQ} options={options} />`}
    >
      <div className="flex flex-wrap items-center gap-8">
        <div className="w-80">
          <Picker variant="field" label="Quality" value={quality} onChange={setQuality} options={options} tooltip="Bigger models. For 16 GB Macs and up." />
        </div>
        <Picker size="sm" prefix="Quality" label="Quality" value={quality} onChange={setQuality} options={options} align="start" menuWidth={200} />
      </div>
    </Example>
  );
}

function PickerExample() {
  const [mic, setMic] = useState("default");
  const [mood, setMood] = useState("all");
  const mics = ["MacBook Pro Microphone", "AirPods Pro"];
  return (
    <Example
      title="Picker" use="Choosing one of many." avoid="Two or three choices. Use segmented."
      note="Choose one of many. Use it instead of the browser's select. Outline when it sits straight on the page."
      code={`<Picker label="Microphone" value={mic} onChange={setMic}\n  options={[{ value: "default", label: "System default" }, …]} />`}
    >
      <div className="flex flex-wrap items-center gap-8">
        <div className="flex items-center gap-3 text-sm">
          <span className="text-ink-dull">Record with</span>
          <Picker
            label="Microphone"
            value={mic}
            onChange={setMic}
            options={[{ value: "default", label: "System default" }, ...mics.map((m, i) => ({ value: `m${i}`, label: m }))]}
            className="max-w-64"
            menuWidth={288}
          />
        </div>
        <Picker
          label="Mood"
          variant="outline"
          value={mood}
          onChange={setMood}
          align="start"
          menuWidth={220}
          options={[
            { value: "all", label: "All moods" },
            { value: "calm", label: "Calm", icon: <Moon /> },
            { value: "bright", label: "Bright", icon: <Sun /> },
            { value: "playful", label: "Playful", icon: <Sparkle /> },
          ]}
        />
      </div>
    </Example>
  );
}

function OptionList() {
  const voices = ["Me, chatty", "Me, slow and dramatic", "Pear (AI)", "Lemon (AI)"];
  const [voice, setVoice] = useState(voices[0]);
  return (
    <Example
      title="Hover vs selected"
      note="Pointing should never look like choosing."
      code={`<Option selected={v === voice} onClick={() => setVoice(v)}>{v}</Option>\n// CSS: .tg-option, bg-app-hover / bg-app-selected, <Picked />`}
    >
      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        <div className="bg-app-box border-app-line rounded-2xl border p-1.5">
          {voices.map((v) => (
            <Option key={v} selected={v === voice} onClick={() => setVoice(v)} leading={<Microphone />}>
              {v}
            </Option>
          ))}
        </div>
        <div className="space-y-2 text-sm">
          {(
            [
              ["Hover", "app-hover", "ink 6%"],
              ["Selected", "app-selected", "accent 15% + Picked"],
            ] as const
          ).map(([label, t, note]) => (
            <div key={t} className="flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: `var(--tangi-${t})` }}>
              <span className="w-20 font-medium">{label}</span>
              <code className="text-ink-dull text-xs">bg-{t}</code>
              <span className="text-ink-faint ml-auto text-xs">{note}</span>
              {t === "app-selected" && <Picked />}
            </div>
          ))}
        </div>
      </div>
    </Example>
  );
}

export function Pickers() {
  const [view, setView] = useState<"project" | "day" | "board">("project");
  const start = new Date(2026, 9, 19);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return { date: d, dots: [3, 3, 3, 2, 2, 0, 0][i], caption: i === 0 ? "Today" : i > 4 ? "Breathe" : `${[3, 3, 3, 2, 2][i]} tasks` };
  });
  const [day, setDay] = useState<Date>(start);
  const [shape, setShape] = useState("tiles");
  const [corner, setCorner] = useState("4");
  const [outline, setOutline] = useState("pale");
  return (
    <Page title="Choices" intro="Choosing a view, a day or one thing from a list.">
      <PickerExample />
      <ManyPickerExample />
      <FieldPickerExample />
      <VoicePickerExample />
      <OptionList />
      <Example
        title="Segmented control" use="Two to four short choices." avoid="More than four. Use a picker."
        note="A few views of the same content."
        code={`<Segmented label="View" value={view} onChange={setView} options={[\n  { value: "project", label: "By project", icon: Projects },\n  { value: "day", label: "By day", icon: List },\n  { value: "board", label: "Board", icon: Kanban },\n]} />`}
      >
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "project", label: "By project", icon: (p) => <Icon icon={DashboardSquare01Icon} {...p} /> },
            { value: "day", label: "By day", icon: (p) => <Icon icon={LeftToRightListBulletIcon} {...p} /> },
            { value: "board", label: "Board", icon: (p) => <Icon icon={KanbanIcon} {...p} /> },
          ]}
        />
      </Example>
      <Example
        title="Segmented controls with their labels"
        note="A few settings on one row, each label beside its control."
        use="A tool's look settings."
        code={`<div className="tg-labelled-row">\n  <Segmented showLabel label="Corners" value={corner} onChange={setCorner} options={…} />\n  …\n</div>`}
      >
        <div className="tg-labelled-row">
          <Segmented showLabel label="Shape" value={shape} onChange={setShape} options={[{ value: "tiles", label: "Tiles" }, { value: "original", label: "Original" }]} />
          <Segmented showLabel label="Corners" value={corner} onChange={setCorner} options={["0", "4", "8", "16"].map((v) => ({ value: v, label: v }))} />
          <Segmented showLabel label="Outline" value={outline} onChange={setOutline} options={[{ value: "off", label: "Off" }, { value: "pale", label: "Pale" }, { value: "all", label: "All" }]} />
        </div>
      </Example>
      <Example title="Day picker" note="A week to pick from: today is tangerine, the picked day is tinted." code={`<DayPicker days={week} value={day} onChange={setDay} today={new Date()} />`}>
        <Panel>
          <div className="tg-label mb-2">October 19 – 25</div>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-ink-dull">
              <b className="text-accent">1</b> of 20 tasks complete
            </span>
            <span className="text-ink-dull">5%</span>
          </div>
          <Progress value={0.05} label="Week progress" text={null} />
          <DayPicker className="mt-4" days={days} value={day} onChange={setDay} today={start} />
        </Panel>
      </Example>
      <Example title="Select" code={`<Select inline>…</Select>`}>
        <Select inline defaultValue="status" aria-label="Group board by">
          <option value="status">By status</option>
          <option value="project">By project</option>
        </Select>
      </Example>
    </Page>
  );
}

export function Chips() {
  return (
    <Page title="Chips & pills" intro="Small words that mark or name things.">
      <Example title="Which one" note="Three kinds, each with one job. Tags and pills share 6 px corners.">
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ["Label", "Names a group. Text only, no box.", <span className="tg-label">Tangi Voice</span>],
              ["Tag", "Marks an item: a date, status or count.", <span className="flex gap-2"><Chip tone="green">Done</Chip><Count>0/7</Count></span>],
              ["Pill in text", "Sits inside what people wrote.", <span className="text-sm">Hello <FeelingPill emoji="😂" word="laugh" /> there</span>],
            ] as const
          ).map(([name, job, show]) => (
            <div key={name} className="bg-app-box rounded-2xl p-4">
              <div className="flex h-10 items-center">{show}</div>
              <div className="mt-2 text-sm font-medium">{name}</div>
              <div className="text-ink-dull text-xs">{job}</div>
            </div>
          ))}
        </div>
      </Example>
      <Example code={`<Chip icon={Cal} variant="accent">Today</Chip>\n<Chip icon={Cal}>Wed</Chip>\n<Chip tone="purple">Design</Chip>\n<Count>0/7</Count>  <Dot tone="blue" />`}>
        <div className="flex flex-wrap items-center gap-3">
          <Chip icon={Cal} variant="accent">
            Today
          </Chip>
          <Chip icon={Cal}>Wed</Chip>
          <Chip variant="outline">When there's room</Chip>
          <Chip tone="purple">Design</Chip>
          <Chip tone="green" icon={Check}>
            Done
          </Chip>
          <Count>0/7</Count>
          <Count>19</Count>
          <span className="inline-flex items-center gap-2 text-sm">
            <Dot tone="blue" /> Visual refresh
          </span>
        </div>
      </Example>
    </Page>
  );
}

export function ProgressPage() {
  return (
    <Page title="Progress & sound" intro="A thin bar that always says how far along it is.">
      <Example
        use="Anything that takes a while: downloads, making a voice, a week of tasks."
        avoid="A short wait with no clear end. Use a spinner."
        code={`<Progress value={0.35} label="Downloading" />            // 35%\n<Progress value={0.6} label="Making your voice" text="About 2 min left" />\n<Progress value={3} max={6} tone="green" label="Home" text="3 of 6" />`}
      >
        <div className="max-w-md space-y-4">
          <Progress value={0.35} label="Downloading" />
          <Progress value={0.6} label="Making your voice" text="About 2 min left" />
          <Progress value={3} max={6} tone="green" label="Home" text="3 of 6" />
        </div>
      </Example>
      <p className="text-ink-dull text-sm">The words are needed: the bar's fill is too close to its track to read on its own. Only drop them (text=&#123;null&#125;) when the same number is shown right next to it.</p>
    </Page>
  );
}

export function Lists() {
  const [done, setDone] = useState<Record<string, boolean>>({ shower: true });
  const rows: [string, string, ReactNode][] = [
    ["shower", "Give Heidi a shower", <span key="d" className="inline-flex items-center gap-1"><Check size={12} /> Done</span>],
    ["laundry", "Do the laundry", <Chip key="c" icon={Cal} variant="accent">Today</Chip>],
    ["chicken", "Marinate the chicken", <Chip key="c" icon={Cal}>Tue</Chip>],
    ["rock", "Find a rock for Heidi's play area", <span key="r">When there's room</span>],
  ];
  return (
    <Page title="Lists" intro="Rows with a label, an optional control and details on the right.">
      <Example code={`<List>\n  <ListRow leading={<Checkbox />} meta={<Chip>Tue</Chip>} done={…}>Marinate the chicken</ListRow>\n</List>`}>
        <Panel>
          <div className="mb-2 flex items-center gap-3">
            <Dot tone="green" />
            <h3 className="tg-section-title">Home & family</h3>
            <Count>1/4</Count>
          </div>
          <List>
            {rows.map(([id, label, meta]) => (
              <ListRow key={id} leading={<Checkbox checked={!!done[id]} onChange={(e) => setDone((d) => ({ ...d, [id]: e.target.checked }))} aria-label={label} />} meta={meta} done={!!done[id]}>
                {label}
              </ListRow>
            ))}
            <ListRow className="tg-row--add" leading={<Plus />}>
              Add a little something
            </ListRow>
          </List>
        </Panel>
      </Example>
      <ScriptLinesExample />
      <AvatarKinds />
    </Page>
  );
}

/** Project lines from Tangi Voice (One menu): drag by the handle on the left, everything else in ⋯. */
function ScriptLinesExample() {
  const voices = [
    { value: "ryan", label: "Ryan", avatar: AV("pear") },
    { value: "aiden", label: "Aiden", avatar: AV("apple") },
  ];
  const [lines, setLines] = useState([
    { id: "a", voice: "ryan", text: <>Good morning and welcome back to the show. <FeelingPill emoji="😂" word="laugh" /> It's been quite a week.</> },
    { id: "b", voice: "aiden", text: <>It really has. Let's get straight into it.</> },
  ]);
  const [playing, setPlaying] = useState<string>();
  const move = (i: number, by: number) => setLines((l) => { const n = [...l]; [n[i], n[i + by]] = [n[i + by], n[i]]; return n; });
  return (
    <Example
      title="Script lines"
      note="A project's lines, one tight row each. The handle shows on hover; everything else is in ⋯."
      use="Lines someone writes, orders and plays, like a project's script."
      avoid="Read-only lists. Use a list row."
      code={`<ScriptLines>
  <ScriptLine voice={<Picker …/>} onPlay={play} onFeeling={add} onPause={add}
    onMoveUp={…} onMoveDown={…} onDuplicate={…} onDelete={…}>
    …text with pills…
  </ScriptLine>
</ScriptLines>`}
    >
      <ScriptLines>
        {lines.map((l, i) => (
          <ScriptLine
            key={l.id}
            voice={<Picker label="Voice" value={l.voice} options={voices} onChange={(v) => setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, voice: v } : x)))} align="start" />}
            playing={playing === l.id}
            onPlay={() => setPlaying((p) => (p === l.id ? undefined : l.id))}
            onFeeling={() => {}}
            onPause={() => {}}
            onSave={() => {}}
            onDuplicate={() => {}}
            onMoveUp={i > 0 ? () => move(i, -1) : undefined}
            onMoveDown={i < lines.length - 1 ? () => move(i, 1) : undefined}
            onDelete={() => setLines((ls) => ls.filter((x) => x.id !== l.id))}
          >
            {l.text}
          </ScriptLine>
        ))}
      </ScriptLines>
    </Example>
  );
}

export function BoardPage() {
  return (
    <Page title="Board" intro="Columns of cards for status or grouping. Cards lift and tilt a little while dragged.">
      <Example
        code={`<Board>\n  <BoardColumn title="Not started" count={19}>\n    <BoardCard>…</BoardCard>\n  </BoardColumn>\n</Board>`}
      >
        <Board>
          <BoardColumn title="Not started" count={2}>
            <BoardCard>
              <div className="flex items-center justify-between">
                <Checkbox aria-label="Done" />
                <Dot tone="orange" />
              </div>
              Polish the end-to-end flow
              <div className="flex gap-2">
                <Chip icon={Cal} variant="accent">
                  Today
                </Chip>
              </div>
            </BoardCard>
            <BoardCard dragging>
              <div className="flex items-center justify-between">
                <Checkbox aria-label="Done" />
                <Dot tone="purple" />
              </div>
              Shape one ribbon suggestion
              <div className="flex gap-2">
                <Chip icon={Cal}>Thu</Chip>
              </div>
            </BoardCard>
          </BoardColumn>
          <BoardColumn title="In progress" count={0} empty="Drag something here when you start it." />
          <BoardColumn title="Done" count={1}>
            <BoardCard>
              <div className="flex items-center justify-between">
                <Checkbox defaultChecked aria-label="Done" />
                <Dot tone="green" />
              </div>
              <span className="text-ink-faint line-through">Give Heidi a shower</span>
            </BoardCard>
          </BoardColumn>
        </Board>
      </Example>
    </Page>
  );
}

const PEAR = new URL("../../../assets/avatars/pear.svg", import.meta.url).href;

function Confirms() {
  const [asking, setAsking] = useState<"voice" | "history" | "fresh" | null>(null);
  const [models, setModels] = useState(false);
  const close = () => setAsking(null);
  return (
    <Example
      title="Confirm" use="Before anything that can't be undone." avoid="Things you can undo."
      note="Before anything that can't be undone. Two short lines max: what goes, what stays."
      code={`<ConfirmDialog open={open} title="Delete Pear?" art={<img src={avatar} width={72} />}\n  onConfirm={remove} onClose={close}>\n  <span>This voice and its recording will be deleted.</span>\n  <span>Clips you already made stay in History.</span>\n</ConfirmDialog>`}
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setAsking("voice")}>
          <Trash /> Delete a voice
        </Button>
        <Button onClick={() => setAsking("history")}>Clear all of history</Button>
        <Button onClick={() => setAsking("fresh")}>Delete all my data</Button>
      </div>
      <ConfirmDialog open={asking === "voice"} title="Delete Pear?" art={<img src={PEAR} alt="" width={72} height={72} />} onConfirm={() => {}} onClose={close}>
        <span>This voice and its recording will be deleted.</span>
        <span>Clips you already made stay in History.</span>
      </ConfirmDialog>
      <ConfirmDialog open={asking === "history"} title="Clear all of history?" confirm="Clear it all" onConfirm={() => {}} onClose={close}>
        <span>All 24 clips will be deleted.</span>
        <span>Your voices and projects stay.</span>
      </ConfirmDialog>
      <ConfirmDialog
        open={asking === "fresh"}
        title="Delete all your data?"
        confirm="Delete everything"
        extra={<OptionCheck checked={models} onChange={setModels} title="Also remove the voice models" hint="Frees 13.6 GB. They download again if you make a voice later." />}
        onConfirm={() => {}}
        onClose={close}
      >
        <span>Your voices, recordings, history and projects</span>
        <span>are removed from this Mac. No undo.</span>
      </ConfirmDialog>
    </Example>
  );
}

export function Dialogs() {
  const [open, setOpen] = useState(false);
  const [project, setProject] = useState("excel");
  return (
    <Page title="Dialogs" intro="Confirm before anything that can't be undone. A task dialog for a focused edit.">
      <Confirms />
      <Example
        title="Edit" use="A focused edit of one thing." avoid="Quick questions. Use confirm."
        code={`<Dialog open={open} onClose={close} eyebrow="Make a little space" title="A little detail."\n  footer={<>\n    <ConfirmButton className="tg-dialog__start" onConfirm={remove}><Trash /> Delete</ConfirmButton>\n    <Button variant="ghost" onClick={close}>Cancel</Button>\n    <Button variant="primary"><Check /> Save task</Button>\n  </>}>…fields…</Dialog>`}
      >
        <Button variant="primary" onClick={() => setOpen(true)}>
          Open the task dialog
        </Button>
        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          eyebrow="Make a little space"
          title="A little detail."
          footer={
            <>
              <ConfirmButton className="tg-dialog__start" onConfirm={() => setOpen(false)}>
                <Trash /> Delete
              </ConfirmButton>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setOpen(false)}>
                <Check /> Save task
              </Button>
            </>
          }
        >
          <div className="grid gap-4">
            <Field label="Task">
              <Input defaultValue="Polish the end-to-end flow" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Project">
                <Picker variant="field" label="Project" value={project} onChange={setProject} options={[{ value: "excel", label: "Excel Canvas" }, { value: "voice", label: "Tangi Voice" }]} />
              </Field>
              <Field label="When">
                <Select defaultValue="mon">
                  <option value="mon">Monday, Oct 19</option>
                </Select>
              </Field>
            </div>
            <Field label="A note" optional>
              <Textarea defaultValue="Walk through Excel Canvas and smooth out anything that feels unclear." />
            </Field>
          </div>
        </Dialog>
      </Example>
    </Page>
  );
}

export function Tooltips() {
  const tools: [string, string | undefined, ReactNode][] = [
    ["Record", "mod+r", <Microphone />],
    ["Use again", undefined, <Voice />],
    ["Save audio", undefined, <SaveAudio />],
    ["Make it better", "mod+enter", <Sparkle />],
    ["Delete", "mod+backspace", <Trash />],
  ];
  return (
    <Page title="Tooltips" intro="Short labels for icon-only buttons and cut-off text.">
      <Example
        use="Icon-only buttons, shortcuts and cut-off text."
        avoid="Anything people must read."
        code={`<Tooltip label="Delete" combo="mod+backspace">\n  <Button size="icon" variant="ghost" aria-label="Delete"><Trash /></Button>\n</Tooltip>\n\n// Once near the app root: every title="…" uses it too\n<TitleTips />`}
      >
        <div className="flex gap-1">
          {tools.map(([label, combo, icon]) => (
            <Tooltip key={label} label={label} combo={combo}>
              <Button size="icon" variant="ghost" aria-label={label}>
                {icon}
              </Button>
            </Tooltip>
          ))}
          <span className="text-ink-dull ml-4 max-w-40 truncate self-center text-sm" title="Sweet, zesty, juicy, bright: that's how my voice should sound.">
            Sweet, zesty, juicy, bright: that's how my voice should sound.
          </span>
        </div>
      </Example>
    </Page>
  );
}

export function Navigation() {
  return (
    <Page title="Sidebar & rail" intro="Sidebar items: ink-dull at rest, hover and selected from the shared states.">
      <Example code={`<a className="tg-nav-item" aria-current="page">Speak</a>`}>
        <nav className="bg-sidebar border-sidebar-line w-60 rounded-3xl border p-3">
          <p className="tg-label px-3 pb-2">Tangi Voice</p>
          <a className="tg-nav-item" aria-current="page">
            <Microphone /> Speak
          </a>
          <a className="tg-nav-item">
            <Sparkle /> Voices
          </a>
          <a className="tg-nav-item">
            <Laptop /> History
          </a>
        </nav>
      </Example>
    </Page>
  );
}

export function NoticeExample() {
  return (
    <Example title="Notice" use="A heads-up that stays in place." avoid="Something that just happened. Use a toast." code={`<Notice>The voice engine is off.</Notice>\n<Notice tone="red">Couldn't reach the voice engine.</Notice>`}>
      <div className="flex flex-col items-start gap-2">
        <Notice>The voice engine is off.</Notice>
        <Notice tone="red">Couldn't reach the voice engine.</Notice>
      </div>
    </Example>
  );
}

export function CopyFieldExample() {
  return (
    <Example title="Copy field" code={`<CopyField label="path" value="~/Library/Application Support/Tangi Voice" />`}>
      <CopyField label="path" value="~/Library/Application Support/Tangi Voice" />
    </Example>
  );
}

export function SliderExample() {
  const [level, setLevel] = useState(40);
  return (
    <Example title="Slider" code={`<Slider value={v} onChange={(e) => setV(+e.target.value)} aria-label="Outline" />`}>
      <div className="flex items-center gap-3">
        <Slider value={level} onChange={(e) => setLevel(+e.target.value)} aria-label="Level" />
        <span className="text-ink-dull w-8 text-sm tabular-nums">{level}</span>
      </div>
    </Example>
  );
}

export function SoundExamples() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Example title="Waiting dots" code={`Making your voice<WaveDots />`}>
        <span className="text-ink-dull">
          Making your voice
          <WaveDots />
        </span>
      </Example>
      <Example title="Waveform" code={`<Waveform playing />`}>
        <Waveform playing />
      </Example>
    </div>
  );
}

export function SpeechBubbleExample() {
  return (
    <Example title="Speech bubble" use="Short mascot asides." avoid="Instructions." code={`<SpeechBubble>Hi! Read the script out loud.</SpeechBubble>`}>
      <div className="flex flex-col items-center gap-2">
        <SpeechBubble>{"Hi! Read the script\nout loud, like a chat."}</SpeechBubble>
        <TangiPair height={60} only="small" followPointer={false} />
      </div>
    </Example>
  );
}

export function KeysExample() {
  return (
    <Example title="Key hints" code={`<Keys combo="mod+enter" />`}>
      <div className="space-y-2 text-sm">
        {[
          ["Generate", "mod+enter"],
          ["Close", "escape"],
          ["Shortcuts", "shift+/"],
        ].map(([l, k]) => (
          <div key={k} className="flex max-w-52 items-center justify-between">
            {l} <Keys combo={k} />
          </div>
        ))}
      </div>
    </Example>
  );
}
