import { useState, type ReactNode } from "react";
import {
  AppFrame,
  Segmented,
  ArrowClockwise,
  ArrowRight,
  Button,
  Chip,
  ColonMenu,
  Count,
  FEELINGS,
  FeelingPill,
  FeelingsMenu,
  FileAudio,
  Folder,
  Gear,
  ControlPopover,
  FieldPopover,
  MenuPanel,
  MenuRow,
  MenuRowAction,
  MenuTitle,
  PauseLengthField,
  SaidPill,
  Trash,
  pauseLabel,
  LanguageMenu,
  LanguagePicker,
  PickerTrigger,
  PopoverFooter,
  QualityPicker,
  Slider,
  feelingPillHtml,
  pausePillHtml,
  LayoutTile,
  LayoutTiles,
  Laptop,
  Moon,
  Sun,
  Microphone,
  PausePill,
  Picker,
  QualityMenu,
  Rail,
  RailButton,
  RecordingBars,
  ScriptBox,
  SpeakWave,
  StartPill,
  StartPills,
  StoryCard,
  Tangi,
  ThemeTile,
  ThemeTiles,
  UploadSimple,
  VoiceSpark,
  Walkthrough,
  RECORD_TIPS,
  type ColonItem,
  type LayoutKind,
  type RailLook,
} from "@tangi/design/react";
import { Icon, FavouriteIcon, TextFontIcon, TranslateIcon, SmileIcon, HourglassIcon, FileEditIcon, BubbleChatIcon, VolumeLowIcon, Door01Icon, Route01Icon, Timer02Icon } from "@tangi/design/icons";
import { BothThemes, Example, Page, Section } from "../ui";

const Translate = (p: { size?: number }) => <Icon icon={TranslateIcon} {...p} />;
const Smile = (p: { size?: number }) => <Icon icon={SmileIcon} {...p} />;
const Hourglass = (p: { size?: number }) => <Icon icon={HourglassIcon} {...p} />;
const Heart = (p: { size?: number }) => <Icon icon={FavouriteIcon} {...p} />;
const TextFont = (p: { size?: number }) => <Icon icon={TextFontIcon} {...p} />;

function EditablePause() {
  const [seconds, setSeconds] = useState(1.5);
  const [editing, setEditing] = useState(false);
  return (
    <p className="m-0 max-w-2xl text-lg leading-relaxed" data-edit-pause>
      Take a breath here
      <PausePill seconds={seconds} editing={editing} onClick={() => setEditing(true)} onCommit={(s) => (setSeconds(s), setEditing(false))} onCancel={() => setEditing(false)} />
      and carry on. On the wave: <PauseLengthField seconds={0.5} small autoFocus={false} onCommit={() => {}} onCancel={() => {}} />
    </p>
  );
}

// ---------- Pills ----------

