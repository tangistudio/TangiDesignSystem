import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { CheckCircle, Warning, WarningCircle, X } from "./icons.js";

/**
 * Toasts: a soft pill at the bottom centre, no outline, a gentle shadow (a lighter surface in dark mode), 15 px text.
 * How long they stay: done 4 s (6 s with an action such as Undo), information 4 s, heads-up 8 s, problems until closed.
 * A toast that stays gets a × to close it; clicking the toast itself doesn't close it, so its words can be selected.
 * Up to 3 stack, older ones tucked behind the newest. Icons only where they help: done a green tick, heads-up an amber
 * warning, problems a red warning, information none, and never an icon when the words already have an emoji.
 * Every message lives in one catalog (see `message` / `createNotify` / `MessageCatalog`); code calls notify(id, …).
 */
export type ToastKind = "success" | "error" | "info" | "heads-up";
export type ToastAction = { label: ReactNode; onClick: () => void };

const EMOJI = /\p{Extended_Pictographic}/u;
const hasEmoji = (text: ReactNode) => typeof text === "string" && EMOJI.test(text);
/** Default icon rule: success and error get one, info doesn't, and an emoji in the words is icon enough. */
export const toastWantsIcon = (kind: ToastKind, text: ReactNode) => kind !== "info" && !hasEmoji(text);

const ICONS = { success: CheckCircle, error: WarningCircle, "heads-up": Warning } as const;

/** The pill itself. Use it alone with another toaster (e.g. Sonner's `toast.custom`), or let <Toaster /> show it. */
export function Toast({
  kind = "info",
  icon,
  action,
  onClose,
  className,
  children,
}: {
  kind?: ToastKind;
  /** Defaults to the rule above; pass false to drop it, true to force it. */
  icon?: boolean;
  /** One action pill, e.g. Undo or Try again. Picking it closes the toast. */
  action?: ToastAction;
  /** Shows a × (only for toasts that stay until closed). */
  onClose?: () => void;
  className?: string;
  children: ReactNode;
}) {
  const showIcon = icon ?? toastWantsIcon(kind, children);
  const I = kind === "info" ? null : ICONS[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={cx("tg-toast", className)} data-kind={kind}>
      {showIcon && I && (
        <span className="tg-toast__icon">
          <I />
        </span>
      )}
      <span className="tg-toast__words">{typeof children === "string" ? <ToastSentences key={children} text={children} /> : children}</span>
      {action && (
        <Button size="sm" className="tg-toast__action" onClick={() => (action.onClick(), onClose?.())}>
          {action.label}
        </Button>
      )}
      {onClose && (
        <button type="button" className="tg-toast__close" aria-label="Close" title="Close" onClick={onClose}>
          <X size={14} />
        </button>
      )}
    </div>
  );
}

/**
 * What happened, then what to do: when a toast needs two lines, the second starts with the second sentence, and the
 * toast is only as wide as the longer sentence (no empty strip on the right). Toast does this for plain-text words.
 */
export function ToastSentences({ text }: { text: string }) {
  const parts = text.match(/^(.+?[.!?\u2026])\s+(\S[\s\S]*)$/);
  const first = useRef<HTMLSpanElement>(null);
  const second = useRef<HTMLSpanElement>(null);
  const [stacked, setStacked] = useState(false);
  useLayoutEffect(() => {
    if (!stacked && first.current && second.current && second.current.offsetTop > first.current.offsetTop) setStacked(true);
  }, [stacked]);
  if (!parts) return <>{text}</>;
  const style = stacked ? { display: "block" } : { display: "inline-block", maxWidth: "100%" };
  return (
    <>
      <span ref={first} style={style}>{parts[1]}</span> <span ref={second} style={style}>{parts[2]}</span>
    </>
  );
}

type Item = { id: number; kind: ToastKind; text: ReactNode; icon?: boolean; action?: ToastAction; duration: number; closing?: boolean };
let items: Item[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l));
const EXIT_MS = 150;

/** Shows a toast in <Toaster />. Prefer notify(id, …) from your app's message catalog over calling this directly. */
/** Default stay: problems until closed, heads-up 8 s, done 4 s (6 s with an action), information 4 s. */
export const toastDuration = (kind: ToastKind, action?: ToastAction) =>
  kind === "error" ? Infinity : kind === "heads-up" ? 8000 : kind === "success" && action ? 6000 : 4000;

export function toast(text: ReactNode, { kind = "info", icon, action, duration }: { kind?: ToastKind; icon?: boolean; action?: ToastAction; duration?: number } = {}) {
  const id = nextId++;
  items = [...items, { id, kind, text, icon, action, duration: duration ?? toastDuration(kind, action) }];
  emit();
  return id;
}
toast.dismiss = (id?: number) => {
  const gone = items.filter((t) => (id === undefined || t.id === id) && !t.closing);
  if (!gone.length) return;
  items = items.map((t) => (gone.includes(t) ? { ...t, closing: true } : t));
  emit();
  setTimeout(() => ((items = items.filter((t) => !gone.some((g) => g.id === t.id))), emit()), EXIT_MS);
};

