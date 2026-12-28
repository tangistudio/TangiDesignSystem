import { useEffect, useState, type ReactNode } from "react";
import {
  EyeSlash,
  CopyField,
  Slider,
  ButtonGroup,
  Button,
  ChoiceButton,
  Dialog,
  SettingsGroup,
  SettingsRow,
  BusyRing,
  Card,
  Checkbox,
  OptionCheck,
  Chip,
  Dot,
  EmptyState,
  ClipJarArt,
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
  Switch,
  Tangi,
  Textarea,
  Table,
  Option,
  Picked,
  ConfirmDialog,
  Sun,
  Moon,
  Picker,
  Avatar,
  AvatarPlay,
  ProjectFolder,
  folderColor,
  LeafProgress,
  FRIENDS,
  voiceCover,
  ScriptLine,
  ScriptLines,
  Tooltip,
  Voice,
  SaveAudio,
  ArrowLeft,
  ArrowRight,
  Laptop,
  Microphone,
  Plus,
  Sparkle,
  Stop,
  Trash,
  Copy,
  DownloadSimple,
  PencilSimple,
  Play,
  WarningCircle,
  FitInput,
  Menu,
  MenuItem,
} from "@tangi/design/react";
import { Icon, MoreHorizontalIcon, CalendarCheckIn01Icon, DashboardSquare01Icon, LeftToRightListBulletIcon, KanbanIcon } from "@tangi/design/icons";
import { FeelingPill } from "@tangi/design/react";
import { Example, Page, Tokens } from "../ui";
import { ColourTags } from "./colour";
import { Flag } from "tangi-flags";
import { LoadingExamples } from "./more";
import voiceAppIcon from "../../../assets/app-icons/tangi-voice-finder.png";
import tweakAppIcon from "../../../assets/app-icons/tangi-tweak.png";
import designAppIcon from "../../../assets/app-icons/tangi-design-system.png";

const Cal = () => <Icon icon={CalendarCheckIn01Icon} size={12} />;

type Kind = { v: "primary" | "secondary" | "outline" | "ghost" | "link" | "danger"; name: string; use: string; label: string; icon: ReactNode };
const KINDS: Kind[] = [
  { v: "primary", name: "Primary", use: "The one main action.", label: "Start recording", icon: <Microphone /> },
  { v: "secondary", name: "Secondary", use: "Everything else.", label: "Go back", icon: <ArrowLeft /> },
  { v: "ghost", name: "Ghost", use: "Icon buttons in a toolbar.", label: "Rename", icon: <PencilSimple /> },
  { v: "link", name: "Link", use: "An action in a sentence.", label: "Open settings", icon: null },
  { v: "danger", name: "Danger", use: "Deleting, in a confirm.", label: "Delete", icon: <Trash /> },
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
      {KINDS.map((k) => (
        <Example key={k.v} title={k.name} use={k.use}>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant={k.v}>{k.label}</Button>
            {k.icon && (
              <Button variant={k.v}>
                {k.icon} {k.label}
              </Button>
            )}
            <Button variant={k.v} disabled>
              {k.label}
            </Button>
          </div>
        </Example>
      ))}
      <Example title="Sizes" use="Large is the default. Smaller ones go in toolbars and rows.">
        <div className="flex flex-wrap items-center gap-6">
          {SIZES.map((r) => (
            <div key={r.size} className="flex items-center gap-2">
              <Button size={r.size}>{r.label}</Button>
              <Button size={r.icon} aria-label="Play">
                <Play />
              </Button>
            </div>
          ))}
        </div>
      </Example>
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
      <BusyButtonExample />
      <ChoiceButtonExample />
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
      <Example title="Link in a sentence" note="An action that reads as part of the text.">
        <div className="flex min-h-24 items-center justify-center">
          <p className="text-ink-dull m-0 text-sm">
            Your Mac is almost full. <Button variant="link">Open settings</Button>
          </p>
        </div>
      </Example>
    </Page>
  );
}

