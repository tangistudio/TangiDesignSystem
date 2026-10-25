import { type ReactNode } from "react";
/**
 * Asks before anything that can't be undone (delete a voice, a project, all of history). The window behind dims warm
 * and blurs; Esc or a click on the backdrop cancels. Keep it is focused first; the red action does it.
 * Content: an optional picture, a short question, then two short lines max: what goes, then what stays.
 * Portalled to <body>, so it always covers the whole window.
 */
export declare function ConfirmDialog({ open, title, children, art, extra, confirm, cancel, onConfirm, onClose, }: {
    open: boolean;
    /** The question, e.g. "Delete Pear?" or "Clear all of history?". */
    title: ReactNode;
    /** Two short lines max, each its own element: what goes, then what stays. */
    children?: ReactNode;
    /** Optional picture on top, e.g. the voice's avatar at 72 px. */
    art?: ReactNode;
    /** Something to choose before confirming (e.g. an <OptionCheck>), left-aligned under the message. Widens the card. */
    extra?: ReactNode;
    confirm?: ReactNode;
    cancel?: ReactNode;
    onConfirm: () => void;
    onClose: () => void;
}): import("react").ReactPortal | null;