export function PillsPage() {
  const [open, setOpen] = useState<string>();
  return (
    <Page title="Pills in text" intro="Small labels, in text and around it.">
      <Example
        title="Pause and feeling pills"
        note="They sit inside the words as one solid piece, in the theme colour."
        use="A tag inside text, like a pause or a laugh."
        avoid="A tag outside text. Use a chip."
        code={`<PausePill seconds={1} onClick={edit} />\n<FeelingPill emoji="😂" word="laugh" onClick={edit} />`}
      >
        <p className="m-0 max-w-2xl text-lg leading-relaxed">
          Welcome back. Today we're looking at three small changes.{" "}
          <PausePill seconds={1} open={open === "pause"} onClick={() => setOpen(open === "pause" ? undefined : "pause")} />{" "}
          They make a big difference
          <FeelingPill emoji="😂" word="laugh" open={open === "laugh"} onClick={() => setOpen(open === "laugh" ? undefined : "laugh")} /> honestly.
        </p>
        <p className="text-ink-dull mt-4 mb-0 text-sm">
          Just the emoji: <FeelingPill emoji="😮‍💨" word="sigh" emojiOnly /> and a still one on a card: <PausePill seconds={0.5} />
        </p>
      </Example>
      <Example
        title="Pills from HTML strings"
        note="An editor that builds its own HTML (a contenteditable box) gets the same pills from pausePillHtml and feelingPillHtml. Left: the components. Right: the strings. Still pills are for text you can't change; the small pause sits on a clip's wave."
        code={`el.innerHTML = \`Hi \${pausePillHtml(1)} there \${feelingPillHtml("laugh", "laugh", "😂")}\`;\n<PausePill seconds={0.5} still /> <PausePill seconds={1} small /> <span className="tg-ltr">4.5 GB</span>`}
      >
        <BothThemes>
          <div className="grid gap-3 text-lg sm:grid-cols-2" data-pill-compare>
            <p className="m-0" data-from="components">
              Hi <PausePill seconds={1} onClick={() => {}} /> there <FeelingPill id="laugh" emoji="😂" word="laugh" onClick={() => {}} /> and <FeelingPill emoji="😮‍💨" word="sigh" emojiOnly onClick={() => {}} /> <PausePill seconds={0} still /> <PausePill seconds={0.5} small />
            </p>
            <p
              className="m-0"
              data-from="html"
              contentEditable
              suppressContentEditableWarning
              dangerouslySetInnerHTML={{
                __html: `Hi ${pausePillHtml(1)} there ${feelingPillHtml("laugh", "laugh", "😂")} and ${feelingPillHtml("sigh", "sigh", "😮‍💨", "emoji")} ${pausePillHtml(0, { still: true })} ${pausePillHtml(0.5, { small: true })}`,
              }}
            />
          </div>
        </BothThemes>
      </Example>
      <Example
        title="Typing a pause length"
        note="Click the pause: it turns into a small field in the pill's look. Enter or clicking away keeps the length, Esc leaves it as it was. If the field floats over the pill instead, mark the pill data-editing to hide it meanwhile."
        use="Any length, not just the ones in the menu."
        code={`<PausePill seconds={s} editing={editing} onClick={() => setEditing(true)}\n  onCommit={(s) => (setS(s), setEditing(false))} onCancel={() => setEditing(false)} />\n<PauseLengthField seconds={0.5} small onCommit={…} onCancel={…} />`}
      >
        <BothThemes>
          <EditablePause />
        </BothThemes>
      </Example>
      <Example
        title="Said your way"
        note="A small label in the pause pill's colours, at 12 px, beside a sentence you changed."
        use="Marking a sentence that's read your way."
        avoid="Tags inside the text. Use a pause or feeling pill."
        code={`<SaidPill>Said your way</SaidPill>`}
      >
        <BothThemes>
          <p className="m-0 text-base" data-said>
            Welcome back to the show. <SaidPill>Said your way</SaidPill>
          </p>
        </BothThemes>
      </Example>
      <Example title="All pills together" note="Pause and feeling pills sit inside text. Chips and counts sit outside it.">
        <BothThemes>
          <div className="flex flex-wrap items-center gap-3">
            <PausePill seconds={1} />
            <FeelingPill emoji="😂" word="laugh" />
            <Chip>Draft</Chip>
            <Chip variant="accent">Today</Chip>
            <Chip tone="green">Done</Chip>
            <Chip variant="outline">Tag</Chip>
            <Count>3/7</Count>
          </div>
        </BothThemes>
      </Example>
    </Page>
  );
}

// ---------- Picture tiles ----------

const THEMES: [string, string][] = [
  ["Tangi", "var(--tangi-accent-bright)"],
  ["Blue", "var(--tangi-blue)"],
  ["Teal", "var(--tangi-teal)"],
  ["Green", "var(--tangi-green)"],
  ["Amber", "var(--tangi-amber)"],
  ["Red", "var(--tangi-red)"],
  ["Pink", "var(--tangi-pink)"],
  ["Purple", "var(--tangi-purple)"],
  ["Cocoa", "var(--tangi-cocoa)"],
  ["Stone", "var(--tangi-stone)"],
];

