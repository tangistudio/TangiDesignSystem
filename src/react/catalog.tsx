// Every app's toasts and shortcuts as data, the shortcuts every Tangi app shares, and the Persian / right-to-left rule.
import type { CSSProperties, ReactNode } from "react";
import type { ToastKind } from "./toast.js";

/* ---------- Apps ---------- */

/** Every Tangi app the catalog knows. An app with nothing listed yet still shows up, so it's clear what's missing. */
export const APPS = ["Tangi Voice", "Tangi Downloader", "Moosh Planner", "Tangi Tweak"] as const;
export type TangiApp = (typeof APPS)[number];

/* ---------- Toasts across apps ---------- */

/** One toast an app shows, as data: draw it with <Toast kind={t.kind} action={…}>{t.words}</Toast>. */
export type CatalogToast = {
  app: TangiApp;
  /** The id the app calls it by: notify("freed", …). */
  id: string;
  kind: ToastKind;
  /** The part of the app's catalog it belongs to ("Saving and files"). */
  group: string;
  /** Where it shows up: screen → control, and when. */
  where: string;
  /** The words, with sample values filled in. */
  words: string;
  /** The one action pill it carries, if any ("Try again", "Undo"). */
  action?: string;
};

const voice = (group: string, id: string, kind: ToastKind, where: string, words: string, action?: string): CatalogToast => ({ app: "Tangi Voice", id, kind, group, where, words, ...(action ? { action } : {}) });

/** Tangi Voice's messages (src/app/toasts.tsx, MESSAGES), samples filled in as on a Mac. */
const VOICE_TOASTS: CatalogToast[] = [
  voice("Saving and files", "saved", "success", "Save audio, in the desktop app (the folder it went to)", "Saved to Downloads"),
  voice("Saving and files", "saveFailed", "error", "Save audio fails", "Couldn't save the clip. Your Mac is full.", "Try again"),
  voice("Saving and files", "notSound", "error", "New voice → Upload (or drop) a file that isn't a sound", "That isn't a sound file. Pick an MP3, M4A, WAV or a video with sound."),
  voice("Saving and files", "cantPlayFile", "error", "New voice → Upload a sound file Tangi can't open", "Couldn't open that sound file. Try an MP3, M4A or WAV."),
  voice("Saving and files", "recordingSaveFailed", "error", "New voice → save your recording", "Couldn't save your recording. Your Mac is full."),
  voice("Saving and files", "exportFailed", "error", "Voices → Export", "Couldn't export Serena. Your Mac is full.", "Try again"),
  voice("Saving and files", "pathCopied", "success", "Settings → Your files → Copy path", "Path copied"),
  voice("Saving and files", "addressCopied", "success", "Settings → API and MCP → Copy", "Address copied"),
  voice("Saving and files", "appNotAdded", "error", "Settings → API and MCP → Add to ChatGPT / Claude fails", "Couldn't add Tangi Voice to ChatGPT. Its settings file couldn't be read, so it was left as it is."),
  voice("Saving and files", "textCopied", "success", "History → … → Copy text; Settings → API and MCP → Copy (what to ask)", "Text copied"),
  voice("Saving and files", "linkCopied", "success", "A link that won't open → Copy link", "Link copied. Paste it into your browser."),
  voice("Saving and files", "sayItLikeSaved", "success", "Speak → a sentence → Say it like → Save", "Saved. Tangi will always be said this way.", "Undo"),
  voice("Saving and files", "redoFailed", "error", "Speak → redo a sentence", "Couldn't redo that sentence. Tangi is busy. Try again in a moment.", "Try again"),
  voice("Saving and files", "promptCopied", "success", "Prototypes → Tangi in 3D → Copy", "Prompt copied"),
  voice("Saving and files", "soundKept", "success", "Speak → Keep this sound", "Kept. Sepideh will sound like this."),
  voice("Saving and files", "soundForgotten", "info", "Speak → Tune → Kept sound → Forget", "Sepideh is back to its own sound."),
  voice("Saving and files", "coloursCopied", "success", "Design options → Theme colours → Copy all", "Copied every theme's colours"),
  voice("Saving and files", "freed", "success", "Settings → Voice engine → Free up space, Delete", "Freed 4.5 GB"),

  voice("Getting ready", "engineStarting", "info", "Start now or Settings → Voice engine → Start", "Getting Tangi ready…"),
  voice("Getting ready", "folderNeedsEngine", "heads-up", "Settings → Your files → Show folder, not ready", "Tangi is still getting ready, so the folder can't open yet.", "Start now"),
  voice("Getting ready", "hearNeedsEngine", "heads-up", "Voices → hear an AI voice, not ready", "Tangi is still getting ready. Try Serena again in a moment.", "Start now"),
  voice("Getting ready", "standInPlaying", "heads-up", "History → play, not ready", "Tangi is still getting ready, so this is your Mac's basic voice.", "Start now"),
  voice("Getting ready", "standInNoSave", "heads-up", "History → save, not ready", "Tangi is still getting ready, so this clip can't be saved yet.", "Start now"),
  voice("Getting ready", "standInNoFile", "heads-up", "Speak → save, not ready", "Tangi is still getting ready, so this clip can't be saved yet.", "Start now"),

  voice("First download", "roomNeeded", "error", "A quality downloading runs out of room", "The Natural model needs more room. Make 2.5 GB of room and it carries on.", "Open Storage settings"),
  voice("First download", "modelOffline", "heads-up", "A quality or AI voices downloading, when the internet drops (it carries on by itself)", "Best quality can't finish downloading without the internet. It carries on once you're back online."),
  voice("First download", "downloadCancelled", "info", "Needs more room → Cancel (a quality picked in Speak)", "Back to Faster. Best quality carries on where it stopped next time."),
  voice("First download", "downloadStopped", "info", "Needs more room → Cancel (AI voices)", "Stopped downloading the AI voices. It carries on where it stopped next time."),
  voice("First download", "downloadOffline", "heads-up", "First download, when the internet drops (it carries on by itself)", "Tangi can't finish getting ready without the internet. It carries on once you're back online."),

  voice("Playing", "lineFailed", "error", "Projects → play a line", "Couldn't play that line. Tangi is busy. Try again in a moment.", "Try again"),
  voice("Playing", "playbackStopped", "error", "Projects → Play all", "Playback stopped. Tangi is busy. Try again in a moment.", "Try again"),

  voice("Mic and links", "micDenied", "error", "Settings → Show mic names, when not allowed", "No microphone access. Allow it in System Settings → Privacy & Security → Microphone."),
  voice("Mic and links", "comingSoon", "info", "Settings → About → Support Tangi", "🍊 Coming soon"),
  voice("Mic and links", "linkFailed", "error", "Settings → About, when a link won't open", "Couldn't open the link. Copy it and paste it into your browser.", "Copy link"),

  voice("Anything else", "problem", "error", "Anywhere else something goes wrong", "Tangi is busy. Try again in a moment."),
];

