import { useEffect, useRef, useState, type ReactNode } from "react";
import { Flag } from "tangi-flags";
import {
  AppFrame,
  Segmented,
  PersonalUse,
  voiceCover,
  FlagLine,
  PickTile,
  PickTiles,
  FRIENDS,
  Copy,
  ArrowRight,
  Button,
  PageHeader,
  Plus,
  Chip,
  ColonMenu,
  FEELINGS,
  FeelingPill,
  FileAudio,
  Folder,
  Gear,
  MenuPanel,
  MenuRow,
  MenuRowAction,
  MenuTitle,
  SearchField,
  PauseLengthField,
  SaidPill,
  Trash,
  pauseLabel,
  LanguageMenu,
  PopoverFooter,
  QualityMenu,
  type FlyoutAlign,
  feelingPillHtml,
  pausePillHtml,
  LayoutTile,
  LayoutTiles,
  Laptop,
  Moon,
  Sun,
  PausePill,
  Picker,
  ScriptBox,
  SiteEnd,
  SpeakWave,
  StartPill,
  StartPills,
  TangiCard,
  Tangi,
  ThemeTile,
  ThemeTiles,
  VoiceSpark,
  Walkthrough,
  RECORD_TIPS,
  FirstRun,
  Splash,
  Welcome,
  SketchCard,
  SketchLine,
  SketchPage,
  House,
  MagnifyingGlass,
  Clock,
  UploadSimple,
  Sparkle,
  type AppPlace,
  type FirstRunPicks,
  type ColonItem,
  type LayoutKind,
} from "@tangi/design/react";
import { Icon, FavouriteIcon, TextFontIcon, TranslateIcon, SmileIcon, HourglassIcon, FileEditIcon, BubbleChatIcon, VolumeLowIcon, Door01Icon, Route01Icon, Timer02Icon } from "@tangi/design/icons";
import { BothThemes, Example, Page, Section } from "../ui";
import footerTangerine from "../../../assets/illustrations/tangi-studio/footer/footer-tangerine-15d.webp";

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
    <Page title="Pills in text">
      <Example
        title="Pause and feeling pills"
        note="They sit inside the words as one solid piece, in the theme colour."
        use="A pill inside text, like a pause or a laugh."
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
      >
        <BothThemes>
          <EditablePause />
        </BothThemes>
      </Example>
      <Example title="All pills together" note="Pause, feeling and ‘Said your way’ pills sit inside text. Chips sit outside it.">
        <BothThemes>
          <div className="flex flex-wrap items-center gap-3">
            <PausePill seconds={1} />
            <FeelingPill emoji="😂" word="laugh" />
            <SaidPill>Said your way</SaidPill>
            <Chip>Draft</Chip>
            <Chip variant="accent">Today</Chip>
            <Chip tone="green">Done</Chip>
            <Chip variant="outline">Tag</Chip>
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
  const [mode, setMode] = useState("System");
  const [colour, setColour] = useState("Tangi");
  const [flagStyle, setFlagStyle] = useState("Pale");
  return (
    <Page title="Big choices">
      <Example title="Theme tiles" use="Picking a colour theme.">
        <ThemeTiles>
          {THEMES.map(([name, strong]) => (
            <ThemeTile key={name} name={name} colors={{ strong }} selected={theme === name} onClick={() => setTheme(name)} />
          ))}
        </ThemeTiles>
      </Example>
      <Example title="Layout tiles" use="Picking where the menu sits.">
        <LayoutTiles>
          {(["side", "top", "dock", "floatie"] as const).map((k) => (
            <LayoutTile key={k} kind={k} selected={layout === k} onClick={() => setLayout(k)} />
          ))}
        </LayoutTiles>
      </Example>
      <Example title="Picture tiles" use="One of a few looks, where a small picture shows the difference: flag styles, card styles.">
        <PickTiles label="Flag style">
          {(["Outline", "Pale", "None"] as const).map((o) => (
            <PickTile key={o} name={o} selected={flagStyle === o} onClick={() => setFlagStyle(o)}>
              {["IR", "NL", "CA"].map((c) => (
                <Flag key={c} code={c} width={30} corner={(4 * 48) / 30} outline={o === "Outline" ? "all" : o === "Pale" ? "pale" : "none"} />
              ))}
            </PickTile>
          ))}
        </PickTiles>
      </Example>
      <Example title="Choice pills" use="One choice per step in a first run.">
        <div className="flex flex-col items-start gap-4">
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
// ---------- App frame ----------

const FRAME_LAYOUTS: { value: LayoutKind; label: string }[] = [
  { value: "side", label: "Side" },
  { value: "top", label: "Top" },
  { value: "dock", label: "Dock" },
  { value: "floatie", label: "Floatie" },
];
const FRAME_PLACES = PLACES.map((p, i) => ({ ...p, keys: `mod+${i + 1}`, badge: p.id === "clips" ? 12 : undefined }));
const FRAME_SETTINGS = { id: "settings", label: "Settings", icon: Gear, keys: "mod+," };

/** Renders SiteEnd at its real 1280 px desktop website proportion, scaled to fit the showcase card cleanly. */
function LandingFooterPreview() {
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / 1280));
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const stageHeight = 343;
  return (
    <div ref={host} className="ds-site-footer-preview pt-6">
      <div style={{ height: Math.round(stageHeight * scale), position: "relative" }}>
        <div style={{ width: 1280, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <SiteEnd
            art={footerTangerine}
            stageClassName="ds-site-footer-stage"
            place="even"
            line="columns"
            links={[
              { id: "footer-github", name: "GitHub", line: "See all our apps and source code.", onClick: () => {} },
              { id: "footer-supporters", name: "Tangi supporters", line: "Want to be part of what we make next?", onClick: () => {} },
              { id: "footer-newsletter", name: "Newsletter", line: "Only when something ships.", onClick: () => {} },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/** Navigation (decided Dec 6): the page header, then the app frame in its four layouts. Nothing else. */
export function AppFramePage() {
  const [layout, setLayout] = useState<LayoutKind>("side");
  const [place, setPlace] = useState("speak");
  const name = [...FRAME_PLACES, FRAME_SETTINGS].find((p) => p.id === place)?.label;
  return (
    <Page title="Navigation">
      <Example title="Page header" use="The top of a page: its title, one line under it and its main action.">
        <PageHeader title="Voices" description="Your voices and a few to start with." actions={<Button variant="primary"><Plus /> New voice</Button>} />
      </Example>
      <Example
        title="Side, top, dock and floatie"
        note="People pick one in Settings → Look. The pill slides to the place you pick; the dock tucks to a small tab while you read."
        use="Every Tangi app's main window."
        actions={<Segmented label="Layout" options={FRAME_LAYOUTS} value={layout} onChange={setLayout} />}
      >
        <BothThemes stack>
          <div className="border-app-line h-[380px] overflow-hidden rounded-2xl border">
            <AppFrame
              layout={layout}
              places={FRAME_PLACES}
              current={place}
              onGo={setPlace}
              settings={FRAME_SETTINGS}
              dockTuck="always"
            >
              <h1 className="tg-page-title">{place === "speak" ? "Good morning!" : name}</h1>
              <p className="tg-page-subtitle">What would you like to voice today?</p>
              <div className="bg-app-box border-app-line mt-6 h-28 rounded-3xl border" />
            </AppFrame>
          </div>
        </BothThemes>
      </Example>
      <Example title="Landing page footer" use="The footer we use across all our landing pages." pad={false}>
        <LandingFooterPreview />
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

/** Typing what to say: lives with the text fields. */
export function ScriptBoxExample() {
  const [text, setText] = useState("Welcome back. Today we're looking at three small changes.");
  const [voice, setVoice] = useState("sepi");
  const [quality, setQuality] = useState("natural");
  const [lang, setLang] = useState("en");
  return (
      <Example
        title="Script box"
        note="A white card with 18 px text and its controls in the footer."
        use="The one place people type what to say."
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
  );
}

/** A script someone reads out loud: lives with the cards. */
export function TangiCardExample() {
  return (
      <Example title="Card with Tangi on top" use="Tangi (or any art) sitting on the card's top edge. The words are centred.">
        <div className="mx-auto max-w-2xl">
          <TangiCard
            art={<Tangi height={84} followPointer={false} />}
            action={
              <Button size="icon" variant="ghost" aria-label="Script language" title="Script language">
                <Translate />
              </Button>
            }
          >
            {STORY}
          </TangiCard>
        </div>
      </Example>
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
const MODELS = {
  quick: [{ id: "kokoro", name: "Kokoro", by: "hexgrad", size: "0.3 GB", about: "Fast and clear. English and a few more." }],
  natural: [{ id: "qwen", name: "Qwen3 TTS", by: "Alibaba", size: "3.4 GB", about: "Very natural. 10 languages." }],
  feelings: [
    { id: "turbo", name: "Chatterbox Turbo", by: "Resemble AI", size: "3.0 GB", about: "Laughs, sighs and more. English only." },
    { id: "omni", name: "OmniVoice", by: "k2-fsa", size: "1.6 GB", about: "Laughs and sighs. 646 languages.", personal: true },
    { id: "fish", name: "Fish Audio S2 Pro", by: "Fish Audio", size: "6.7 GB", about: "Laughs and whispers. 80+ languages.", personal: true },
    { id: "voxcpm", name: "VoxCPM2", by: "OpenBMB", size: "5.0 GB", about: "Laughs and sighs. 30 languages." },
  ],
};
const feeling = (id: string) => FEELINGS.find((f) => f.id === id)!;

/** The flags Tangi Voice uses (Tangi Flags, the country with the most speakers), at the menu's 18 px with the pale outline. */
const COUNTRY: Record<string, string> = { en: "US", zh: "CN", ja: "JP", es: "MX", fr: "FR", de: "DE", fa: "IR", ru: "RU", hi: "IN", ar: "EG", it: "IT" };
export const FLAGS: Record<string, ReactNode> = Object.fromEntries(Object.entries(COUNTRY).map(([id, c]) => [id, <Flag key={id} code={c} width={18} corner={(4 * 48) / 18} outline="pale" />]));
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
  },
  { id: "natural", title: "Natural", hint: "Bigger models. For 16 GB Macs and up.", cost: "3.4 GB download the first time", models: MODELS.natural },
  { id: "feelings", title: "Feelings", hint: "For expressing emotions.", disabled: true, disabledReason: "Kokoro voices can't laugh yet.", modelGroups: [
      { title: "Recommended", options: MODELS.feelings.slice(0, 1) },
      { title: "Other models", foldable: true, options: MODELS.feelings.slice(1) },
    ] },
];

const PAUSES = [0.25, 0.5, 1, 1.5, 2];

function RowActionExample() {
  const [pick, setPick] = useState(1);
  return (
    <Example
      title="Something at the end of a row"
      use="A button (delete, edit) or a mark with a tip (free for personal use), before the tick. Both quiet, same size."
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
        <MenuPanel aria-label="Models">
          <MenuTitle>Models</MenuTitle>
          <MenuRow>Chatterbox Turbo</MenuRow>
          <MenuRow selected action={<PersonalUse />}>OmniVoice</MenuRow>
          <MenuRow action={<PersonalUse />}>Fish Audio S2 Pro</MenuRow>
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


/** The Quality menu shown open, Feelings and its models picked. */
const OPEN_QUALITIES = PICKER_QUALITIES.map((q) => (q.id === "feelings" ? { ...q, disabled: false, disabledReason: undefined } : q));

/** A picture before a row's words, each a real menu to open: an icon, emoji or flag in an 18 px box, faces at 28 px
 *  everywhere (decided Dec 5). */
function PicturesInRows() {
  const [feel, setFeel] = useState("laugh");
  const [lang, setLang] = useState("en");
  const [one, setOne] = useState("tangi");
  const [two, setTwo] = useState("ryan");
  const [small, setSmall] = useState("tangi");
  const friend = (id: string) => FRIENDS.find((f) => f.id === id)!;
  const faces = ["tangi", "pom", "blu", "berry"].map((id) => ({ value: id, label: friend(id).name, avatar: friend(id).url }));
  const ai = [
    { value: "ryan", label: "Ryan", avatar: voiceCover("ryan", 0), description: <FlagLine flag={FLAGS.en}>Dynamic, with real rhythm</FlagLine> },
    { value: "dylan", label: "Dylan", avatar: voiceCover("dylan", 5), description: <FlagLine flag={FLAGS.zh}>Young and natural · Beijing</FlagLine> },
    { value: "vivian", label: "Vivian", avatar: voiceCover("vivian", 3), description: <FlagLine flag={FLAGS.zh}>Bright, with a little edge</FlagLine> },
  ];
  const cols: { name: string; px: number; picker: ReactNode }[] = [
    {
      name: "Icon or emoji",
      px: 18,
      picker: <Picker label="Feeling" variant="outline" align="start" value={feel} onChange={setFeel} options={FEELINGS.slice(0, 5).map((f) => ({ value: f.id, label: f.name, icon: <span>{f.emoji}</span> }))} />,
    },
    {
      name: "Flag",
      px: 18,
      picker: <Picker label="Language" variant="outline" align="start" value={lang} onChange={setLang} options={LANGUAGES.slice(0, 5).map((l) => ({ value: l.id, label: l.name, icon: FLAGS[l.id] }))} />,
    },
    { name: "Face, one line", px: 28, picker: <Picker label="Voice" variant="outline" align="start" value={one} onChange={setOne} options={faces} /> },
    { name: "Face, two lines", px: 28, picker: <Picker label="Voice" variant="outline" align="start" value={two} onChange={setTwo} options={ai} /> },
    { name: "Face, small picker", px: 28, picker: <Picker label="Voice" size="sm" align="start" value={small} onChange={setSmall} options={faces} /> },
  ];
  return (
    <Example
      title="Pictures at the start of a row"
      use="An icon, emoji, flag or face before the words. Icons, emoji and flags are 18 px, faces 28 px in every menu."
    >
      <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
        {cols.map((c) => (
          <div key={c.name} className="flex flex-col items-start gap-2">
            <div className="flex h-10 items-center">{c.picker}</div>
            <span className="text-ink-dull text-xs">
              {c.name} · {c.px}
            </span>
          </div>
        ))}
      </div>
    </Example>
  );
}

/** As tall as the menus drawn inside it, the second level included, so the example has no empty room under it and
 *  grows when a folded group opens. */
function FitsMenus({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const fit = () => {
      const top = el.getBoundingClientRect().top;
      const bottom = Math.max(0, ...[...el.querySelectorAll(".tg-menu, .tg-menu-panel, .tg-popover")].map((m) => m.getBoundingClientRect().bottom - top));
      setHeight(Math.ceil(bottom) + 8);
    };
    const watch = new MutationObserver(() => requestAnimationFrame(fit));
    watch.observe(el, { subtree: true, childList: true, attributes: true });
    const sizes = new ResizeObserver(fit);
    sizes.observe(el);
    fit();
    return () => (watch.disconnect(), sizes.disconnect());
  }, []);
  return (
    <div ref={area} style={{ minHeight: height }}>
      {children}
    </div>
  );
}

export function RichMenusPage() {
  const [active, setActive] = useState(0);
  const [quality, setQuality] = useState("feelings");
  const [model, setModel] = useState("turbo");
  const [lang, setLang] = useState("fa");
  const [openRow, setOpenRow] = useState("feelings");
  const flyoutAlign: FlyoutAlign = "top";
  return (
    <Page title="Inside a menu">
      <PicturesInRows />
      <Example title="Rows in groups" use="Short titles split the rows into groups.">
        <Stage>
          <ColonMenu items={COLON} active={active} onActive={setActive} onPick={() => {}} />
        </Stage>
      </Example>
      <Example
        title="Two lines, three lines and a second level"
        use="A second line says what it's for, a third adds a detail. Pointing at a row opens a second menu beside it."
        note="The picked row shows the tick, the others a ›. A row that can't be picked says why in place of its second line."
      >
        <FitsMenus>
          <QualityMenu
            options={OPEN_QUALITIES}
            value={quality}
            open={openRow}
            onOpen={setOpenRow}
            flyoutAlign={flyoutAlign}
            model={model}
            onPickModel={(m, q) => (setQuality(q), setModel(m))}
          />
        </FitsMenus>
      </Example>
      <RowActionExample />
      <Example
        title="Search on top"
        use="A long list people search."
        note="Opens on the pick. Before searching it shows the most-spoken languages; a search looks through all of them. One action can sit at the bottom."
      >
        <LanguageMenu
          languages={ALL_LANGUAGES}
          featured={FEATURED}
          value={lang}
          onPick={setLang}
          placeholder="Find a language"
          maxHeight={360}
          footer={() => <PopoverFooter primary note="This voice speaks English." icon={<VoiceSpark />} label={`Record in ${ALL_LANGUAGES.find((l) => l.id === lang)?.name}`} onClick={() => {}} />}
        />
      </Example>
    </Page>
  );
}

// ---------- Walkthrough ----------

const RUN_PLACES: AppPlace[] = [
  { id: "home", label: "Home", icon: House },
  { id: "search", label: "Search", icon: MagnifyingGlass },
  { id: "projects", label: "Projects", icon: Folder },
  { id: "recent", label: "Recent", icon: Clock },
];
const RUN_SETTINGS: AppPlace = { id: "settings", label: "Settings", icon: Gear };

/** A page drawn with shapes: Projects as a grid of cards, the rest as the default page. */
const runPage = (p: AppPlace) =>
  p.id === "projects" ? (
    <SketchPage title={p.label}>
      <div className="grid grid-cols-4 gap-2">
        {[70, 52, 80, 60, 64, 48, 74, 56].map((w, i) => (
          <SketchCard key={i} className="flex flex-col items-center gap-1.5 !p-2">
            <span className="size-5 rounded-full" style={{ background: i % 2 ? "var(--tangi-accent-faint)" : "var(--tangi-accent)" }} />
            <SketchLine width={`${w}%`} />
          </SketchCard>
        ))}
      </div>
    </SketchPage>
  ) : (
    <SketchPage title={p.label} />
  );

const RUN_WAYS = (
  <>
    <StartPill icon={Plus} label="Start new" />
    <StartPill icon={UploadSimple} label="Open a file" />
    <StartPill icon={Sparkle} label="Look around" />
  </>
);

const pickNames = (p: FirstRunPicks) => [p.theme, p.colour, p.layout].map((w) => w[0].toUpperCase() + w.slice(1)).join(", ");

export function WalkthroughPage() {
  const [hide, setHide] = useState(false);
  const [showing, setShowing] = useState(false);
  const [splashRun, setSplashRun] = useState(0);
  const [splashDone, setSplashDone] = useState(false);
  const [setupRun, setSetupRun] = useState(0);
  const [saved, setSaved] = useState<FirstRunPicks>();
  return (
    <Page title="Walkthrough">
      <Example title="Splash" use="The very first launch only. Tap to skip." pad={false}>
        <div className="relative h-80 overflow-hidden">
          {splashDone ? (
            <div className="flex h-full flex-col items-center justify-center gap-6">
              <Tangi height={93} />
              <Button onClick={() => (setSplashDone(false), setSplashRun((n) => n + 1))}>Play again</Button>
            </div>
          ) : (
            <Splash key={splashRun} onDone={() => setSplashDone(true)} />
          )}
        </div>
      </Example>
      <Example title="Setup" use="Right after the splash: theme, colours and menu over a drawing of the app. Nothing is saved until Done." pad={false}>
        <div className="relative h-[640px] overflow-hidden">
          <FirstRun
            key={setupRun}
            splash={false}
            places={RUN_PLACES}
            settings={RUN_SETTINGS}
            page={runPage}
            colourPlace="projects"
            onDone={setSaved}
            welcome={<Welcome title="Welcome to Tangi." label="Ways to start" actions={RUN_WAYS} />}
          />
        </div>
        <div className="border-app-line flex items-center justify-between gap-3 border-t px-5 py-3">
          <span className="text-ink-dull text-xs">Saved: {saved ? pickNames(saved) : "nothing yet"}</span>
          <Button size="sm" onClick={() => (setSaved(undefined), setSetupRun((n) => n + 1))}>
            Start again
          </Button>
        </div>
      </Example>
      <Example title="Welcome" use="After setup or when someone starts something new." pad={false}>
        <div className="h-96">
          <Welcome title="Welcome to Tangi." label="Ways to start" actions={RUN_WAYS} />
        </div>
      </Example>
      <Example
        title="Tips"
        note="Six short tips, each with an ink doodle and one touch in the theme colour, in hand-drawn boxes. Break each tip's lines by hand."
        use="A few tips before someone tries something for the first time."
      >
        <div className="flex justify-center">
          <Walkthrough inline tips={RECORD_TIPS} hide={hide} onHide={setHide} onDone={() => setShowing(true)} />
        </div>
        <div className="mt-4 flex justify-center">
          <Button onClick={() => setShowing(true)}>Open it as a dialog</Button>
        </div>
        {showing && <Walkthrough tips={RECORD_TIPS} hide={hide} onHide={setHide} onDone={() => setShowing(false)} />}
      </Example>
    </Page>
  );
}