/**
 * Places the toasts: bottom centre, 28 px up, 10 px apart when spread, up to 3 visible. Mount once near the root.
 * Hovering spreads the stack and pauses the timers.
 */
export function Toaster({ offset = 28, gap = 10, visibleToasts = 3 }: { offset?: number; gap?: number; visibleToasts?: number }) {
  const all = useSyncExternalStore(subscribe, () => items, () => items);
  const [hover, setHover] = useState(false);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const nodes = useRef(new Map<number, HTMLDivElement>());
  const timers = useRef(new Map<number, { left: number; start: number; t?: ReturnType<typeof setTimeout> }>());

  // Timers: each toast counts down while the stack isn't hovered.
  useEffect(() => {
    const live = new Set(all.map((t) => t.id));
    for (const [id, tm] of timers.current) if (!live.has(id)) (clearTimeout(tm.t), timers.current.delete(id));
    for (const t of all) {
      if (t.closing) continue;
      const tm = timers.current.get(t.id) ?? { left: t.duration, start: 0 };
      timers.current.set(t.id, tm);
      if (!Number.isFinite(t.duration)) continue;
      if (hover && tm.t) {
        clearTimeout(tm.t);
        tm.t = undefined;
        tm.left -= Date.now() - tm.start;
      } else if (!hover && !tm.t) {
        tm.start = Date.now();
        tm.t = setTimeout(() => toast.dismiss(t.id), Math.max(tm.left, 0));
      }
    }
  }, [all, hover]);
  useEffect(() => () => timers.current.forEach((tm) => clearTimeout(tm.t)), []);
  useEffect(() => {
    if (!all.length) setHover(false);
  }, [all.length]);

  useLayoutEffect(() => {
    const next: Record<number, number> = {};
    nodes.current.forEach((el, id) => (next[id] = (el.firstElementChild as HTMLElement | null)?.scrollHeight ?? 0));
    if (Object.keys(next).some((k) => next[+k] !== heights[+k]) || Object.keys(next).length !== Object.keys(heights).length) setHeights(next);
  });

  if (typeof document === "undefined") return null;
  const shown = [...all].reverse(); // newest first
  const front = shown[0] ? heights[shown[0].id] : undefined;
  let lift = 0;
  return createPortal(
    <section className="tg-toaster" aria-live="polite" aria-label="Notifications" style={{ bottom: `var(--tg-toaster-offset, ${offset}px)` }}>
      {shown.map((t, i) => {
        const y = hover ? -lift : -i * 10;
        lift += (heights[t.id] ?? 0) + gap;
        const behind = !hover && i > 0;
        return (
          <div
            key={t.id}
            ref={(el) => void (el ? nodes.current.set(t.id, el) : nodes.current.delete(t.id))}
            className="tg-toaster__item"
            data-behind={behind || undefined}
            data-closing={t.closing || undefined}
            data-hidden={i >= visibleToasts || undefined}
            style={{
              zIndex: shown.length - i,
              transform: `translateX(-50%) translateY(${y}px) scale(${hover ? 1 : 1 - i * 0.05})`,
              height: behind && front ? front : undefined,
              ["--tg-toast-gap" as string]: `${gap}px`,
            }}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
          >
            <Toast kind={t.kind} icon={t.icon} action={t.action} onClose={Number.isFinite(t.duration) ? undefined : () => toast.dismiss(t.id)}>
              {t.text}
            </Toast>
          </div>
        );
      })}
    </section>,
    document.body,
  );
}

/** One message in an app's catalog: its kind, where it shows up, the words (a function for variables), a sample, and
 *  the label of its action pill if it has one ("Try again", "Undo"), so a design page draws it the way it really shows. */
