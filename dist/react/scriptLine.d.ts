import { type HTMLAttributes, type ReactNode } from "react";
import { type Feeling } from "./pieces.js";
/** The lines of a script, 8 px apart. Each child is a `ScriptLine`. */
export declare function ScriptLines({ className, ...rest }: HTMLAttributes<HTMLOListElement>): import("react").JSX.Element;
/**
 * One line of a script you can reorder (Tangi Voice's project lines, the "One menu" look decided Nov 17): one tight
 * row with the voice, the text and Play. Everything else is in the ⋯ menu: Add a feeling and Add a pause (sub-menus),
 * Save this line, Duplicate, Move up / Move down (⌥↑ ⌥↓), Delete line. The drag handle sits outside the card, on the
 * left, and shows on hover or focus; ↑ ↓ on the focused handle and ⌥↑ ⌥↓ anywhere in the line move it.
 * Bring your own drag library: spread its drag props on the handle with `handleProps`.
 */
export declare function ScriptLine({ voice, children, playing, onPlay, onFeeling, feelings, pauses, onPause, onSave, onDuplicate, onMoveUp, onMoveDown, onDelete, handleProps, className, ...rest }: Omit<HTMLAttributes<HTMLLIElement>, "children"> & {
    /** The voice for this line, usually a small `Picker` with an avatar. */
    voice?: ReactNode;
    /** The line's text: an editable box with its `FeelingPill`s and `PausePill`s. */
    children: ReactNode;
    playing?: boolean;
    onPlay?: () => void;
    onFeeling?: (f: Feeling) => void;
    feelings?: Feeling[];
    /** Pause lengths in seconds, offered under Add a pause. */
    pauses?: number[];
    onPause?: (seconds: number) => void;
    /** Leave out to disable (an empty line can't be saved). */
    onSave?: () => void;
    onDuplicate?: () => void;
    /** Leave out on the first line. */
    onMoveUp?: () => void;
    /** Leave out on the last line. */
    onMoveDown?: () => void;
    onDelete?: () => void;
    /** Extra props for the handle, e.g. a drag library's pointer handlers. */
    handleProps?: HTMLAttributes<HTMLButtonElement>;
}): import("react").JSX.Element;