export function PickTilesPage() {
  const [theme, setTheme] = useState("Tangi");
  const [layout, setLayout] = useState<LayoutKind>("side");
  const [start, setStart] = useState("");
  const [mode, setMode] = useState("System");
  const [colour, setColour] = useState("Tangi");
  return (
    <Page title="Theme & layout tiles" intro="Choices you see before you pick.">
      <Example
        title="Theme tiles"
        note="A tiny window in each theme's colours. The picked one gets the accent ring and a light tick."
        use="Picking a colour theme."
        avoid="Anything that isn't a look. Use a picker."
        code={`<ThemeTiles>\n  <ThemeTile name="Blue" colors={{ strong: "var(--tangi-blue)" }} selected={theme === "blue"} onClick={() => setTheme("blue")} />\n</ThemeTiles>`}
      >
        <ThemeTiles className="max-w-3xl">
          {THEMES.map(([name, strong]) => (
            <ThemeTile key={name} name={name} colors={{ strong }} selected={theme === name} onClick={() => setTheme(name)} />
          ))}
        </ThemeTiles>
      </Example>
      <Example
        title="Layout tiles"
        note="Where the menu sits, drawn small. Every layout shows the same page card."
        use="Picking where the menu sits."
        avoid="Choices you can't draw. Use a segmented control."
        code={`<LayoutTiles>\n  <LayoutTile kind="side" selected={layout === "side"} onClick={() => setLayout("side")} />\n</LayoutTiles>`}
      >
        <BothThemes>
          <LayoutTiles>
            {(["side", "top", "dock", "floatie"] as const).map((k) => (
              <LayoutTile key={k} kind={k} selected={layout === k} onClick={() => setLayout(k)} />
            ))}
          </LayoutTiles>
        </BothThemes>
      </Example>
      <Example
        title="Start pills"
        note="A white pill with a tinted icon well and a short name."
        use="A first step with a few ways in."
        avoid="A normal action. Use a button."
        code={`<StartPills>\n  <StartPill icon={Microphone} label="Record" onClick={record} />\n  <StartPill icon={Laptop} label="System audio" onClick={listen} />\n  <StartPill icon={UploadSimple} label="Upload" onClick={upload} />\n</StartPills>`}
      >
        <StartPills>
          <StartPill icon={Microphone} label="Record" onClick={() => setStart("Record")} />
          <StartPill icon={Laptop} label="System audio" onClick={() => setStart("System audio")} />
          <StartPill icon={UploadSimple} label="Upload" onClick={() => setStart("Upload")} />
        </StartPills>
        <p className="text-ink-dull mt-4 mb-0 text-center text-sm">{start ? `You picked ${start}.` : "Pick one."}</p>
      </Example>
      <Example
        title="Choice pills"
        note="The same pills as a radio group. Theme shows its icon, colour just its dot."
        use="A first run's few choices, one per step."
        avoid="Settings, where there's room for the drawn tiles."
        code={`<StartPills label="Pick your theme.">\n  <StartPill icon={Laptop} label="System" selected={mode === "system"} onClick={…} />\n</StartPills>\n<StartPills label="Pick your colours.">\n  <StartPill swatch={accent} label="Tangi" hideLabel selected={colour === "tangi"} onClick={…} />\n</StartPills>`}
      >
        <BothThemes stack>
          <div className="flex flex-col items-center gap-4">
            <StartPills label="Pick your theme.">
              {([["System", Laptop], ["Light", Sun], ["Dark", Moon]] as const).map(([name, I]) => (
                <StartPill key={name} icon={I} label={name} selected={mode === name} onClick={() => setMode(name)} />
              ))}
            </StartPills>
            <StartPills label="Pick your colours.">
              {THEMES.map(([name, strong]) => (
                <StartPill key={name} swatch={strong} label={name} hideLabel selected={colour === name} onClick={() => setColour(name)} />
              ))}
            </StartPills>
          </div>
        </BothThemes>
      </Example>
    </Page>
  );
}

// ---------- Rail ----------

const PLACES = [
  { id: "speak", label: "Speak", icon: SpeakWave },
  { id: "voices", label: "Voices", icon: VoiceSpark },
  { id: "projects", label: "Projects", icon: Folder },
  { id: "clips", label: "Your clips", icon: FileAudio },
];
const LOOKS: [RailLook, string][] = [
  ["peach", "Peach pill"],
  ["ink", "Ink pill"],
  ["grey", "Soft grey"],
  ["outline", "Outline"],
  ["line", "Line"],
  ["dot", "Dot"],
  ["bold", "Bold only"],
];

function DemoRail({ look, place, setPlace, tall = true }: { look: RailLook; place: string; setPlace: (p: string) => void; tall?: boolean }) {
  return (
    <Rail
      items={PLACES}
      value={place}
      onChange={setPlace}
      look={look}
      logo={<img src="/illustrations/flat/tangerine.svg" alt="" width={40} height={40} />}
      footer={
        <RailButton label="Settings" current={place === "settings"} onClick={() => setPlace("settings")}>
          <Gear size={22} />
        </RailButton>
      }
      style={{ minHeight: tall ? 440 : undefined }}
    />
  );
}

