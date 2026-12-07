import { type ReactNode } from "react";
/**
 * Toasts: a soft pill at the bottom centre, no outline, a gentle shadow (a lighter surface in dark mode), 15 px text.
 * How long they stay: done 4 s (6 s with an action such as Undo), information 4 s, heads-up 8 s, problems until closed.
 * A toast that stays gets a × to close it; clicking the toast itself doesn't close it, so its words can be selected.
 * Up to 3 stack, older ones tucked behind the newest. Icons only where they help: done a green tick, heads-up an amber
 * warning, problems a red warning, information none, and never an icon when the words already have an emoji.
 * Every message lives in one catalog (see `message` / `createNotify` / `MessageCatalog`); code calls notify(id, …).
 */
export type ToastKind = "success" | "error" | "info" | "heads-up";
export type ToastAction = {
    label: ReactNode;
    onClick: () => void;
};
/** Default icon rule: success and error get one, info doesn't, and an emoji in the words is icon enough. */
export declare const toastWantsIcon: (kind: ToastKind, text: ReactNode) => boolean;
/** The pill itself. Use it alone with another toaster (e.g. Sonner's `toast.custom`), or let <Toaster /> show it. */
export declare function Toast({ kind, icon, action, onClose, className, children, }: {
    kind?: ToastKind;
    /** Defaults to the rule above; pass false to drop it, true to force it. */
    icon?: boolean;
    /** One action pill, e.g. Undo or Try again. Picking it closes the toast. */
    action?: ToastAction;
    /** Shows a × (only for toasts that stay until closed). */
    onClose?: () => void;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
/**
 * What happened, then what to do: when a toast needs two lines, the second starts with the second sentence, and the
 * toast is only as wide as the longer sentence (no empty strip on the right). Toast does this for plain-text words.
 */
export declare function ToastSentences({ text }: {
    text: string;
}): import("react").JSX.Element;
/** Shows a toast in <Toaster />. Prefer notify(id, …) from your app's message catalog over calling this directly. */
/** Default stay: problems until closed, heads-up 8 s, done 4 s (6 s with an action), information 4 s. */
export declare const toastDuration: (kind: ToastKind, action?: ToastAction) => number;
export declare function toast(text: ReactNode, { kind, icon, action, duration }?: {
    kind?: ToastKind;
    icon?: boolean;
    action?: ToastAction;
    duration?: number;
}): number;
export declare namespace toast {
    var dismiss: (id?: number) => void;
}
/**
 * Places the toasts: bottom centre, 28 px up, 10 px apart when spread, up to 3 visible. Mount once near the root.
 * Hovering spreads the stack and pauses the timers.
 */
export declare function Toaster({ offset, gap, visibleToasts }: {
    offset?: number;
    gap?: number;
    visibleToasts?: number;
}): import("react").ReactPortal | null;
/** One message in an app's catalog: its kind, where it shows up, the words (a function for variables), a sample, and
 *  the label of its action pill if it has one ("Try again", "Undo"), so a design page draws it the way it really shows. */
export type Message<A extends unknown[] = []> = {
    kind: ToastKind;
    where: string;
    text: (...args: A) => string;
    sample?: A;
    icon?: boolean;
    action?: string;
};
type AnyMessage = Message<any[]>;
type ArgsOf<M> = M extends Message<infer A> ? A : never;
/** message("success", "Settings → Free up space", (size: string) => `Freed ${size}`, ["4.5 GB"]), and with an action
 *  pill: message("error", "Save audio fails", () => "Couldn't save the clip.", [], { action: "Try again" }). The last
 *  argument can still be just `icon` (true or false). */
export declare const message: <A extends unknown[] = []>(kind: ToastKind, where: string, text: (...args: A) => string, sample?: A, opts?: boolean | {
    icon?: boolean;
    action?: string;
}) => Message<A>;
type Show = (text: string, opts: {
    kind: ToastKind;
    icon?: boolean;
}) => unknown;
/**
 * Turns a catalog into notify("freed", "4.5 GB"). Shows with <Toaster /> by default; pass `show` to use another
 * toaster (e.g. Sonner: (text, o) => sonner.custom((id) => <Toast {...o} onClick={() => sonner.dismiss(id)}>{text}</Toast>)).
 */
export declare function createNotify<M extends Record<string, AnyMessage>>(messages: M, show?: Show): <K extends keyof M & string>(id: K, ...args: ArgsOf<M[K]>) => unknown;
/** Every message in a catalog with its kind, words, where it shows up and id, and a Show button: for a design page. */
export declare function MessageCatalog<M extends Record<string, AnyMessage>>({ messages, notify }: {
    messages: M;
    notify: (id: keyof M & string, ...args: never) => unknown;
}): import("react").JSX.Element;
/** Every message in a catalog drawn as a real toast, side by side, so all the words can be reviewed at once. */
export declare function ToastGallery<M extends Record<string, AnyMessage>>({ messages, className }: {
    messages: M;
    className?: string;
}): import("react").JSX.Element;
/**
 * Keeps toasts off an element at the bottom of the page (a step's Back and Start recording buttons). Pass a ref to that
 * element: when a toast would cover it, the toaster sits 12 px above it; otherwise toasts stay at the bottom. Several
 * can be on at once (`AppFrame` keeps toasts off its dock this way); the toaster clears the highest.
 */
export declare function useToastsAbove(ref: {
    current: HTMLElement | null;
}): void;
export {};