/** Every toast in every Tangi app. Add an app's list here as it's catalogued. */
export const TOASTS: CatalogToast[] = [...VOICE_TOASTS];

/* ---------- Shortcuts ---------- */

/** One keyboard shortcut an app answers to. `global` works on every screen; `screen` only where `where` says. */
export type CatalogShortcut = {
  /** In <Keys combo> form: "mod+1", "alt+space", "escape". */
  combo: string;
  action: string;
  app: TangiApp;
  scope: "global" | "screen";
  /** For `screen` shortcuts: the screen or place it works in. */
  where?: string;
  note?: string;
};

const vg = (combo: string, action: string, note?: string): CatalogShortcut => ({ combo, action, app: "Tangi Voice", scope: "global", ...(note ? { note } : {}) });
const vs = (where: string, combo: string, action: string, note?: string): CatalogShortcut => ({ combo, action, app: "Tangi Voice", scope: "screen", where, ...(note ? { note } : {}) });

/** Tangi Voice's shortcuts (src/app/shortcuts.ts, DadaApp.tsx, screens/*). */
const VOICE_SHORTCUTS: CatalogShortcut[] = [
  vg("mod+1", "Go to Speak"),
  vg("mod+2", "Go to Voices"),
  vg("mod+3", "Go to Projects"),
  vg("mod+4", "Go to History"),
  vg("mod+,", "Open Settings"),
  vg("mod+5", "Open Settings", "Settings is the 5th place in the sidebar; ⌘, is the one shown in tooltips"),
  vg("mod+n", "New voice"),
  vg("mod+/", "Open Settings → Shortcuts", "Off for now, while the Shortcuts page is hidden"),
  vg("mod+r", "Reload the window", "Desktop app only; F5 too"),
  vg("mod+.", "Show or hide the prototype's dev chrome", "Prototype only"),

  vs("Speak", "mod+enter", "Generate"),
  vs("Speak", "mod+shift+enter", "Play or pause the clip"),
  vs("Speak", "alt+space", "Add a pause"),
  vs("Speak", ":", "Add a feeling", "Typed in the text; arrows, Enter or Tab pick, Esc closes"),
  vs("Speak", "escape", "Stop making the clip or pause it"),
  vs("Speak", "mod+z", "Undo in the text"),
  vs("Speak", "mod+shift+z", "Redo in the text", "Ctrl+Y too"),
  vs("Speak", "backspace", "Take out the pause or feeling beside the caret, whole"),
  vs("Speak", "left", "Nudge a trim handle back 0.1 s", "→ nudges it forward"),

  vs("Projects", "mod+shift+n", "New project"),
  vs("Projects", "mod+enter", "Play all or stop"),
  vs("Projects", "alt+enter", "New line after this one"),
  vs("Projects", "escape", "Stop playing"),

  vs("Voices, History, folders", "shift+f10", "Open the row's menu", "The Menu key too"),
  vs("Voices, folders", "enter", "Save the new name"),
  vs("Voices, folders", "escape", "Cancel renaming"),
  vs("Menus (feelings, pauses)", "down", "Next row", "↑ goes back; Enter or Space picks"),
  vs("Menus, popovers, tips", "escape", "Close"),
  vs("Setup", "right", "Next step", "← goes back"),
];