export function RailPage() {
  const [place, setPlace] = useState("speak");
  const [look, setLook] = useState<RailLook>("peach");
  return (
    <Page title="Icon rail" intro="The menu down the left, with icons and their names.">
      <Example
        title="Rail next to the sidebar"
        note="The rail fits four or five places. The sidebar fits more, with longer names."
        use="An app with four or five main places."
        avoid="More places than that. Use the sidebar."
        code={`<Rail\n  items={[{ id: "speak", label: "Speak", icon: SpeakWave }, …]}\n  value={place}\n  onChange={setPlace}\n  look="peach"\n  logo={<img src="/illustrations/flat/tangerine.svg" alt="" width={40} />}\n  footer={<RailButton label="Settings" onClick={openSettings}><Gear size={22} /></RailButton>}\n/>`}
      >
        <div className="flex flex-wrap items-start gap-10">
          <div className="bg-app rounded-2xl">
            <DemoRail look={look} place={place} setPlace={setPlace} />
          </div>
          <nav aria-label="Sidebar" className="flex w-56 flex-col gap-1">
            {[...PLACES, { id: "settings", label: "Settings", icon: Gear }].map(({ id, label, icon: I }) => (
              <a key={id} className="tg-nav-item" aria-current={place === id ? "page" : undefined} onClick={() => setPlace(id)}>
                <I />
                {label}
              </a>
            ))}
          </nav>
          <div className="flex flex-col gap-2">
            <div className="tg-label">Look</div>
            {LOOKS.map(([id, name]) => (
              <label key={id} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="radio" name="rail-look" checked={look === id} onChange={() => setLook(id)} />
                {name}
              </label>
            ))}
          </div>
        </div>
      </Example>
      <Section title="Every look" intro="Peach is the default. The others come from Tangi Voice's design options.">
        <div className="flex flex-wrap gap-4">
          {LOOKS.map(([id, name]) => (
            <div key={id} className="border-app-line flex flex-col items-center rounded-2xl border pb-3">
              <DemoRail look={id} place={place} setPlace={setPlace} tall={false} />
              <span className="text-ink-dull text-xs">{name}</span>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  );
}

// ---------- App frame ----------

const FRAME_LAYOUTS: { value: LayoutKind; label: string }[] = [
  { value: "side", label: "Side" },
  { value: "top", label: "Top" },
  { value: "dock", label: "Dock" },
  { value: "floatie", label: "Floatie" },
];
const FRAME_PLACES = PLACES.map((p, i) => ({ ...p, keys: `mod+${i + 1}`, badge: p.id === "clips" ? 12 : undefined }));
const FRAME_SETTINGS = { id: "settings", label: "Settings", icon: Gear, keys: "mod+," };

export function AppFramePage() {
  const [layout, setLayout] = useState<LayoutKind>("side");
  const [place, setPlace] = useState("speak");
  const name = [...FRAME_PLACES, FRAME_SETTINGS].find((p) => p.id === place)?.label;
  return (
    <Page title="App frame" intro="The whole app around the page: the menu in one of four layouts, and the page beside it.">
      <Example
        title="AppFrame"
        note="The layouts people pick in Settings → Look. The pill slides to the place you pick; the dock tucks to a small tab while you read."
        use="Every Tangi app's main window."
        avoid="Step flows (first run, recording). They have Home and Back instead."
        code={`<AppFrame\n  layout={layout}            // "side" | "top" | "dock" | "floatie"\n  places={[{ id: "speak", label: "Speak", icon: SpeakWave, keys: "mod+1" }, …]}\n  current={tab}\n  onGo={setTab}\n  settings={{ id: "settings", label: "Settings", icon: Gear, keys: "mod+," }}\n  logo={<img src={logo} alt="" />}\n  name="Tangi Voice"\n>\n  <h1 className="tg-page-title">Good morning!</h1>\n</AppFrame>`}
      >
        <div className="mb-4">
          <Segmented label="Layout" showLabel options={FRAME_LAYOUTS} value={layout} onChange={setLayout} />
        </div>
        <BothThemes stack>
          <div className="border-app-line h-[380px] overflow-hidden rounded-2xl border">
            <AppFrame
              layout={layout}
              places={FRAME_PLACES}
              current={place}
              onGo={setPlace}
              settings={FRAME_SETTINGS}
              logo={<img src="/tangi-small.svg" alt="" />}
              name="Tangi Voice"
              dockTuck="always"
            >
              <h1 className="tg-page-title">{place === "speak" ? "Good morning!" : name}</h1>
              <p className="tg-page-subtitle">What would you like to voice today?</p>
              <div className="bg-app-box border-app-line mt-6 h-28 rounded-3xl border" />
            </AppFrame>
          </div>
        </BothThemes>
      </Example>
    </Page>
  );
}

// ---------- Script ----------

const STORY = `Here's a little story about two tangerines.
They have lovely voices but hate recording every time.
Got your own words? Paste them in and read those.
Nobody will be sour about it.

Every week, the tangerines have a team meeting.
They talk about what they learned and what worked.`;

export function ScriptPage() {
  const [text, setText] = useState("Welcome back. Today we're looking at three small changes.");
  const [voice, setVoice] = useState("sepi");
  const [quality, setQuality] = useState("natural");
  const [lang, setLang] = useState("en");
  const [level, setLevel] = useState<number>();
  return (
    <Page title="Script box & recording" intro="Where people write what to say and read it out.">
      <Example
        title="Script box"
        note="A white card with 18 px text and its controls in the footer."
        use="The one place people type what to say."
        avoid="A short answer. Use an input."
        code={`<ScriptBox\n  value={text}\n  onChange={(e) => setText(e.target.value)}\n  footer={<><Picker … /><Picker … /></>}\n  actions={<Button variant="primary">Make clip <ArrowRight /></Button>}\n/>`}
      >
        <ScriptBox
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type what to say"
          aria-label="What to say"
          footer={
            <div className="flex flex-wrap items-center gap-2">
              <Picker label="Voice" title="Your voices" value={voice} onChange={setVoice} options={[{ value: "sepi", label: "Sepi New" }, { value: "pear", label: "Pear" }]} align="start" />
              <Picker label="Quality" value={quality} onChange={setQuality} options={[{ value: "quick", label: "Quick" }, { value: "natural", label: "Natural" }, { value: "feelings", label: "Feelings" }]} align="start" />
              <Picker label="Language" value={lang} onChange={setLang} options={[{ value: "en", label: "English" }, { value: "fa", label: "Persian" }]} align="start" />
            </div>
          }
          actions={
            <>
              <Button size="icon-lg" aria-label="Add a feeling" title="Add a feeling">
                <Smile />
              </Button>
              <Button size="icon-lg" aria-label="Add a pause" title="Add a pause">
                <Hourglass />
              </Button>
              <Button variant="primary">
                Make clip <ArrowRight />
              </Button>
            </>
          }
        />
      </Example>
      <Example
        title="Story card"
        note="Centred lines on a soft sunken card. The tangerines sit on its top edge."
        use="A script someone reads out loud."
        avoid="Normal text. Use a card."
        code={`<StoryCard art={<Tangi height={90} />} action={<Button size="icon" variant="ghost" aria-label="Script language"><Translate /></Button>}>\n  {script}\n</StoryCard>`}
      >
        <div className="mx-auto max-w-2xl pt-14">
          <StoryCard
            art={<Tangi height={90} followPointer={false} />}
            action={
              <Button size="icon" variant="ghost" aria-label="Script language" title="Script language">
                <Translate />
              </Button>
            }
          >
            {STORY}
          </StoryCard>
        </div>
      </Example>
      <Example
        title="Recording bars"
        note="Seven tangerine bars move with the mic. Stop recording is the normal primary button."
        use="While the mic is recording."
        avoid="Playing audio back. Use the waveform."
        code={`<RecordingBars level={micLevel} onCancel={cancel} onStop={stop} />`}
      >
        <RecordingBars level={level} onCancel={() => setLevel(undefined)} onStop={() => setLevel(undefined)} />
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <span className="text-ink-dull">Level</span>
          <input type="range" min={0} max={1} step={0.01} value={level ?? 0} onChange={(e) => setLevel(+e.target.value)} aria-label="Mic level" />
          <Button size="sm" variant="ghost" onClick={() => setLevel(undefined)}>
            Idle
          </Button>
        </div>
      </Example>
    </Page>
  );
}

// ---------- Rich menus ----------

const LANGUAGES = [
  { id: "en", name: "English" },
  { id: "zh", name: "Chinese", native: "中文" },
  { id: "ja", name: "Japanese", native: "日本語" },
  { id: "es", name: "Spanish", native: "Español" },
  { id: "fr", name: "French", native: "français" },
  { id: "de", name: "German", native: "Deutsch" },
  { id: "fa", name: "Persian", native: "فارسی" },
  { id: "ru", name: "Russian", native: "Русский" },
];
const QUALITIES = [
  { id: "quick", title: "Quick", hint: "Smaller models. For Macs under 16 GB." },
  { id: "natural", title: "Natural", hint: "Bigger models. For 16 GB Macs and up." },
  { id: "feelings", title: "Feelings", hint: "For expressing emotions." },
];
const MODELS = {
  quick: [{ id: "kokoro", name: "Kokoro", by: "hexgrad", size: "0.3 GB", about: "Fast and clear. English and a few more." }],
  natural: [{ id: "qwen", name: "Qwen3 TTS", by: "Alibaba", size: "3.4 GB", about: "Very natural. 10 languages." }],
  feelings: [
    { id: "turbo", name: "Chatterbox Turbo", by: "Resemble AI", size: "3.0 GB", about: "Laughs, sighs and more. English only." },
    { id: "omni", name: "OmniVoice", by: "k2-fsa", size: "1.6 GB", about: "Laughs and sighs. 646 languages.", personal: true },
    { id: "fish", name: "Fish Audio S2 Pro", by: "Fish Audio", size: "6.7 GB", about: "Laughs and whispers. 80+ languages.", personal: true },
  ],
};
const feeling = (id: string) => FEELINGS.find((f) => f.id === id)!;

const FLAGS: Record<string, string> = { en: "🇬🇧", zh: "🇨🇳", ja: "🇯🇵", es: "🇪🇸", fr: "🇫🇷", de: "🇩🇪", fa: "🇮🇷", ru: "🇷🇺" };
const ALL_LANGUAGES = [
  ...LANGUAGES,
  { id: "it", name: "Italian", native: "italiano" },
  { id: "kab", name: "Kabyle", native: "Taqbaylit" },
  { id: "eo", name: "Esperanto" },
  { id: "hi", name: "Hindi", native: "हिन्दी" },
  { id: "ar", name: "Arabic", native: "العربية" },
].map((l) => ({ ...l, media: FLAGS[l.id], nativeLang: l.id, aliases: l.id === "fa" ? ["Farsi"] : undefined }));
const FEATURED = ["en", "zh", "hi", "es", "fr", "ar", "ru", "ja", "de", "fa"];

const PICKER_QUALITIES = [
  {
    id: "quick",
    title: "Quick",
    hint: "Smaller models. For Macs under 16 GB.",
    models: MODELS.quick,
    modelGroups: [{ options: MODELS.quick }, { title: "Coming soon", disabled: true, options: [{ id: "spark", name: "Spark-TTS 0.5B", by: "SparkAudio", size: "2.9 GB", about: "English and Chinese." }] }],
  },
  { id: "natural", title: "Natural", hint: "Bigger models. For 16 GB Macs and up.", cost: "3.4 GB download the first time", models: MODELS.natural },
  { id: "feelings", title: "Feelings", hint: "For expressing emotions.", disabled: true, disabledReason: "Kokoro voices can't laugh yet. Pick another voice.", models: MODELS.feelings, modelsTitle: "Models that support feelings" },
];

function PickersInText() {
  const [quality, setQuality] = useState("natural");
  const [model, setModel] = useState("qwen");
  const [lang, setLang] = useState("fa");
  const pick = (q: string, m?: string) => (setQuality(q), m && setModel(m));
  const common = { options: PICKER_QUALITIES, value: quality, model, onPick: pick };
  return (
    <>
      <Example
        title="Quality picker"
        note="The pill opens the Quality menu. Pointing at a row opens its models beside it; the picked row shows the tick, the others a ›. A disabled row says why in place of its hint."
        use="Picking a quality and, one level in, the model."
        code={`<QualityPicker options={qualities} value={q} model={m} onPick={(q, m) => …} tooltip={hint} />\n<QualityPicker variant="field" … />\n<QualityPicker size="sm" prefix="Quality" variant="secondary" … />`}
      >
        <div className="flex flex-wrap items-center gap-6">
          <QualityPicker {...common} tooltip={PICKER_QUALITIES.find((q) => q.id === quality)?.hint} />
          <div className="w-72">
            <QualityPicker {...common} variant="field" />
          </div>
          <QualityPicker {...common} variant="secondary" size="sm" prefix="Quality" />
        </div>
      </Example>
      <Example
        title="Language picker"
        note="Opens on the pick, in the middle of the list. Before searching it shows the most-spoken languages; a search looks through all of them. Flags keep their room on every row."
        use="A language from a long list."
        code={`<LanguagePicker languages={languages} featured={mostSpoken} value={lang} onPick={setLang}\n  tooltip="Tangi heard this language in your text"\n  footer={(close) => <PopoverFooter primary note="This voice was recorded in English." icon={<VoiceSpark />} label="Record in Persian" onClick={close} />} />`}
      >
        <LanguagePicker
          languages={ALL_LANGUAGES}
          featured={FEATURED}
          value={lang}
          onPick={setLang}
          tooltip="Tangi heard this language in your text"
          footer={(close) => <PopoverFooter primary note="This voice was recorded in English." icon={<VoiceSpark />} label={`Record in ${ALL_LANGUAGES.find((l) => l.id === lang)?.name}`} onClick={close} />}
        />
      </Example>
    </>
  );
}

function SpeedExample() {
  const [speed, setSpeed] = useState(1);
  return (
    <Example
      title="Control popover"
      note="One setting behind a pill: its name and value on top, the control under them, one action at the bottom. The chip has no caret (caret={false}): it opens a control, not a list."
      use="A setting that needs more than a click: speed, pitch."
      code={`<ControlPopover label="Speed" value={\`\${speed.toFixed(2)}×\`}\n  trigger={<PickerTrigger variant="secondary" size="sm" prefix="Speed" caret={false} value={…} />}\n  footer={{ label: "Make it again", icon: <ArrowClockwise />, onClick: remake }}>\n  <Slider … />\n</ControlPopover>`}
    >
      <ControlPopover
        label="Speed"
        value={`${speed.toFixed(2)}×`}
        trigger={({ open }) => <PickerTrigger variant="secondary" size="sm" prefix="Speed" caret={false} open={open} value={`${speed.toFixed(2)}×`} />}
        footer={{ note: "The clip keeps its speed until you make it again.", label: "Make it again", icon: <ArrowClockwise />, onClick: () => {} }}
      >
        <Slider value={speed * 100} min={50} max={200} step={5} onChange={(e) => setSpeed(+e.target.value / 100)} aria-label="Speed" style={{ width: "100%" }} />
      </ControlPopover>
    </Example>
  );
}
const LOVED = ["Welcome back to the show.", "Thanks for listening, see you next week.", "Let's get into it.", "That's all for today."];

function FieldPopoverExample() {
  const [loved, setLoved] = useState(LOVED);
  const [words] = useState([
    ["Tangi", "TAN-ghee"],
    ["Sepideh", "seh-pee-DEH"],
  ]);
  return (
    <Example
      title="Field popover"
      note="A form field that opens any content under it, as wide as the field and capped to the room on its side. Arrow keys move between rows; a row's own delete button doesn't pick it."
      use="A list or form behind one line of a panel: loved sentences, pronunciations."
      avoid="Picking one of many. Use a picker."
      code={`<FieldPopover label="Loved sentences" icon={<Heart />} value={\`\${loved.length} sentences\`} minWidth={320}>\n  {(close) => loved.map((t) => (\n    <MenuRow key={t} role="menuitem" onClick={() => (use(t), close())}\n      action={<MenuRowAction label="Remove" onClick={() => remove(t)}><Trash /></MenuRowAction>}>{t}</MenuRow>\n  ))}\n</FieldPopover>`}
    >
      <div className="grid max-w-xs gap-4" data-field-popover>
        <div>
          <span className="mb-2 block text-sm font-medium">Loved sentences</span>
          <FieldPopover label="Loved sentences" icon={<Heart size={18} />} value={`${loved.length} sentences`} minWidth={320} title="Tap one to use it">
            {(close) =>
              loved.length ? (
                <div role="menu" aria-label="Loved sentences">
                  {loved.map((t) => (
                    <MenuRow key={t} role="menuitem" onClick={close} action={<MenuRowAction label="Remove" onClick={() => setLoved((l) => l.filter((x) => x !== t))}><Trash /></MenuRowAction>}>
                      {t}
                    </MenuRow>
                  ))}
                </div>
              ) : (
                <p className="tg-menu__empty">Nothing loved yet.</p>
              )
            }
          </FieldPopover>
        </div>
        <div>
          <span className="mb-2 block text-sm font-medium">Pronunciations</span>
          <FieldPopover label="Pronunciations" icon={<TextFont size={18} />} value={`${words.length} words`} size="sm">
            {words.map(([w, say]) => (
              <MenuRow key={w} role="menuitem" meta={say} action={<MenuRowAction label={`Remove ${w}`}><Trash /></MenuRowAction>}>
                {w}
              </MenuRow>
            ))}
          </FieldPopover>
        </div>
      </div>
    </Example>
  );
}

const PAUSES = [0.25, 0.5, 1, 1.5, 2];

function RowActionExample() {
  const [pick, setPick] = useState(1);
  return (
    <Example
      title="Rows with their own button"
      note="A MenuRow's action sits before the Picked mark. Clicking it doesn't pick the row; Up, Down, Home and End move between rows, Enter or Space picks."
      use="A quiet delete or edit on one row."
      code={`<MenuRow selected={on} onClick={() => pick(s)}\n  action={on && <MenuRowAction label="Remove pause" onClick={remove}><Trash /></MenuRowAction>}>\n  {pauseLabel(s)}\n</MenuRow>`}
    >
      <Stage>
        <MenuPanel aria-label="Pause after sentence 3" data-row-action>
          <MenuTitle>Pause after sentence 3</MenuTitle>
          {PAUSES.map((s) => (
            <MenuRow key={s} selected={s === pick} onClick={() => setPick(s)} action={s === pick ? <MenuRowAction label="Remove pause" onClick={() => setPick(0)}><Trash /></MenuRowAction> : undefined}>
              {pauseLabel(s)}
            </MenuRow>
          ))}
        </MenuPanel>
      </Stage>
    </Example>
  );
}

const COLON: ColonItem[] = [
  { kind: "feeling", feeling: feeling("sigh") },
  { kind: "feeling", feeling: feeling("shush") },
  { kind: "feeling", feeling: feeling("sniff") },
  { kind: "pause", seconds: 0.5 },
  { kind: "pause", seconds: 1 },
];

function Stage({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-start gap-6">{children}</div>;
}

export function RichMenusPage() {
  const [feelingId, setFeelingId] = useState("laugh");
  const [active, setActive] = useState(0);
  const [quality, setQuality] = useState("feelings");
  const [open, setOpen] = useState("feelings");
  const [model, setModel] = useState("turbo");
  const [lang, setLang] = useState("en");
  return (
    <Page title="Menus with pictures" intro="Menus with a title and an emoji, icon or picture on each row.">
      <Example
        title="Feelings menu"
        note="An 18 px emoji on each row. The pick is the picker's tint and tick."
        use="Adding or changing a feeling."
        avoid="Actions. Use a normal menu."
        code={`<FeelingsMenu value={feeling} onPick={setFeeling} onRemove={removeFeeling} />`}
      >
        <Stage>
          <FeelingsMenu value={feelingId} onPick={setFeelingId} onRemove={() => setFeelingId("")} />
        </Stage>
      </Example>
      <Example
        title="Colon menu"
        note="Opens on a colon that starts a word, so 10:30 never opens it."
        use="Quick inserts while typing."
        avoid="Anything that changes more than the text."
        code={`<ColonMenu items={matches} active={active} onActive={setActive} onPick={insert} />`}
      >
        <Stage>
          <ColonMenu items={COLON} active={active} onActive={setActive} onPick={() => {}} />
        </Stage>
      </Example>
      <Example
        title="Quality menu with models"
        note="Each row opens the models it can use. Models free for personal use only carry a small chip."
        use="Picking an option and, one level in, how it's made."
        avoid="A single list. Use a picker."
        code={`<QualityMenu\n  options={qualities} value={quality} open={open} onOpen={setOpen}\n  models={modelsFor(open)} model={model} onPickModel={pick}\n  modelsTitle="Models that support feelings"\n/>`}
      >
        <div className="min-h-[480px]">
        <QualityMenu
          options={QUALITIES}
          value={quality}
          open={open}
          onOpen={setOpen}
          models={MODELS[open as keyof typeof MODELS]}
          model={quality === open ? model : undefined}
          onPickModel={(m) => (setQuality(open), setModel(m))}
          modelsTitle={open === "feelings" ? "Models that support feelings" : `${QUALITIES.find((q) => q.id === open)?.title} models`}
        />
        </div>
      </Example>
      <RowActionExample />
      <PickersInText />
      <SpeedExample />
      <FieldPopoverExample />
      <Example
        title="Language menu"
        note="Search on top and each language's own name under it."
        use="A long list people search."
        avoid="A short list. Use a picker."
        code={`<LanguageMenu languages={languages} value={lang} onPick={setLang} />`}
      >
        <Stage>
          <LanguageMenu languages={LANGUAGES} value={lang} onPick={setLang} placeholder="Find a language (646)" maxHeight={300} />
        </Stage>
      </Example>
    </Page>
  );
}

// ---------- Walkthrough ----------


export function WalkthroughPage() {
  const [hide, setHide] = useState(false);
  const [showing, setShowing] = useState(false);
  const [step, setStep] = useState("");
  return (
    <Page title="Walkthrough" intro="The first-run flow: a way in, a few tips, then the script.">
      <Example
        title="1. Pick a way in"
        note="Start pills for the first step."
        use="A first step with a few ways in."
        avoid="A normal action. Use a button."
      >
        <StartPills>
          <StartPill icon={Microphone} label="Record" onClick={() => (setStep("Record"), setShowing(true))} />
          <StartPill icon={Laptop} label="System audio" onClick={() => setStep("System audio")} />
          <StartPill icon={UploadSimple} label="Upload" onClick={() => setStep("Upload")} />
        </StartPills>
        <p className="text-ink-dull mt-4 mb-0 text-center text-sm">{step ? `You picked ${step}.` : "Record opens the tips."}</p>
      </Example>
      <Example
        title="2. Before you start"
        note="Six short tips, each with an ink doodle and one touch in the theme colour, in hand-drawn boxes. Break each tip's lines by hand."
        use="Before a first recording."
        avoid="Steps people must follow. Put those on the page itself."
        code={`<Walkthrough tips={RECORD_TIPS} hide={hide} onHide={setHide} onDone={start} />\n// your own: { art: <TipDoodle name="friend" />, lines: ["Talk like you're", "telling a friend."] }`}
      >
        <div className="flex justify-center">
          <Walkthrough inline tips={RECORD_TIPS} hide={hide} onHide={setHide} onDone={() => setShowing(true)} />
        </div>
        <div className="mt-4 flex justify-center">
          <Button onClick={() => setShowing(true)}>Open it as a dialog</Button>
        </div>
        {showing && <Walkthrough tips={RECORD_TIPS} hide={hide} onHide={setHide} onDone={() => setShowing(false)} />}
      </Example>
      <Example title="3. Read the script" note="The story card, with the tangerines on top." use="A script someone reads out loud." avoid="Normal text. Use a card.">
        <div className="mx-auto max-w-2xl pt-14">
          <StoryCard art={<Tangi height={90} followPointer={false} />}>{STORY}</StoryCard>
        </div>
      </Example>
    </Page>
  );
}