export type Message<A extends unknown[] = []> = { kind: ToastKind; where: string; text: (...args: A) => string; sample?: A; icon?: boolean; action?: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyMessage = Message<any[]>;
type ArgsOf<M> = M extends Message<infer A> ? A : never;

/** message("success", "Settings → Free up space", (size: string) => `Freed ${size}`, ["4.5 GB"]), and with an action
 *  pill: message("error", "Save audio fails", () => "Couldn't save the clip.", [], { action: "Try again" }). The last
 *  argument can still be just `icon` (true or false). */
export const message = <A extends unknown[] = []>(
  kind: ToastKind,
  where: string,
  text: (...args: A) => string,
  sample?: A,
  opts?: boolean | { icon?: boolean; action?: string },
): Message<A> => ({
  kind,
  where,
  text,
  sample,
  icon: typeof opts === "boolean" ? opts : opts?.icon,
  action: typeof opts === "object" ? opts.action : undefined,
});


type Show = (text: string, opts: { kind: ToastKind; icon?: boolean }) => unknown;

/**
 * Turns a catalog into notify("freed", "4.5 GB"). Shows with <Toaster /> by default; pass `show` to use another
 * toaster (e.g. Sonner: (text, o) => sonner.custom((id) => <Toast {...o} onClick={() => sonner.dismiss(id)}>{text}</Toast>)).
 */
export function createNotify<M extends Record<string, AnyMessage>>(messages: M, show: Show = toast) {
  return function notify<K extends keyof M & string>(id: K, ...args: ArgsOf<M[K]>) {
    const m = messages[id];
    return show(m.text(...args), { kind: m.kind, icon: m.icon });
  };
}

/** Every message in a catalog with its kind, words, where it shows up and id, and a Show button: for a design page. */
export function MessageCatalog<M extends Record<string, AnyMessage>>({ messages, notify }: { messages: M; notify: (id: keyof M & string, ...args: never) => unknown }) {
  return (
    <div className="tg-messages">
      {(Object.keys(messages) as (keyof M & string)[]).map((id) => {
        const m = messages[id];
        const sample = (m.sample ?? []) as unknown[];
        return (
          <div key={id} className="tg-messages__row">
            <span className="tg-messages__kind" data-kind={m.kind}>
              {m.kind}
            </span>
            <span className="tg-messages__text">
              <span className="tg-messages__words">
                {m.text(...sample)}
                {m.action && <span className="tg-messages__action">{m.action}</span>}
              </span>
              <span className="tg-messages__where">
                {m.where} · <code>{id}</code>
              </span>
            </span>
            <Button size="sm" variant="secondary" onClick={() => (notify as (id: string, ...args: unknown[]) => unknown)(id, ...sample)}>
              Show
            </Button>
          </div>
        );
      })}
    </div>
  );
}

/** Every message in a catalog drawn as a real toast, side by side, so all the words can be reviewed at once. */
export function ToastGallery<M extends Record<string, AnyMessage>>({ messages, className }: { messages: M; className?: string }) {
  return (
    <div className={cx("tg-toast-gallery", className)}>
      {(Object.keys(messages) as (keyof M & string)[]).map((id) => {
        const m = messages[id];
        const text = m.text(...((m.sample ?? []) as unknown[]));
        return (
          <figure key={id} className="tg-toast-gallery__item">
            <Toast kind={m.kind} icon={m.icon} action={m.action ? { label: m.action, onClick: () => {} } : undefined} onClose={m.kind === "error" ? () => {} : undefined}>
              {text}
            </Toast>
            <figcaption>
              {m.where} · <code>{id}</code>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

// Everything toasts must stay off right now. One loop serves them all, so the toaster sits above the highest of them.
const keepClear = new Set<{ current: HTMLElement | null }>();
let clearFrame = 0;
let clearLast = "";

function placeToaster() {
  let lift = 28;
  const toasts = document.querySelectorAll<HTMLElement>(".tg-toaster__item, [data-sonner-toast]");
  const tall = Math.max(56, ...[...toasts].map((t) => t.offsetHeight));
  // Every frame, so a row that moves without resizing (the page settling, the dock tucking) is followed too; it only
  // writes on a change. Lifts only when something would be covered at the usual 28 px (by the tallest toast showing).
  for (const ref of keepClear) {
    const el = ref.current;
    if (!el?.isConnected) continue;
    const r = el.getBoundingClientRect();
    if (r.height && r.bottom + 12 > innerHeight - 28 - tall && r.top < innerHeight) lift = Math.max(lift, Math.round(innerHeight - r.top + 12));
  }
  const next = `${lift}px`;
  if (next !== clearLast) document.documentElement.style.setProperty("--tg-toaster-offset", (clearLast = next));
  clearFrame = requestAnimationFrame(placeToaster);
}

/**
 * Keeps toasts off an element at the bottom of the page (a step's Back and Start recording buttons). Pass a ref to that
 * element: when a toast would cover it, the toaster sits 12 px above it; otherwise toasts stay at the bottom. Several
 * can be on at once (`AppFrame` keeps toasts off its dock this way); the toaster clears the highest.
 */
export function useToastsAbove(ref: { current: HTMLElement | null }) {
  useEffect(() => {
    keepClear.add(ref);
    if (!clearFrame) placeToaster();
    return () => {
      keepClear.delete(ref);
      if (keepClear.size) return;
      cancelAnimationFrame(clearFrame);
      clearFrame = 0;
      clearLast = "";
      document.documentElement.style.removeProperty("--tg-toaster-offset");
    };
  }, [ref]);
}
