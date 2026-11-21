import { forwardRef, useEffect, useState, type ButtonHTMLAttributes, type ComponentType, type HTMLAttributes, type ReactNode } from "react";

/** Anything that renders an icon at a size: the named icons, or `(p) => <Icon icon={SomeIcon} {...p} />`. */
export type IconLike = ComponentType<{ size?: number }>;
import { TangiPair } from "./mascot/TangiPair.js";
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
    <div className={className} style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 24 }}>
      <div style={{ minWidth: 0, flex: "1 1 20rem" }}>
        <h1 className="tg-page-title">{title}</h1>
        {description && <p className="tg-page-subtitle" style={{ marginTop: 8 }}>{description}</p>}
      </div>
      {actions}
    </div>
  );
}

/** Friendly placeholder with the tangerines hanging out. */
export function EmptyState({ title, children, action, mascot = true }: { title: ReactNode; children?: ReactNode; action?: ReactNode; mascot?: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "56px 24px", textAlign: "center" }}>
      {mascot && <TangiPair height={110} followPointer={false} />}
      <h2 className="tg-page-title" style={{ marginTop: 20 }}>{title}</h2>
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

/** A voice's picture in a circle. `kind`: "cover" (generated AI cover art, no outline), "photo" (an upload, thin 10% ring)
 *  or "fruit" (a fruit friend, not cropped). `playing` adds a soft accent glow. */
export function Avatar({ src, size = 32, kind = "photo", playing, alt = "", className }: { src: string; size?: number; kind?: "cover" | "photo" | "fruit"; playing?: boolean; alt?: string; className?: string }) {
  return <img src={src} alt={alt} width={size} height={size} draggable={false} data-playing={playing || undefined} className={cx("tg-avatar", `tg-avatar--${kind}`, className)} />;
}
