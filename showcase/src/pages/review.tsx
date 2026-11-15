import { useState, type ReactNode } from "react";
import { Button, Chip, Microphone, UploadSimple, PageHeader, SettingsGroup, SettingsRow, Segmented, SpeechBubble, Switch, Tile, Toast, useTheme } from "@tangi/design/react";
import { Icon, FolderLibraryIcon, AudioWave01Icon } from "@tangi/design/icons";
import { FeelingPill, FeelingsMenu, LayoutTile, LayoutTiles, PausePill, PersonalUse, RecordingBars, StartPill, StartPills, StoryCard, ThemeTile, ThemeTiles } from "@tangi/design/react";
import voiceItems from "../review/voice.json";

/** One Tangi Voice piece, written by the Tangi Voice session (see showcase/src/review/voice.json). */
type VoiceItem = { id: string; name: string; source?: string; what?: string; whenToUse?: string; whenNotToUse?: string; notes?: string; decision?: string };

const pictures = import.meta.glob("../review/voice/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const picture = (id: string, dark: boolean) => (dark && pictures[`../review/voice/${id}-dark.png`]) || pictures[`../review/voice/${id}.png`];

function SegmentedDemo() {
  const [v, setV] = useState("system");
  return (
    <Segmented
      label="Mode"
      value={v}
      onChange={setV}
      options={[
        { value: "system", label: "System" },
        { value: "light", label: "Light" },
        { value: "dark", label: "Dark" },
      ]}
    />
  );
}

/** The design system's version of each piece, by the same id. Missing ids mean the system has none yet. */
const SYSTEM: Record<string, { name: string; to: string; preview: ReactNode }> = {
  "context-menu": {
    name: "ContextMenu",
    to: "#/overlays/menus",
    preview: (
      <div className="tg-popover tg-menu" style={{ width: 200, position: "static" }}>
        <span className="tg-menu__item">Rename</span>
        <span className="tg-menu__item">Use again</span>
        <span className="tg-menu__item" data-danger="">
          Delete
        </span>
      </div>
    ),
  },
  "picker-popover": {
    name: "Picker",
    to: "#/forms/pickers",
    preview: (
      <div className="tg-popover tg-menu" style={{ width: 220, position: "static" }}>
        <span className="tg-menu__item">Pear</span>
        <span className="tg-menu__item" style={{ background: "var(--tangi-row-selected)" }}>
          Serena
        </span>
        <span className="tg-menu__item">Plum</span>
      </div>
    ),
  },
  tooltip: {
    name: "Tooltip",
    to: "#/overlays/tooltip",
    preview: (
      <span className="tg-tip" style={{ position: "static", animation: "none" }}>
        Copy the path
      </span>
    ),
  },
  segmented: { name: "Segmented", to: "#/forms/pickers", preview: <SegmentedDemo /> },
  buttons: {
    name: "Button",
    to: "#/actions/buttons",
    preview: (
      <div className="flex gap-2">
        <Button>Go back</Button>
        <Button variant="primary">
          <Microphone /> Start recording
        </Button>
      </div>
    ),
  },
  "page-header": { name: "PageHeader", to: "#/content/cards", preview: <PageHeader title="Settings" description="How Tangi Voice looks, listens and speaks." /> },
  "settings-rows": {
    name: "SettingsGroup",
    to: "#/forms/settings",
    preview: (
      <div style={{ width: 380 }}>
        <SettingsGroup title="Look">
          <SettingsRow label="Mode" hint="Follows your Mac.">
            <SegmentedDemo />
          </SettingsRow>
          <SettingsRow label="Ready sound" hint="A chime when a clip is ready.">
            <Switch defaultChecked readOnly />
          </SettingsRow>
        </SettingsGroup>
      </div>
    ),
  },
  toast: { name: "Toast", to: "#/overlays/toasts", preview: <Toast kind="success">Saved to Your clips</Toast> },
  "nav-rail": {
    name: "Nav item",
    to: "#/overlays/navigation",
    preview: (
      <div className="flex w-44 flex-col gap-1">
        <span className="tg-nav-item" aria-current="page">
          <Icon icon={AudioWave01Icon} size={18} /> Speak
        </span>
        <span className="tg-nav-item">
          <Icon icon={FolderLibraryIcon} size={18} /> Projects
        </span>
      </div>
    ),
  },
  "start-tiles": {
    name: "StartPill",
    to: "#/actions/picture-tiles",
    preview: (
      <StartPills>
        <StartPill icon={Microphone} label="Record" />
        <StartPill icon={UploadSimple} label="Upload" />
      </StartPills>
    ),
  },
  "theme-tiles": {
    name: "ThemeTile",
    to: "#/actions/picture-tiles",
    preview: (
      <ThemeTiles>
        <ThemeTile name="Tangi" colors={{ strong: "var(--tangi-accent)" }} selected />
        <ThemeTile name="Blue" colors={{ strong: "var(--tangi-blue)" }} />
        <ThemeTile name="Green" colors={{ strong: "var(--tangi-green)" }} />
      </ThemeTiles>
    ),
  },
  "layout-tiles": {
    name: "LayoutTile",
    to: "#/actions/picture-tiles",
    preview: (
      <LayoutTiles>
        <LayoutTile kind="side" selected />
        <LayoutTile kind="top" />
        <LayoutTile kind="dock" />
        <LayoutTile kind="floatie" />
      </LayoutTiles>
    ),
  },
  "story-card": { name: "StoryCard", to: "#/forms/script", preview: <StoryCard>{"Here's a little story about two tangerines.\nThey have lovely voices."}</StoryCard> },
  "recording-pill": { name: "RecordingBars", to: "#/forms/script", preview: <RecordingBars onStop={() => {}} onCancel={() => {}} /> },
  "pause-pill": { name: "PausePill", to: "#/content/pills", preview: <span className="text-lg">Wait <PausePill seconds={1.5} /> for it.</span> },
  "feeling-pill": { name: "FeelingPill", to: "#/content/pills", preview: <span className="text-lg">That was fun <FeelingPill emoji="😂" word="laugh" /></span> },
  "feelings-menu": { name: "FeelingsMenu", to: "#/overlays/rich-menus", preview: <FeelingsMenu value="laugh" onPick={() => {}} /> },
  "personal-mark": { name: "PersonalUse", to: "#/overlays/rich-menus", preview: <span className="flex items-center gap-2">Kokoro <PersonalUse /></span> },
  "speech-bubble": { name: "SpeechBubble", to: "#/little/little", preview: <SpeechBubble>Hi! We're Tangi.</SpeechBubble> },
};

function Stage({ children, empty }: { children?: ReactNode; empty: string }) {
  return (
    <div className="ds-review__stage">
      {children ?? <span className="text-ink-faint text-sm">{empty}</span>}
    </div>
  );
}

export function Review() {
  const { theme } = useTheme();
  const items = voiceItems as VoiceItem[];
  const only = items.filter((i) => !SYSTEM[i.id]).length;
  return (
    <div className="mx-auto max-w-6xl px-6 pt-10 pb-20">
      <h1 className="tg-page-title">Review</h1>
      <p className="tg-page-subtitle mt-2">Tangi Voice next to the design system, one piece at a time.</p>
      <p className="text-ink-dull mt-1 text-sm">
        {items.length} pieces: {items.length - only} look different, {only} are only in Tangi Voice. {items.filter((i) => i.decision).length} decided.
      </p>

      <div className="mt-10 space-y-6">
        {items.map((it) => {
          const sys = SYSTEM[it.id];
          const pic = picture(it.id, theme === "dark");
          return (
            <section key={it.id} id={it.id} className="bg-app-box rounded-card p-6">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="tg-section-title">{it.name}</h2>
                {it.what && <span className="text-ink-dull text-sm">{it.what}</span>}
              </div>

              {it.decision && (
                <p className="text-ink mt-3 flex items-baseline gap-2 text-sm">
                  <Chip tone="green">Decided</Chip>
                  {it.decision}
                </p>
              )}
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <div className="tg-label mb-2">Tangi Voice</div>
                  <Stage empty="Waiting for a picture from Tangi Voice.">{pic && <img src={pic} alt={`${it.name} in Tangi Voice`} className="max-w-full rounded-xl" onLoad={(e) => (e.currentTarget.style.width = `${e.currentTarget.naturalWidth / 2}px`)} />}</Stage>
                  {it.source && <code className="text-ink-faint mt-2 block text-xs">{it.source}</code>}
                </div>
                <div>
                  <div className="tg-label mb-2">Design system</div>
                  <Stage empty="Not in the design system.">{sys?.preview}</Stage>
                  {sys && (
                    <a href={sys.to} className="text-accent mt-2 block text-xs">
                      {sys.name} →
                    </a>
                  )}
                </div>
              </div>

              {(it.whenToUse || it.whenNotToUse || it.notes) && (
                <dl className="ds-review__use mt-5">
                  {it.whenToUse && (
                    <>
                      <dt>When to use</dt>
                      <dd>{it.whenToUse}</dd>
                    </>
                  )}
                  {it.whenNotToUse && (
                    <>
                      <dt>When not to use</dt>
                      <dd>{it.whenNotToUse}</dd>
                    </>
                  )}
                  {it.notes && (
                    <>
                      <dt>Notes</dt>
                      <dd>{it.notes}</dd>
                    </>
                  )}
                </dl>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