/** Every shortcut in every Tangi app. */
export const SHORTCUTS: CatalogShortcut[] = [...VOICE_SHORTCUTS];

/** A shortcut that means the same in every Tangi app. */
export type SharedShortcut = { combo: string; action: string; note?: string };

/** The shared set: an app that has the thing uses this combo for it, and never uses the combo for something else. */
export const SHARED_SHORTCUTS: SharedShortcut[] = [
  { combo: "mod+k", action: "Search or jump to anything" },
  { combo: "mod+,", action: "Settings", note: "The usual Settings shortcut" },
  { combo: "mod+1", action: "First section in the sidebar", note: "2, 3, 4 for the next ones, in sidebar order" },
  { combo: "mod+n", action: "New of the app's main thing", note: "A voice, a download, a task" },
  { combo: "mod+shift+n", action: "New of the second thing", note: "A project, a list" },
  { combo: "mod+enter", action: "The screen's main action", note: "Generate, Download, Save" },
  { combo: "escape", action: "Close the top menu, dialog or tip", note: "With nothing open, stop what's running" },
  { combo: "mod+z", action: "Undo", note: "mod+shift+z redoes" },
  { combo: "mod+/", action: "Show every shortcut" },
  { combo: "shift+f10", action: "Open the menu of the focused row", note: "The Menu key too" },
  { combo: "mod+r", action: "Reload the window", note: "Desktop apps, as browsers do" },
];

/* ---------- Persian and right-to-left text ---------- */

