import { Children, forwardRef, useEffect, useState, type ButtonHTMLAttributes, type ComponentType, type HTMLAttributes, type ReactNode } from "react";

/** Anything that renders an icon at a size: the named icons, or `(p) => <Icon icon={SomeIcon} {...p} />`. */
export type IconLike = ComponentType<{ size?: number }>;
import { Tangi } from "./mascot/Tangi.js";
import { FRIENDS } from "./friends.js";
import { OS } from "./platform.js";
import { CaretRight, KeyCommand, KeyEnter, KeyOption, Play, Stop } from "./icons.js";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type ButtonVariant =
  | "primary"
  | "secondary"
  /** @deprecated Looks the same as `secondary` since "All outline" (Dec 5): leave `variant` out. */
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
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Its action is running (deleting, saving): the button is disabled and a thin ring takes the icon's place (an icon
   *  button) or sits before the words. Say what's happening nearby too (" · deleting…"). Decided Dec 5. */
  busy?: boolean;
  /** While `busy`, the action can really be stopped (a download, making a sentence again): the button stays clickable,
   *  a small stop square shows inside the ring on hover and focus, and clicking calls this. Decided Dec 5. */
  onStop?: () => void;
  /** While `busy`, actual progress (0 to 1). Without it, the ring fills at an estimated pace. */
  progress?: number;
};

/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. `busy` while its action runs. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = "secondary", size = "lg", busy, onStop, progress, disabled, onClick, children, className, type = "button", ...rest }, ref) {
  const stoppable = busy && !!onStop;
  const ring = busy && <BusyRing size={size.endsWith("xs") ? 14 : 18} progress={progress} stop={stoppable} />;
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || (busy && !stoppable)}
      aria-busy={busy || undefined}
      data-stop={stoppable || undefined}
      onClick={stoppable ? () => onStop!() : onClick}
      className={cx("tg-button", `tg-button--${variant}`, size !== "lg" && `tg-button--${size}`, className)}
      {...rest}
    >
      {busy && size.startsWith("icon") ? ring : (
        <>
          {ring}
          {children}
        </>
      )}
    </button>
  );
});

/** A choice made in a dialog: up to four 20 px logos, its label and an arrow, or "Set up" before a choice. */
export const ChoiceButton = forwardRef<HTMLButtonElement, Omit<ButtonProps, "children" | "size" | "variant"> & { label?: string; logos?: ReactNode }>(function ChoiceButton({ label, logos, className, ...rest }, ref) {
  const pictures = Children.toArray(logos).slice(0, 4);
  return (
    <Button {...rest} ref={ref} size="lg" variant="secondary" aria-haspopup={rest["aria-haspopup"] ?? "dialog"} className={cx("tg-choice-button", className)}>
      {label ? (
        <>
          {pictures.length > 0 && <span className="tg-choice-button__logos" aria-hidden>{pictures}</span>}
          <span className="tg-choice-button__label">{label}</span>
          <CaretRight className="tg-choice-button__caret" />
        </>
      ) : "Set up"}
    </Button>
  );
});

/** A filling ring, never a spinner. `progress` is actual progress (0 to 1); without it the ring moves at an estimated
 *  pace and slows before completion. Its line stays the same CSS-pixel width at every size. With `stop`, a small square
 *  shows inside it while its button is pointed at or focused. */
export function BusyRing({ size = 18, progress, stop, strokeWidth = 1.6 }: { size?: number; progress?: number; stop?: boolean; strokeWidth?: number }) {
  const [estimated, setEstimated] = useState(0);
  const estimating = progress == null;
  useEffect(() => {
    if (!estimating) return;
    const start = Date.now();
    setEstimated(0);
    const timer = setInterval(() => {
      const t = (Date.now() - start) / 4000;
      setEstimated(t < 1 ? 0.9 * t : 0.9 + 0.05 * (1 - Math.exp(-(t - 1))));
    }, 250);
    return () => clearInterval(timer);
  }, [estimating]);
  const r = 7.25;
  const c = 2 * Math.PI * r;
  const done = Math.max(0, Math.min(1, progress ?? estimated));
  const scaledStroke = strokeWidth * 18 / Math.max(1, size);
  return (
    <span aria-hidden className="tg-busy-ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 18 18">
        <circle cx="9" cy="9" r={r} className="tg-busy-ring__track" style={{ strokeWidth: scaledStroke }} />
        <circle cx="9" cy="9" r={r} className="tg-busy-ring__arc" style={{ strokeWidth: scaledStroke }} strokeDasharray={c} strokeDashoffset={c * (1 - done)} />
      </svg>
      {stop && <span className="tg-busy-ring__stop" />}
    </span>
  );
}

/** Buttons joined in a row (Archive | Report | Snooze): only the ends are rounded. */
export function ButtonGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div role="group" className={cx("tg-button-group", className)} {...rest} />;
}

/** @deprecated The same white box as `Card` (decided Dec 6: one name, Card). Still works. */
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
/** @deprecated Dec 5: no app shows it; it lives in Figma (Design System to check). */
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

