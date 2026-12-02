import { forwardRef, useEffect, useId, useState, type ButtonHTMLAttributes, type ComponentType, type HTMLAttributes, type ReactNode } from "react";

/** Anything that renders an icon at a size: the named icons, or `(p) => <Icon icon={SomeIcon} {...p} />`. */
export type IconLike = ComponentType<{ size?: number }>;
import { Tangi } from "./mascot/Tangi.js";
import { OS } from "./platform.js";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "link"
  | "danger"
  | "danger-solid"
  /** @deprecated Use `primary`. */
  | "recording"
  /** @deprecated Use `secondary`. */
  | "soft";
export type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg";
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize };

/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = "secondary", size = "lg", className, type = "button", ...rest }, ref) {
  return <button ref={ref} type={type} className={cx("tg-button", `tg-button--${variant}`, size !== "lg" && `tg-button--${size}`, className)} {...rest} />;
});

/** Buttons joined in a row (Archive | Report | Snooze): only the ends are rounded. */
export function ButtonGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div role="group" className={cx("tg-button-group", className)} {...rest} />;
}

/** Big option tile with a tinted icon well, e.g. Record / System audio / Upload on the opening screen. */
/** @deprecated An old exploration (a big choice between ways to start). Use `StartPills` with `selected` (choice pills). */
export const Tile = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { icon: IconLike; label: ReactNode; description?: ReactNode; active?: boolean }>(
  function Tile({ icon: I, label, description, active, className, type = "button", ...rest }, ref) {
    return (
      <button ref={ref} type={type} data-active={active || undefined} className={cx("tg-tile", className)} {...rest}>
        <span className="tg-tile__icon">
          <I size={20} />
        </span>
        <span className="tg-tile__text">
          <span>{label}</span>
          {description && <span className="tg-tile__description">{description}</span>}
        </span>
      </button>
    );
  },
);

export function Panel({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <section className={cx("tg-panel", className)} {...rest} />;
}

/** The big rounded brown feature card. */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("tg-card", className)} {...rest} />;
}

/** One title + subtitle style for every screen. */
export function PageHeader({ title, description, actions, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={className} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 24 }}>
      <div style={{ minWidth: 0, flex: "1 1 20rem" }}>
        <h1 className="tg-page-title">{title}</h1>
        {description && <p className="tg-page-subtitle" style={{ marginTop: 8 }}>{description}</p>}
      </div>
      {actions}
    </div>
  );
}

/** A screen with nothing in it yet: art on top (the tangerines hanging out, or your own `art`), a title, a line or two,
 *  one action. Centred in the page's height; `inline` sits inside a section or a table instead (80 px above and below, a section-size title).
 *  `mascot={false}` drops the art. */
export function EmptyState({ title, children, action, mascot = true, art, inline = false }: { title: ReactNode; children?: ReactNode; action?: ReactNode; mascot?: boolean; art?: ReactNode; inline?: boolean }) {
  return (
    <div
      className="tg-empty"
      style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: inline ? "80px 24px" : "24px", minHeight: inline ? undefined : "calc(100vh - 14rem)", textAlign: "center" }}
    >
      {mascot && (art ?? <Tangi height={110} followPointer={false} />)}
      <h2 className={inline ? "tg-section-title" : "tg-page-title"} style={{ marginTop: 20 }}>{title}</h2>
      {children && <p className="tg-page-subtitle" style={{ marginTop: 8, maxWidth: "24rem" }}>{children}</p>}
      {action && <div style={{ marginTop: 20 }}>{action}</div>}
    </div>
  );
}

/** Mascot speech bubble, in the thin handwriting font. */
export function SpeechBubble({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("tg-bubble", className)} {...rest} />;
}

const KEY_LABELS: Record<string, string | Record<"mac" | "other", string>> = {
  mod: { mac: "⌘", other: "Ctrl" },
  cmd: "⌘",
  ctrl: { mac: "⌃", other: "Ctrl" },
  shift: { mac: "⇧", other: "Shift" },
  alt: { mac: "⌥", other: "Alt" },
  enter: "↵",
  escape: "Esc",
  esc: "Esc",
  backspace: { mac: "⌫", other: "Backspace" },
  space: "Space",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
};
/** "mod+enter" → "⌘↵" on a Mac, "Ctrl+↵" on Windows and Linux. Pass `os` to show another computer's keys. */
export function keyLabel(combo: string, os: OS = OS) {
  const mac = os === "mac";
  const parts = combo.toLowerCase().split("+").map((k) => {
    const l = KEY_LABELS[k];
    return l === undefined ? k.toUpperCase() : typeof l === "string" ? l : mac ? l.mac : l.other;
  });
  return parts.join(mac ? "" : "+");
}

/** A little key hint, e.g. <Keys combo="mod+enter" /> → ⌘↵ (Ctrl+↵ on Windows and Linux). */
export function Keys({ combo, os, className }: { combo: string; os?: OS; className?: string }) {
  return <kbd className={cx("tg-keys", className)}>{keyLabel(combo, os)}</kbd>;
}

