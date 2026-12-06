import { forwardRef, useEffect, useId, useState, type ButtonHTMLAttributes, type CSSProperties, type ComponentType, type HTMLAttributes, type ReactNode } from "react";

/** Anything that renders an icon at a size: the named icons, or `(p) => <Icon icon={SomeIcon} {...p} />`. */
export type IconLike = ComponentType<{ size?: number }>;
import { Tangi } from "./mascot/Tangi.js";
import { FRIENDS } from "./friends.js";
import { OS } from "./platform.js";
import { KeyCommand, KeyEnter, KeyOption, Play, Stop } from "./icons.js";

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
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Its action is running (deleting, saving): the button is disabled and a Spinner takes the icon's place (an icon
   *  button) or sits before the words. Say what's happening nearby too (" · deleting…"). Decided Dec 5. */
  busy?: boolean;
};

/** Flat pill button. One `primary` per screen for the next step (Stop recording too); `secondary` for everything else;
 *  `outline` for a quieter bordered one; `ghost` in toolbars; `link` for an action that reads like a link; `danger` to
 *  delete. An icon goes before the words, except an arrow or caret that says "next" or "opens", which goes after. Sizes: lg 38 (default), md 34, sm 30,
 *  xs 24; square icon buttons icon-xs 24, icon-sm 28, icon 32, icon-lg 38. `busy` while its action runs. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = "secondary", size = "lg", busy, disabled, children, className, type = "button", ...rest }, ref) {
  const spin = busy && <span aria-hidden className="tg-spinner" style={{ width: size.endsWith("xs") ? 12 : 16, height: size.endsWith("xs") ? 12 : 16 }} />;
  return (
    <button ref={ref} type={type} disabled={disabled || busy} aria-busy={busy || undefined} className={cx("tg-button", `tg-button--${variant}`, size !== "lg" && `tg-button--${size}`, className)} {...rest}>
      {busy && size.startsWith("icon") ? spin : (
        <>
          {spin}
          {children}
        </>
      )}
    </button>
  );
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
 *  still works and draws Tangi too. `playing` rings it in the accent (decided Dec 5: "Button and ring"); `muted` greys
 *  it out; `badge` sits on its top-right edge. A picture that plays when clicked is an `AvatarPlay`. */
export function Avatar(props: AvatarProps) {
  const { size = 32, playing, muted, badge, alt = "", className } = props;
  const noPicture = props.kind === "orb" && !props.src;
  const kind = noPicture ? "fruit" : props.kind === "orb" ? "photo" : (props.kind ?? "photo");
  // A fruit friend isn't round, so its playing ring traces its own outline (decided Dec 5): an SVG filter grows its
  // shape by 2 px (the gap, left see-through) and 4 px, and paints the difference in the accent.
  const ringId = `tg-ring${useId().replace(/:/g, "")}`;
  const traced = kind === "fruit" && playing !== undefined;
  const pic = (
    <img
      src={noPicture ? TANGI_PICTURE : props.src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      data-muted={muted || undefined}
      data-traced={traced || undefined}
      style={traced ? ({ "--tg-ring": `url(#${ringId})` } as CSSProperties) : undefined}
      className={cx("tg-avatar", `tg-avatar--${kind}`, badge == null && playing === undefined && className)}
    />
  );
  if (badge == null && playing === undefined) return pic;
  return (
    <span className={cx("tg-avatar-wrap", className)} data-playing={playing || undefined} data-traced={traced || undefined}>
      {traced && (
        <svg className="tg-avatar__ring" aria-hidden width="0" height="0">
          <filter id={ringId} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
            {/* Grown round, not square: a blur turned back into a hard edge. */}
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="gapBlur" />
            <feComponentTransfer in="gapBlur" result="gap">
              <feFuncA type="linear" slope="50" intercept="-3.35" />
            </feComponentTransfer>
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="outerBlur" />
            <feComponentTransfer in="outerBlur" result="outer">
              <feFuncA type="linear" slope="50" intercept="-2.6" />
            </feComponentTransfer>
            <feComposite in="outer" in2="gap" operator="out" result="band" />
            <feFlood className="tg-avatar__ring-colour" />
            <feComposite in2="band" operator="in" result="ring" />
            <feMerge>
              <feMergeNode in="ring" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </svg>
      )}
      {pic}
      {badge != null && <span className="tg-avatar__badge">{badge}</span>}
    </span>
  );
}

/** A voice's picture that plays it when clicked ("Button and ring", decided Dec 5): a small white button with the
 *  accent play glyph shows on hover and focus, and while it plays the picture gets the accent ring and the button shows
 *  Stop. `busy` (the voice is being made) shows a Spinner in the button. Photos, covers and fruit look the same. */
export function AvatarPlay({ playing = false, busy, label, onClick, className, ...avatar }: AvatarProps & { playing?: boolean; busy?: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={playing || busy ? `Stop ${label}` : `Play ${label}`} title={playing || busy ? "Stop" : "Play"} data-on={playing || busy || undefined} className={cx("tg-avatar-play", className)}>
      <Avatar {...(avatar as AvatarProps)} playing={playing} />
      <span className="tg-avatar-play__button" aria-hidden>
        {busy ? <span className="tg-spinner" style={{ width: 12, height: 12 }} /> : playing ? <Stop variant="filled" size={12} /> : <Play variant="filled" size={12} />}
      </span>
    </button>
  );
}