/** A shortcut as soft keycaps, one per key, the same in tooltips and shortcut lists (decided Dec 5):
 *  <Keys combo="mod+enter" /> → ⌘ ↵ on a Mac (glyphs for ⌘ ⌥ ↵), Ctrl ↵ elsewhere. */
export function Keys({ combo, os = OS, className }: { combo: string; os?: OS; className?: string }) {
  const mac = os === "mac";
  const glyphs: Record<string, typeof KeyCommand> = mac ? { mod: KeyCommand, cmd: KeyCommand, alt: KeyOption, enter: KeyEnter } : { enter: KeyEnter };
  return (
    <kbd className={cx("tg-keys", className)} aria-label={keyLabel(combo, os)}>
      {combo
        .toLowerCase()
        .split("+")
        .map((k, i) => {
          const G = glyphs[k];
          return (
            <span key={i} aria-hidden>
              {G ? <G size={12} weight="bold" /> : keyLabel(k, os)}
            </span>
          );
        })}
    </kbd>
  );
}

const heights = Array.from({ length: 56 }, (_, i) => 0.18 + 0.82 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)));

/** @deprecated An old exploration (Dec 5): no Tangi app uses it, only Tangi Voice's landing page. Kept so that page
 *  still works; not shown in the showcase. */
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

type AvatarCommon = {
  size?: number;
  /** Playing: a 2 px accent ring with a 2 px gap around the picture, the same for photos, covers and fruit (no glow).
   *  Pass it (even `false`) on a picture that can play, so the ring fades in and out. */
  playing?: boolean;
  /** Grey and faded: a voice that's broken (made from a silent recording). */
  muted?: boolean;
  /** A small mark on its top-right edge, on an `app-box` ring (a red alert). */
  badge?: ReactNode;
  alt?: string;
  className?: string;
};
export type AvatarProps = AvatarCommon &
  (
    | { kind?: "cover" | "photo" | "fruit"; src: string; hue?: never }
    /** @deprecated Orbs are gone (Dec 5): a voice with no picture shows Tangi. Use `kind="fruit"` with Tangi's picture. */
    | { kind: "orb"; hue: number; src?: string }
  );

/** The picture a voice with no picture of its own shows: Tangi. */
const TANGI_PICTURE = FRIENDS.find((f) => f.id === "tangi")!.url;

/** A voice's picture in a circle. `kind`: "cover" (generated AI cover art, no outline), "photo" (an upload, thin 10% ring)
 *  or "fruit" (a fruit friend, not cropped). A voice with no picture shows Tangi (decided Dec 5); the old `kind="orb"`
 *  still works and draws Tangi too. `playing` puts a soft accent circle behind it (decided Dec 6, "Soft ring"); `muted` greys
 *  it out; `badge` sits on its top-right edge. A picture that plays when clicked is an `AvatarPlay`. */
export function Avatar(props: AvatarProps) {
  const { size = 32, playing, muted, badge, alt = "", className } = props;
  const noPicture = props.kind === "orb" && !props.src;
  const kind = noPicture ? "fruit" : props.kind === "orb" ? "photo" : (props.kind ?? "photo");
  const pic = (
    <img
      src={noPicture ? TANGI_PICTURE : props.src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      data-muted={muted || undefined}
      className={cx("tg-avatar", `tg-avatar--${kind}`, badge == null && playing === undefined && className)}
    />
  );
  if (badge == null && playing === undefined) return pic;
  return (
    <span className={cx("tg-avatar-wrap", className)} data-playing={playing || undefined}>
      {pic}
      {badge != null && <span className="tg-avatar__badge">{badge}</span>}
    </span>
  );
}

/** A voice's picture that plays it when clicked: a small white button with the accent play glyph shows on hover and
 *  focus, and while it plays a soft accent circle sits behind the picture (decided Dec 6, "Soft ring") and the button
 *  shows Stop. `busy` (the voice is being made) shows the busy ring. Photos, covers and fruit look the same. `corner`:
 *  one small button of its own (Change picture) on the picture's lower right, over the picture and under the play
 *  button (decided Dec 6). */
export function AvatarPlay({ playing = false, busy, label, onClick, corner, className, ...avatar }: AvatarProps & { playing?: boolean; busy?: boolean; label: string; onClick: () => void; corner?: ReactNode }) {
  const play = (
    <button type="button" onClick={onClick} aria-label={playing || busy ? `Stop ${label}` : `Play ${label}`} title={playing || busy ? "Stop" : "Play"} data-on={playing || busy || undefined} className={cx("tg-avatar-play", className)}>
      <Avatar {...(avatar as AvatarProps)} playing={playing} />
      <span className="tg-avatar-play__button" aria-hidden>
        {busy ? <BusyRing size={14} /> : playing ? <Stop variant="filled" size={12} /> : <Play variant="filled" size={12} />}
      </span>
    </button>
  );
  if (corner == null) return play;
  return (
    <span className="tg-avatar-play-wrap" data-on={playing || busy || undefined}>
      {play}
      <span className="tg-avatar-play__corner">{corner}</span>
    </span>
  );
}