const heights = Array.from({ length: 56 }, (_, i) => 0.18 + 0.82 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)));

export function Waveform({ playing = false, className }: { playing?: boolean; className?: string }) {
  return (
    <div className={cx("tg-waveform", playing && "tg-waveform--playing", className)} aria-hidden>
      {heights.map((h, i) => (
        <span key={i} style={{ height: `${h * 100}%`, animationDelay: `${(i % 11) * 60}ms` }} />
      ))}
    </div>
  );
}

/** Asks "Sure?" on the first click and only acts on the second (no native confirm dialogs). */
export function ConfirmButton({ onConfirm, children, sure = "Sure?", className, title }: { onConfirm: () => void; children: ReactNode; sure?: ReactNode; className?: string; title?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <Button
      size="sm"
      variant={armed ? "danger" : "ghost"}
      title={title}
      aria-label={title}
      onClick={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))}
      className={className}
    >
      {armed ? sure : children}
    </Button>
  );
}

/** The six blob shapes an orb can take (Tangi Voice's voices): lobes, how deep they go, where they start. */
const ORB_SHAPES = [
  { lobes: 6, amp: 0.1, phase: 0 }, // flower
  { lobes: 5, amp: 0.13, phase: 0.6 }, // cloud
  { lobes: 8, amp: 0.07, phase: 0.2 }, // scalloped
  { lobes: 7, amp: 0.12, phase: 1 }, // petal
  { lobes: 4, amp: 0.14, phase: 0.4 }, // soft clover
  { lobes: 9, amp: 0.06, phase: 0 }, // sun
];
const orbPaths = new Map<number, string>();
function orbPath(i: number) {
  const hit = orbPaths.get(i);
  if (hit) return hit;
  const { lobes, amp, phase } = ORB_SHAPES[i % ORB_SHAPES.length];
  const pts = Array.from({ length: 96 }, (_, k) => {
    const a = (k / 96) * Math.PI * 2;
    const r = 44 * (1 - amp) + 44 * amp * Math.cos(lobes * a + phase);
    return `${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`;
  });
  const d = `M${pts.join("L")}Z`;
  orbPaths.set(i, d);
  return d;
}

/** A soft blob tinted by `hue`; the hue also picks one of six shapes. */
function Orb({ hue, size, playing, muted, className }: { hue: number; size: number; playing?: boolean; muted?: boolean; className?: string }) {
  const id = `tg-orb${useId().replace(/:/g, "")}`;
  const shape = Math.abs(Math.round(hue / 20)) % ORB_SHAPES.length;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden data-playing={playing || undefined} data-muted={muted || undefined} className={cx("tg-avatar tg-avatar--orb", className)}>
      <defs>
        <radialGradient id={id} cx="32%" cy="26%" r="80%">
          <stop offset="0" stopColor={`hsl(${hue} 95% 78%)`} />
          <stop offset="0.6" stopColor={`hsl(${hue} 85% 58%)`} />
          <stop offset="1" stopColor={`hsl(${hue} 75% 42%)`} />
        </radialGradient>
      </defs>
      <path d={orbPath(shape)} fill={`url(#${id})`} stroke={`hsl(${hue} 70% 34%)`} strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx="36" cy="32" rx="11" ry="6" fill="#fff" opacity="0.45" transform="rotate(-30 36 32)" />
    </svg>
  );
}

type AvatarCommon = {
  size?: number;
  playing?: boolean;
  /** Grey and faded: a voice that's broken (made from a silent recording). */
  muted?: boolean;
  /** A small mark on its top-right edge, on an `app-box` ring (a red alert). */
  badge?: ReactNode;
  alt?: string;
  className?: string;
};
export type AvatarProps = AvatarCommon & ({ kind?: "cover" | "photo" | "fruit"; src: string; hue?: never } | { kind: "orb"; hue: number; src?: string });

/** A voice's picture in a circle. `kind`: "cover" (generated AI cover art, no outline), "photo" (an upload, thin 10% ring),
 *  "fruit" (a fruit friend, not cropped) or "orb" (no picture: a soft blob drawn from `hue`, which also picks one of six
 *  shapes; with a `src` it shows that as a photo). `playing` adds a soft accent glow; `muted` greys it out; `badge` sits
 *  on its top-right edge. */
export function Avatar(props: AvatarProps) {
  const { size = 32, kind = "photo", playing, muted, badge, alt = "", className } = props;
  const pic =
    kind === "orb" && !props.src ? (
      <Orb hue={props.hue ?? 0} size={size} playing={playing} muted={muted} className={badge == null ? className : undefined} />
    ) : (
      <img
        src={props.src}
        alt={alt}
        width={size}
        height={size}
        draggable={false}
        data-playing={playing || undefined}
        data-muted={muted || undefined}
        className={cx("tg-avatar", `tg-avatar--${kind === "orb" ? "photo" : kind}`, badge == null && className)}
      />
    );
  if (badge == null) return pic;
  return (
    <span className={cx("tg-avatar-wrap", className)}>
      {pic}
      <span className="tg-avatar__badge">{badge}</span>
    </span>
  );
}