/** A setting whose choice is made in a dialog, not a picker menu. */
function ChoiceButtonExample() {
  const apps = [
    { name: "Tangi Voice", icon: voiceAppIcon },
    { name: "Tangi Tweak", icon: tweakAppIcon },
    { name: "Tangi Design System", icon: designAppIcon },
  ];
  const [picked, setPicked] = useState<string[]>(apps.map((app) => app.name));
  const [draft, setDraft] = useState<string[] | null>(null);
  const selected = apps.filter((app) => picked.includes(app.name));
  return (
    <Example title="Choice button" use="A setting whose choice is made in a dialog, like tiles or several picks. Use Picker for a plain list.">
      <SettingsGroup title="Connected apps">
        <SettingsRow label="Apps" hint="Choose which apps to connect.">
          <ChoiceButton
            label={selected.length ? `${selected.length} ${selected.length === 1 ? "app" : "apps"}` : undefined}
            logos={selected.map((app) => <img key={app.name} src={app.icon} alt="" />)}
            aria-label={selected.length ? `Connected apps: ${selected.length}` : "Set up connected apps"}
            onClick={() => setDraft(picked)}
          />
        </SettingsRow>
      </SettingsGroup>
      <Dialog open={draft !== null} onClose={() => setDraft(null)} title="Choose apps" footer={<><Button variant="primary" onClick={() => { setPicked(draft ?? []); setDraft(null); }}>Done</Button></>}>
        <div className="grid gap-2">
          {apps.map((app) => (
            <OptionCheck key={app.name} title={app.name} checked={draft?.includes(app.name) ?? false} onChange={(on) => setDraft((current) => on ? [...(current ?? []), app.name] : (current ?? []).filter((name) => name !== app.name))} />
          ))}
        </div>
      </Dialog>
    </Example>
  );
}

export function Cards() {
  return (
    <Page title="Cards">
      <Example title="Card" use="A group of things on the page: the white fill, no line.">
        <Card>
          <h3 className="tg-section-title">This week</h3>
          <p className="text-ink-dull mt-1 text-sm">24 px corners, 20 px inside.</p>
        </Card>
      </Example>
      <Example title="Project folders" use="Projects or scripts: a folder in the project's colour, its name, then the voices' faces and a short line. Point at one.">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {[
            { name: "Podcast intro", faces: [voiceCover("ryan", 0), FRIENDS[1].url], meta: "4 lines · 2 h ago" },
            { name: "Bedtime stories", faces: [FRIENDS[4].url], meta: "12 lines · Yesterday" },
            { name: "Shop ad", faces: [voiceCover("serena", 4), voiceCover("aiden", 1), FRIENDS[1].url], meta: "6 lines · Monday" },
            { name: "Untitled", faces: [], meta: "No lines yet", lines: false },
          ].map((f, i) => (
            <ProjectFolder key={f.name} name={f.name} color={folderColor(i)} faces={f.faces} meta={f.meta} lines={f.lines} />
          ))}
        </div>
      </Example>
      <Example
        title="Empty state"
        use="A screen with nothing in it yet."
        note="On its own it fills the page's height. Inside a section of a page, use inline. A doodle in art replaces the tangerines; each keeps its own height."
      >
        <EmptyState inline art={<ClipJarArt />} title="No clips" />
      </Example>
    </Page>
  );
}

/** The top of a page: its title, one line under it and the page's main action. Lives with the app frame. */
export function PageHeaderExample() {
  return (
    <Example title="Page header" use="The top of a page: its title, one line under it and its main action.">
      <PageHeader title="Voices" description="Your voices and a few to start with." actions={<Button variant="primary"><Plus /> New voice</Button>} />
    </Example>
  );
}

function FitExample() {
  const [title, setTitle] = useState("Podcast intro");
  const [name, setName] = useState("Serena");
  return (
    <Example title="Edit in place" note="Looks like text until you point at it. As wide as its words." use="Renaming a project, a voice or a clip where it's shown.">
      <div className="grid gap-2">
        <FitInput look="title" aria-label="Project name" className="text-2xl font-bold" value={title} onChange={(e) => setTitle(e.target.value)} />
        <FitInput aria-label="Voice name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
    </Example>
  );
}

