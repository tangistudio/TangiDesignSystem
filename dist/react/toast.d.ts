import { type ReactNode } from "react";
/**
 * Toasts: a soft pill at the bottom centre, no outline, a gentle shadow (a lighter surface in dark mode), 15 px text,
 * gone after 4 s (6 s for problems) or on click. Up to 3 stack, older ones tucked behind the newest.
 * Icons only where they help: success a green tick, problems a red warning, information none, and never an icon
 * when the words already have an emoji ("Coming soon 🍊").
 * Every message lives in one catalog (see `message` / `createNotify` / `MessageCatalog`); code calls notify(id, …).
 */
export type ToastKind = "success" | "error" | "info";
/** Default icon rule: success and error get one, info doesn't, and an emoji in the words is icon enough. */
export declare const toastWantsIcon: (kind: ToastKind, text: ReactNode) => boolean;
/** The pill itself. Use it alone with another toaster (e.g. Sonner's `toast.custom`), or let <Toaster /> show it. */
export declare function Toast({ kind, icon, onClick, className, children, }: {
    kind?: ToastKind;
    /** Defaults to the rule above; pass false to drop it, true to force it. */
    icon?: boolean;
    onClick?: () => void;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
/** Shows a toast in <Toaster />. Prefer notify(id, …) from your app's message catalog over calling this directly. */
export declare function toast(text: ReactNode, { kind, icon, duration }?: {
    kind?: ToastKind;
    icon?: boolean;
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
/** One message in an app's catalog: its kind, where it shows up, the words (a function for variables), a sample. */
export type Message<A extends unknown[] = []> = {
    kind: ToastKind;
    where: string;
    text: (...args: A) => string;
    sample?: A;
    icon?: boolean;
};
type AnyMessage = Message<any[]>;
type ArgsOf<M> = M extends Message<infer A> ? A : never;
/** message("success", "Settings → Free up space", (size: string) => `Freed ${size}`, ["4.5 GB"]) */
export declare const message: <A extends unknown[] = []>(kind: ToastKind, where: string, text: (...args: A) => string, sample?: A, icon?: boolean) => Message<A>;
/** "the disk is full" from anything thrown, for "Couldn't … : <why>" messages. */
export declare const why: (e: unknown) => string;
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
export {};