/** The family name Tangi apps give Shabnam, so it never clashes with a Shabnam installed on the computer. */
export const PERSIAN_FONT_FAMILY = "Tangi Shabnam";
/** Arabic-script letters (Persian, Arabic, Urdu …) plus ZWNJ and the direction marks: what Shabnam covers. */
export const PERSIAN_UNICODE_RANGE = "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200F";
/** Shabnam in front of the system stack: Persian letters get Shabnam, everything else the system font. */
export const PERSIAN_FONT_STACK = `"${PERSIAN_FONT_FAMILY}", var(--tangi-font-sans, system-ui, sans-serif)`;

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const RTL_SCRIPT = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const FIRST_STRONG = /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF]|[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;

/** Has Persian or Arabic letters. */
export const hasArabicScript = (text: string) => ARABIC_SCRIPT.test(text);
/** Has any right-to-left letters (Arabic script or Hebrew). */
export const hasRtl = (text: string) => RTL_SCRIPT.test(text);
/** Which way the text reads, from its first strong letter (what dir="auto" does). */
export const textDirection = (text: string): "rtl" | "ltr" => (RTL_SCRIPT.test(text.match(FIRST_STRONG)?.[0] ?? "") ? "rtl" : "ltr");

/**
 * The font for a piece of text. Every Tangi font now has Shabnam for Farsi letters, so text keeps the font around it
 * (sans, handwriting or display): this returns "inherit". Kept so older code still works.
 */
export const scriptFont = (_text: string) => "inherit";

/**
 * Props for an element showing text that may be Persian: dir="auto" whenever it has right-to-left letters (names and
 * text people type are never marked). The fonts already cover Farsi. Spread them: <span {...scriptProps(name)}>{name}</span>.
 */
export function scriptProps(text: string, { lang }: { lang?: string } = {}): { dir?: "auto"; lang?: string; style?: CSSProperties } {
  if (!hasRtl(text)) return lang ? { lang } : {};
  return { dir: "auto", ...(lang ? { lang } : {}) };
}

/** For a pill, chip or number inside right-to-left text ("1 s", "4.5 GB"): it reads left to right and doesn't break.
 *  The same as the `tg-ltr` class (use the class in HTML you build yourself). */
export const ltrPill: CSSProperties = { direction: "ltr", unicodeBidi: "isolate", whiteSpace: "nowrap", display: "inline-block" };

// A number with its unit: "4.5 GB", "12 MB", "1 min", "3s", "50%".
const NUMBER_WITH_UNIT = /\d+(?:[.,]\d+)*(?:\s?%|\s?[A-Za-z]{1,4}\b)/g;

/**
 * Shown text with every number-and-unit ("4.5 GB", "12 MB") kept together left to right, so it doesn't flip to
 * "GB 4.5" inside Farsi or Arabic. For text people typed, where you can't wrap pieces by hand. Only changes how it
 * looks: the text itself (copying, saving, speaking) stays the same. Text with no right-to-left letters comes back as is,
 * unless you pass `{ rtl: true }` because the text around it is Farsi.
 */
/**
 * Splits text into runs, marking each number-and-unit ("4.5 GB") as `ltr`. No right-to-left check: the caller decides
 * (an editor knows its whole box is Farsi even when one piece between pills isn't). Joining the runs gives the text back.
 */
export function numberRuns(text: string): { text: string; ltr: boolean }[] {
  const out: { text: string; ltr: boolean }[] = [];
  let last = 0;
  for (const m of text.matchAll(NUMBER_WITH_UNIT)) {
    if (m.index! > last) out.push({ text: text.slice(last, m.index), ltr: false });
    out.push({ text: m[0], ltr: true });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), ltr: false });
  return out;
}

export function keepNumbersLtr(text: string, { rtl = hasRtl(text) }: { rtl?: boolean } = {}): ReactNode {
  if (!rtl) return text;
  const runs = numberRuns(text);
  if (!runs.some((r) => r.ltr)) return text;
  return runs.map((r, i) =>
    r.ltr ? (
      <span key={i} dir="ltr" className="tg-ltr">
        {r.text}
      </span>
    ) : (
      r.text
    ),
  );
}

/** Text that may be Persian: the direction worked out for it, and sizes like "4.5 GB" kept in order. */
export function ScriptText({ children, lang, className, style }: { children: string; lang?: string; className?: string; style?: CSSProperties }) {
  const p = scriptProps(children, { lang });
  return (
    <span dir={p.dir} lang={p.lang} className={className} style={{ ...p.style, ...style }}>
      {keepNumbersLtr(children)}
    </span>
  );
}

/** @deprecated Use `keepNumbersLtr(text)`: it finds every size or number in the text and keeps it left to right by
 *  itself, for text people typed and text the app writes alike. No app uses this one. */
export function LtrPill({ children, style, className }: { children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <span dir="ltr" className={className ? `tg-ltr ${className}` : "tg-ltr"} style={style}>
      {children}
    </span>
  );
}

/**
 * The @font-face rules for Shabnam (regular, medium, bold), Without-Latin files. The package already declares them in
 * base.css (files in assets/fonts, SIL Open Font License); use this only to point at other copies.
 */
export function persianFontFace(files: { regular: string; medium?: string; bold?: string }) {
  const face = (src: string, weight: string) =>
    `@font-face { font-family: "${PERSIAN_FONT_FAMILY}"; src: url("${src}") format("woff2"); font-weight: ${weight}; font-display: swap; unicode-range: ${PERSIAN_UNICODE_RANGE}; }`;
  return [face(files.regular, files.medium ? "100 450" : files.bold ? "100 550" : "100 900"), files.medium && face(files.medium, files.bold ? "451 550" : "451 900"), files.bold && face(files.bold, "551 900")].filter(Boolean).join("\n");
}