export function Inputs() {
  const [project, setProject] = useState("excel");
  const [when, setWhen] = useState("mon");
  return (
    <Page title="Text fields">
      <FitExample />
      <Example title="Field" note="A label above, a hint or an error below." use="Forms: typing a name, picking from a list, a longer note.">
        <div className="grid max-w-xl gap-4">
          <Field label="Task">
            <Input defaultValue="Polish the end-to-end flow" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Project">
              <Picker variant="field" label="Project" value={project} onChange={setProject} options={[{ value: "excel", label: "Excel Canvas" }, { value: "home", label: "Home & family" }]} />
            </Field>
            <Field label="When" hint="Leave it for when there's room.">
              <Picker variant="field" label="When" value={when} onChange={setWhen} options={[{ value: "mon", label: "Monday, Oct 19" }, { value: "room", label: "When there's room" }]} />
            </Field>
          </div>
          <Field label="A note" optional>
            <Textarea placeholder="Anything to remember?" />
          </Field>
        </div>
      </Example>
      <Example title="Search" note="A × clears it while it has text." use="Finding something in a list.">
        <div className="max-w-sm">
          <SearchField placeholder="Find a task…" />
        </div>
      </Example>
    </Page>
  );
}

/** Checkbox and switch: lives with the choices. */
export function CheckboxSwitchExample() {
  const [on, setOn] = useState(true);
  return (
      <Example title="Checkbox & switch" note="A switch turns a setting on or off. A checkbox ticks an item." use="Switch for settings, checkbox for list items.">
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
  );
}

export function OptionCheckExample() {
  const [models, setModels] = useState(false);
  return (
    <Example
      title="Option check"
      note="A title and a second line for the detail, so the title never wraps."
      use="A choice inside a dialog or panel."
    >
      <div className="max-w-md">
        <OptionCheck checked={models} onChange={setModels} title="Also remove the voice models" hint="Frees 13.6 GB. They download again if you make a voice later." />
      </div>
    </Example>
  );
}

const friend = (id: string) => FRIENDS.find((f) => f.id === id)!.url;

