import type { CSSProperties, ReactNode } from "react";
import type { ToastKind } from "./toast.js";
/** Every Tangi app the catalog knows. An app with nothing listed yet still shows up, so it's clear what's missing. */
export declare const APPS: readonly ["Tangi Voice", "Tangi Downloader", "Moosh Planner", "Tangi Tweak"];
export type TangiApp = (typeof APPS)[number];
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
/** Every toast in every Tangi app. Add an app's list here as it's catalogued. */
export declare const TOASTS: CatalogToast[];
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
/** Every shortcut in every Tangi app. */
export declare const SHORTCUTS: CatalogShortcut[];
/** A shortcut that means the same in every Tangi app. */
export type SharedShortcut = {
    combo: string;
    action: string;
    note?: string;
};
/** The shared set: an app that has the thing uses this combo for it, and never uses the combo for something else. */
export declare const SHARED_SHORTCUTS: SharedShortcut[];
/** The family name Tangi apps give Shabnam, so it never clashes with a Shabnam installed on the computer. */
export declare const PERSIAN_FONT_FAMILY = "Tangi Shabnam";
/** Arabic-script letters (Persian, Arabic, Urdu …) plus ZWNJ and the direction marks: what Shabnam covers. */
export declare const PERSIAN_UNICODE_RANGE = "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF, U+200C-200F";
/** Shabnam in front of the system stack: Persian letters get Shabnam, everything else the system font. */
export declare const PERSIAN_FONT_STACK = "\"Tangi Shabnam\", var(--tangi-font-sans, system-ui, sans-serif)";
/** Has Persian or Arabic letters. */
export declare const hasArabicScript: (text: string) => boolean;
/** Has any right-to-left letters (Arabic script or Hebrew). */
export declare const hasRtl: (text: string) => boolean;
/** Which way the text reads, from its first strong letter (what dir="auto" does). */
export declare const textDirection: (text: string) => "rtl" | "ltr";
/**
 * The font for a piece of text. Every Tangi font now has Shabnam for Farsi letters, so text keeps the font around it
 * (sans, handwriting or display): this returns "inherit". Kept so older code still works.
 */
export declare const scriptFont: (_text: string) => string;
/**
 * Props for an element showing text that may be Persian: dir="auto" whenever it has right-to-left letters (names and
 * text people type are never marked). The fonts already cover Farsi. Spread them: <span {...scriptProps(name)}>{name}</span>.
 */
export declare function scriptProps(text: string, { lang }?: {
    lang?: string;
}): {
    dir?: "auto";
    lang?: string;
    style?: CSSProperties;
};
/** For a pill, chip or number inside right-to-left text ("1 s", "4.5 GB"): it reads left to right and doesn't break.
 *  The same as the `tg-ltr` class (use the class in HTML you build yourself). */
export declare const ltrPill: CSSProperties;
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
export declare function numberRuns(text: string): {
    text: string;
    ltr: boolean;
}[];
export declare function keepNumbersLtr(text: string, { rtl }?: {
    rtl?: boolean;
}): ReactNode;
/** Text that may be Persian: the direction worked out for it, and sizes like "4.5 GB" kept in order. */
export declare function ScriptText({ children, lang, className, style }: {
    children: string;
    lang?: string;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** @deprecated Use `keepNumbersLtr(text)`: it finds every size or number in the text and keeps it left to right by
 *  itself, for text people typed and text the app writes alike. No app uses this one. */
export declare function LtrPill({ children, style, className }: {
    children: ReactNode;
    style?: CSSProperties;
    className?: string;
}): import("react").JSX.Element;
/**
 * The @font-face rules for Shabnam (regular, medium, bold), Without-Latin files. The package already declares them in
 * base.css (files in assets/fonts, SIL Open Font License); use this only to point at other copies.
 */
export declare function persianFontFace(files: {
    regular: string;
    medium?: string;
    bold?: string;
}): string;