function VoicePickerExample() {
  const [voice, setVoice] = useState("serena");
  return (
    <Example
      title="Picker with groups, pictures and two lines"
      note="Your voices first; the AI voices fold open. Each row has a picture and what it sounds like."
      use="Picking a voice, a person or anything with a face."
    >
      <Picker
        label="Voice"
        value={voice}
        onChange={setVoice}
        align="start"
        variant="outline"
        peek
        options={[]}
        groups={[
          { title: "Your voices", options: [{ value: "serena", label: "Serena", avatar: <Avatar kind="fruit" src={friend("tangi")} size={32} />, description: "Recorded Nov 12 · English" }] },
          {
            title: "AI voices",
            foldable: true,
            options: [
              { value: "ryan", label: "Ryan", avatar: <Avatar kind="cover" src={voiceCover("ryan", 0)} size={32} />, description: "Dynamic, with real rhythm · English" },
              { value: "aiden", label: "Aiden", avatar: <Avatar kind="cover" src={voiceCover("aiden", 1)} size={32} />, description: "Sunny and clear · American English" },
              { value: "hum", label: "Hum", avatar: <Avatar kind="fruit" src={friend("berry")} size={32} muted />, description: "Made from a silent recording", disabled: true, disabledReason: "This recording was silent. Record it again.", trailing: <WarningCircle style={{ color: "var(--tangi-status-error)" }} /> },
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

function FirstChoicePickerExample() {
  const [voice, setVoice] = useState("newest");
  return (
    <Example
      title="A choice that changes by itself"
      note="A line sets it apart from the rest."
      use="One option picks for you and can change later: Newest voice is always your latest voice. Same as Speak and System default work the same way."
    >
      <Picker
        label="Voice"
        value={voice}
        onChange={setVoice}
        align="start"
        variant="outline"
        options={[]}
        groups={[
          { title: null, options: [{ value: "newest", label: "Newest voice" }] },
          {
            title: null,
            options: [
              { value: "serena", label: "Serena", avatar: <Avatar kind="fruit" src={friend("tangi")} size={28} /> },
              { value: "ryan", label: "Ryan", avatar: <Avatar kind="cover" src={voiceCover("ryan", 0)} size={28} /> },
              { value: "aiden", label: "Aiden", avatar: <Avatar kind="cover" src={voiceCover("aiden", 1)} size={28} /> },
            ],
          },
        ]}
      />
    </Example>
  );
}

function BusyButtonExample() {
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState<number>();
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 2500);
    return () => clearTimeout(t);
  }, [busy]);
  useEffect(() => {
    if (pct == null) return;
    if (pct >= 1) return void setPct(undefined);
    const t = setTimeout(() => setPct((p) => (p == null ? p : Math.min(1, p + 0.02))), 120);
    return () => clearTimeout(t);
  }, [pct]);
  return (
    <Example title="Busy" note="While its action runs, a thin ring takes the icon's place and the row says what's happening. One that can be stopped shows a stop square on hover. Click the bin, then the download.">
      <div className="flex min-h-40 flex-col justify-center gap-2">
        <div className="bg-app-box flex w-full items-center gap-3 rounded-3xl p-4">
          <div className="flex-1">
            <div className="text-sm font-medium">Noise clean-up</div>
            <div className="text-ink-dull text-xs">120 MB{busy ? " · deleting…" : " · in memory"}</div>
          </div>
          <Button size="icon" variant="ghost" busy={busy} aria-label={busy ? "Deleting Noise clean-up" : "Delete Noise clean-up"} title={busy ? "Deleting…" : "Delete"} onClick={() => setBusy(true)}>
            <Trash />
          </Button>
        </div>
        <div className="bg-app-box flex w-full items-center gap-3 rounded-3xl p-4">
          <div className="flex-1">
            <div className="text-sm font-medium">Natural voices</div>
            <div className="text-ink-dull text-xs">2.1 GB{pct != null ? ` · downloading ${Math.round(pct * 100)}%` : ""}</div>
          </div>
          <Button size="icon" variant="ghost" busy={pct != null} progress={pct} onStop={() => setPct(undefined)} aria-label={pct != null ? "Stop downloading Natural voices" : "Download Natural voices"} title={pct != null ? "Stop" : "Download"} onClick={() => setPct(0.05)}>
            <DownloadSimple />
          </Button>
        </div>
        <div className="flex items-center gap-3 px-4">
          <BusyRing />
          <BusyRing size={36} strokeWidth={1.6} progress={0.45} />
          <span className="text-ink-dull text-sm">Same thin line at both sizes.</span>
        </div>
      </div>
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
    >
      <Picker
        multiple
        label="Leave out"
        title="Leave out"
        variant="outline"
        align="start"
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

/** One Picker, two looks: the menu is always the same, only the closed button changes with where it sits. */
function PickerExample() {
  const [mood, setMood] = useState("all");
  const [quality, setQuality] = useState("natural");
  const qualities = [
    { value: "quick", label: "Quick" },
    { value: "natural", label: "Natural" },
  ];
  const look = (name: string, child: ReactNode, wide = false) => (
    <div className={`flex flex-col items-start gap-2 ${wide ? "w-72" : ""}`}>
      <div className="flex h-11 items-center self-stretch">{child}</div>
      <span className="text-ink-faint text-xs">{name}</span>
    </div>
  );
  return (
    <Example title="Picker" use="Choosing one of many. Same menu every time: a pill on the page, in a toolbar or a card; a field in a form.">
      <div className="flex flex-wrap items-start gap-8">
        {look(
          "A pill",
          <Picker
            label="Mood"
            value={mood}
            onChange={setMood}
            align="start"
            options={[
              { value: "all", label: "All moods" },
              { value: "calm", label: "Calm", icon: <Moon /> },
              { value: "bright", label: "Bright", icon: <Sun /> },
              { value: "playful", label: "Playful", icon: <Sparkle /> },
            ]}
          />,
        )}
        {look("In a form", <Picker variant="field" label="Quality" value={quality} onChange={setQuality} options={qualities} />, true)}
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
  const [who, setWho] = useState<"all" | "mine">("all");
  const [filter, setFilter] = useState<"all" | "errors" | "warnings">("warnings");
  const filterOptions: { value: "all" | "errors" | "warnings"; label: string }[] = [
    { value: "all", label: "All" },
    { value: "errors", label: "Errors" },
    { value: "warnings", label: "Warnings" },
  ];
  return (
    <Page title="Choices">
      <PickerExample />
      <ManyPickerExample />
      <VoicePickerExample />
      <FirstChoicePickerExample />
      <OptionList />
      <Example title="Segmented control" use="Two to four short choices. Icons, a label beside it and a count are optional. Regular in apps; smaller inside tools like Tangi Tweak.">
        <div className="flex flex-col items-start gap-5">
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
          <Segmented showLabel label="Show" value={who} onChange={setWho} options={[{ value: "all", label: "All voices" }, { value: "mine", label: "Mine", count: 4 }]} />
          <div className="flex flex-wrap items-center gap-5">
            <span className="text-ink-dull text-sm">Sizes</span>
            <Segmented label="Regular segmented control size" value={filter} onChange={setFilter} options={filterOptions} />
            <div className="tg-dense">
              <Segmented label="Compact segmented control size" value={filter} onChange={setFilter} options={filterOptions} />
            </div>
          </div>
        </div>
      </Example>
      <CheckboxSwitchExample />
      <OptionCheckExample />
      <SliderExample />
    </Page>
  );
}

export function Chips() {
  return (
    <Page title="Chips & pills">
      <Example title="Badge" use="Marks one thing as special in a list, like the model Tangi recommends. A pill in the theme colour.">
        <Chip variant="accent">Recommended</Chip>
      </Example>
      <ColourTags />
    </Page>
  );
}

/** The leaf bar moves on its own here, so its leaf and stars can be seen riding along. */
function LeafExample() {
  const [v, setV] = useState(0.18);
  useEffect(() => {
    const t = setInterval(() => setV((x) => (x >= 0.96 ? 0.12 : x + 0.06)), 1400);
    return () => clearInterval(t);
  }, []);
  return (
    <Example title="Progress with a leaf" use="A long wait while one thing is made, like a voice: where it's at on the left, how far on the right.">
      <div className="max-w-lg pt-6">
        <LeafProgress value={v} label="Making your voice" status="Learning how you sound" />
      </div>
    </Example>
  );
}

export function ProgressPage() {
  return (
    <Page title="Progress">
      <Example title="Progress bar" use="Anything that takes a while: downloads, making a voice, a week of tasks." note="One line under the bar says how far along it is: the percent, the time left or a count.">
        <div className="grid max-w-md gap-6">
          <Progress value={0.35} label="Downloading" />
          <Progress value={0.6} label="Making your voice" text="About 2 min left" />
          <Progress value={3} max={6} tone="green" label="Home" text="3 of 6" />
        </div>
      </Example>
      <Example title="Beside a button" use="Something being made beside its Play button. The bar and its line sit centred on the button together.">
        <div className="bg-app-box flex max-w-lg items-center gap-4 rounded-3xl p-4">
          <Button size="icon-lg" variant="primary" disabled aria-label="Play">
            <Play />
          </Button>
          <Progress value={0.45} label="Making the clip" text="Sentence 1 of 2 · About 10 seconds left" className="min-w-0 flex-1" />
        </div>
      </Example>
      <LeafExample />
      <LoadingExamples />
    </Page>
  );
}

export function Lists() {
  return (
    <Page title="Lists">
      <GroupedCardsExample />
      <RowsWithActionsExample />
    </Page>
  );
}

/** Grouped cards, using Tangi Voice as an example. The play button demonstrates its states without audio. */
function GroupedCardsExample() {
  const [playing, setPlaying] = useState<string>();
  const voices = [
    { id: "amelia", name: "Amelia", sound: "Soft and easy", lang: "en", type: "female", country: "GB", place: "Southern England", cover: 9 },
    { id: "harriet", name: "Harriet", sound: "Low and steady", lang: "en", type: "female", country: "GB", place: "Southern England", cover: 10 },
    { id: "niamh", name: "Niamh", sound: "Light and friendly", lang: "en", type: "female", country: "GB", place: "Derry", cover: 11 },
    { id: "ryan", name: "Ryan", sound: "Dynamic, with real rhythm", lang: "en", type: "male", country: "US", place: "", cover: 0 },
  ];
  const groups = [
    { title: "English · Female", list: voices.filter((v) => v.lang === "en" && v.type === "female") },
    { title: "English · Male", list: voices.filter((v) => v.lang === "en" && v.type === "male") },
  ];
  return (
    <Example title="Grouped cards" use="Items under headings, with a picture and supporting details. Click a picture to preview play and stop; there is no sound.">
      <div className="flex flex-col gap-6">
        {groups.map((group) => (
          <div key={group.title}>
            <h4 className="text-ink-dull mb-2 px-1 text-sm font-semibold">{group.title}</h4>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.list.map((voice) => (
                <div key={voice.id} className="bg-app-box flex min-h-16 items-center gap-3 rounded-3xl py-2.5 pr-3 pl-3">
                  <AvatarPlay src={voiceCover(voice.id, voice.cover)} kind="cover" size={40} label={voice.name} playing={playing === voice.id} onClick={() => setPlaying((current) => current === voice.id ? undefined : voice.id)} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-base font-semibold">{voice.name}</div>
                    <div className="text-ink-dull truncate text-sm">{voice.sound}</div>
                    <div className="text-ink-faint flex min-w-0 items-center gap-1.5 text-sm">
                      <Flag code={voice.country} width={18} corner={(4 * 48) / 18} outline="pale" />
                      <span className="truncate">{voice.type === "female" ? "Female" : "Male"}{voice.place ? ` · ${voice.place}` : ""}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Example>
  );
}

/** Rows with per-item actions, using a script as an example. */
function RowsWithActionsExample() {
  const voices = [
    { value: "ryan", label: "Ryan", avatar: voiceCover("ryan", 0) },
    { value: "aiden", label: "Aiden", avatar: voiceCover("aiden", 1) },
  ];
  const [lines, setLines] = useState([
    { id: "a", voice: "ryan", text: <>Good morning and welcome back to the show. <FeelingPill emoji="😂" word="laugh" /> It's been quite a week.</> },
    { id: "b", voice: "aiden", text: <>It really has. Let's get straight into it.</> },
  ]);
  const [playing, setPlaying] = useState<string>();
  const move = (i: number, by: number) => setLines((l) => { const n = [...l]; [n[i], n[i + by]] = [n[i + by], n[i]]; return n; });
  return (
    <Example
      title="Rows with actions"
      note="The handle shows on hover; other actions are in ⋯."
      use="Items someone writes, orders and plays, like lines in a script."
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

function Confirms() {
  const [asking, setAsking] = useState<"voice" | "history" | "fresh" | null>(null);
  const [models, setModels] = useState(false);
  const close = () => setAsking(null);
  return (
    <Example
      title="Confirm" use="Before anything that can't be undone."
      note="Before anything that can't be undone. Two short lines max: what goes, what stays."
    >
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setAsking("voice")}>
          <Trash /> Delete a voice
        </Button>
        <Button onClick={() => setAsking("history")}>Clear all of history</Button>
        <Button onClick={() => setAsking("fresh")}>Delete all my data</Button>
      </div>
      <ConfirmDialog open={asking === "voice"} title="Delete Blu?" art={<img src={friend("blu")} alt="" width={72} height={72} />} onConfirm={() => {}} onClose={close}>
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
  return (
    <Page title="Dialogs">
      <Confirms />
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
    <Page title="Tooltips">
      <Example title="Icon buttons and cut-off text" use="Icon-only buttons, shortcuts and cut-off text.">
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
      <Example title="Never over an open menu" note="Point at the button, then open its menu: the tip goes away while the menu is open." use="Any button that opens a menu, picker or popover.">
        <Menu label="More" trigger={<Button size="icon" variant="ghost" aria-label="More" title="More"><Icon icon={MoreHorizontalIcon} /></Button>}>
          <MenuItem icon={PencilSimple} onSelect={() => {}}>
            Rename
          </MenuItem>
          <MenuItem icon={Trash} danger onSelect={() => {}}>
            Delete
          </MenuItem>
        </Menu>
      </Example>
    </Page>
  );
}

export function CopyFieldExample() {
  return (
    <Example title="Copy field" note="Shows a value with a copy button." use="A path, a link or a key people paste somewhere else.">
      <CopyField label="path" value="~/Library/Application Support/Tangi Voice" />
    </Example>
  );
}

export function SliderExample() {
  const [level, setLevel] = useState(40);
  return (
    <Example title="Slider" use="An amount where close enough is fine, like reading speed in Tangi Voice.">
      <div className="flex items-center gap-3">
        <Slider value={level} onChange={(e) => setLevel(+e.target.value)} aria-label="Level" />
        <span className="text-ink-dull w-8 text-sm tabular-nums">{level}</span>
      </div>
    </Example>
  );
}


