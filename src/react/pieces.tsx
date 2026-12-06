// Pieces brought in from Tangi Voice: tiles, rails, pills, menus, the script box, recording bars.
import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ComponentType,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { HourglassIcon } from "@hugeicons/core-free-icons";
import { cx, Button, type IconLike } from "./components.js";
import { OptionCheck, Picked, SearchField } from "./controls.js";
import { CaretDown, CaretRight, Check, Info, Stop, Trash, icon } from "./icons.js";
import { Tooltip } from "./tooltip.js";
import { PickerTrigger, type PickerVariant } from "./picker.js";
import { EDGE, GAP, fitMenuWidth, moveBetweenRows, useAnchoredMenu, withTip } from "./anchor.js";
import { scriptProps } from "./catalog.js";
import { useSlide } from "./slide.js";

const Hourglass = icon(HourglassIcon, "Hourglass");

// ---------- Picture tiles: Theme and Layout ----------

/** A theme's two colours: `strong` (its buttons) and `soft` (its light tint; defaults to strong mixed into the card). */
export type ThemeColors = { strong: string; soft?: string };

/** One colour theme as a tiny window: a top bar, a card with two lines, the soft dot beside the strong button.
 *  Picked, it gets the accent ring and a light tick on the button. Put several in `ThemeTiles`. */
export function ThemeTile({
  name,
  colors,
  selected = false,
  className,
  style,
  type = "button",
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "name" | "color"> & { name: ReactNode; colors: ThemeColors; selected?: boolean }) {
  const vars = {
    "--tg-theme-strong": colors.strong,
    "--tg-theme-soft": colors.soft ?? `color-mix(in srgb, ${colors.strong} 35%, var(--tangi-app-box))`,
    ...style,
  } as CSSProperties;
  return (
    <button type={type} role="radio" aria-checked={selected} className={cx("tg-pick-tile tg-theme-tile", className)} style={vars} {...rest}>
      <span className="tg-pick-tile__preview" aria-hidden>
        <span className="tg-theme-tile__card" />
        <span className="tg-theme-tile__swatches">
          <span className="tg-theme-tile__soft" />
          <span className="tg-theme-tile__strong">{selected && <Check size={14} weight="bold" />}</span>
        </span>
      </span>
      <span>{name}</span>
    </button>
  );
}

/** The Look tiles' frame with any picture inside (decided Dec 5, from Tangi Flags): a 68 px picture above its name, an
 *  accent ring when picked. For one of a few looks where a small picture shows the difference (flag palettes, card
 *  styles). Colour themes and menu layouts have their own: ThemeTile and LayoutTile. Put them in `PickTiles`. */
export function PickTile({
  name,
  selected = false,
  className,
  children,
  type = "button",
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "name"> & { name: ReactNode; selected?: boolean }) {
  return (
    <button type={type} role="radio" aria-checked={selected} className={cx("tg-pick-tile", className)} {...rest}>
      <span className="tg-pick-tile__preview tg-pick-tile__picture" aria-hidden>
        {children}
      </span>
      <span>{name}</span>
    </button>
  );
}

/** A row of `PickTile`s (a radio group), two to four across. */
export function PickTiles({ label, className, ...rest }: HTMLAttributes<HTMLDivElement> & { label: string }) {
  return <div role="radiogroup" aria-label={label} className={cx("tg-pick-tiles tg-pick-tiles--wide", className)} {...rest} />;
}

/** A row of `ThemeTile`s (a radio group). */
export function ThemeTiles({ label = "Theme", className, ...rest }: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return <div role="radiogroup" aria-label={label} className={cx("tg-pick-tiles tg-pick-tiles--themes", className)} {...rest} />;
}

export type LayoutKind = "side" | "top" | "dock" | "floatie";
const LAYOUT_NAMES: Record<LayoutKind, string> = { side: "Side", top: "Top", dock: "Dock", floatie: "Floatie" };

const fill = (v: string) => ({ fill: `var(--tg-lt-${v})` });
const CARD_W = 40;
const CARD_H = 14;
/** The page's content, the same in every layout: a card with two lines, centred in the area given. */
function PageCard({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const cx0 = x + (w - CARD_W) / 2;
  const cy0 = y + (h - CARD_H) / 2;
  return (
    <>
      <rect x={cx0} y={cy0} width={CARD_W} height={CARD_H} rx="2.5" style={fill("box")} />
      <rect x={cx0 + 4} y={cy0 + 4.2} width="24" height="2.2" rx="1.1" style={fill("line")} />
      <rect x={cx0 + 4} y={cy0 + 8.4} width="16" height="2.2" rx="1.1" style={fill("line")} />
    </>
  );
}
const dot = (x: number, y: number, on = false) => <circle key={`${x}-${y}`} cx={x} cy={y} r={on ? 1.9 : 1.6} style={fill(on ? "on" : "dot")} />;

/** The compact look (decided Nov 17): one page colour with a thin line where the menu ends, like the app itself.
 *  Tiles are wider than 2:1, so the drawing fits by height and the page colour fills the sides. Side and Floatie draw
 *  the menu in its own layer pinned to the left edge, with the card centred in the room the menu leaves. */
function LayoutDrawing({ kind }: { kind: LayoutKind }) {
  if (kind === "side" || kind === "floatie") {
    const shift = kind === "side" ? 7 : 0;
    return (
      <>
        <svg viewBox="0 0 80 40" preserveAspectRatio="xMinYMid meet" overflow="visible" aria-hidden>
          {kind === "side" ? (
            <>
              <rect x="13.5" y="-40" width=".7" height="120" style={fill("line")} />
              <rect x="3" y="4" width="8" height="7" rx="3.5" style={fill("pill")} />
              {dot(7, 7.5, true)}
              {[14, 19.5, 25].map((y) => dot(7, y))}
            </>
          ) : (
            <>
              <circle cx="7" cy="6.5" r="3.5" style={fill("on")} />
              <rect x="3.5" y="12" width="20" height="17.5" rx="3" style={fill("box")} />
              <rect x="5" y="13.5" width="17" height="5" rx="2" style={fill("pill")} />
              {[16, 21, 26].map((y, i) => (
                <rect key={y} x="7" y={y - 0.9} width={i === 0 ? 10 : 11} height="1.8" rx=".9" style={fill(i === 0 ? "on" : "dot")} />
              ))}
            </>
          )}
        </svg>
        <svg viewBox="0 0 80 40" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-hidden>
          <PageCard x={shift} y={0} w={80} h={40} />
        </svg>
      </>
    );
  }
  return (
    <svg viewBox="0 0 80 40" preserveAspectRatio="xMidYMid meet" overflow="visible" aria-hidden>
      {kind === "top" && (
        <>
          <rect x="28" y="2" width="9" height="7" rx="3.5" style={fill("pill")} />
          {dot(32.5, 5.5, true)}
          {[39, 44.5, 50].map((x) => dot(x, 5.5))}
          <rect x="-80" y="10.5" width="240" height=".7" style={fill("line")} />
          <PageCard x={0} y={11.2} w={80} h={28.8} />
        </>
      )}
      {kind === "dock" && (
        <>
          <PageCard x={0} y={0} w={80} h={30} />
          <rect x="27" y="30" width="26" height="7" rx="3.5" style={fill("box")} />
          <rect x="28.5" y="31" width="8" height="5" rx="2.5" style={fill("pill")} />
          {dot(32.5, 33.5, true)}
          {[38.5, 44, 49.5].map((x) => dot(x, 33.5))}
        </>
      )}
    </svg>
  );
}

/** Where the menu sits (Side, Top, Dock, Floatie), drawn small in the current theme, the same height as a theme tile.
 *  Every kind draws the same page card. Picked, it gets the accent ring. Put several in `LayoutTiles`. */
export function LayoutTile({
  kind,
  name,
  selected = false,
  className,
  type = "button",
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "name"> & { kind: LayoutKind; name?: ReactNode; selected?: boolean }) {
  return (
    <button type={type} role="radio" aria-checked={selected} className={cx("tg-pick-tile tg-layout-tile", className)} {...rest}>
      <span className="tg-pick-tile__preview">
        <LayoutDrawing kind={kind} />
      </span>
      <span>{name ?? LAYOUT_NAMES[kind]}</span>
    </button>
  );
}

/** A row of `LayoutTile`s (a radio group). */
export function LayoutTiles({ label = "Layout", className, ...rest }: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return <div role="radiogroup" aria-label={label} className={cx("tg-pick-tiles tg-pick-tiles--wide", className)} {...rest} />;
}

// ---------- Icon rail ----------

/** How the chosen place is marked: a peach pill (default), an ink pill, a soft grey pill, an outline, a short line
 *  beside it, a dot under it, or bold only (the icon turns solid). */
export type RailLook = "peach" | "ink" | "grey" | "outline" | "line" | "dot" | "bold";
/** `keys`: the place's shortcut (e.g. "mod+1"), shown as a keys-only tip by `TitleTips`. */
export type RailItem<T extends string = string> = { id: T; label: string; icon: IconLike; activeIcon?: IconLike; keys?: string };

/** The menu down the left for four or five main places: 22 px icons with their names under them. `logo` sits on top,
 *  `footer` (a `RailButton`, usually Settings) at the bottom. */
export function Rail<T extends string>({
  items,
  value,
  onChange,
  look = "peach",
  logo,
  footer,
  label = "Main",
  className,
  style,
}: {
  items: RailItem<T>[];
  value?: T;
  onChange: (id: T) => void;
  look?: RailLook;
  logo?: ReactNode;
  footer?: ReactNode;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <nav aria-label={label} data-look={look} data-slide-root="" className={cx("tg-rail", className)} style={style}>
      {logo && <div className="tg-rail__logo">{logo}</div>}
      {items.map(({ id, label: name, icon: I, activeIcon, keys }) => {
        const on = id === value;
        const Shown = on && activeIcon ? activeIcon : I;
        return (
          <button key={id} type="button" className="tg-rail__item" aria-current={on ? "page" : undefined} data-keys={keys} onClick={() => onChange(id)}>
            <span className="tg-rail__pill">
              {on && <SlidePill id="rail-pill" dep={value} radius={18} />}
              <Shown size={22} />
            </span>
            {name}
            {on && (look === "line" || look === "dot") && <SlideMark className="tg-rail__mark" dep={value} />}
          </button>
        );
      })}
      {footer && (
        <>
          <div className="tg-rail__spacer" />
          {footer}
        </>
      )}
    </nav>
  );
}

/** The chosen place's pill: it slides from the old place to the new one whenever `dep` changes. Its colour comes from
 *  the nav's `data-look` (--tg-pick). */
export function SlidePill({ id, dep, radius, className }: { id: string; dep: unknown; radius: number; className?: string }) {
  const ref = useSlide<HTMLSpanElement>(id, dep, radius);
  return <span ref={ref} aria-hidden className={cx("tg-slide-pill", className)} style={{ borderRadius: radius }} />;
}

/** The Line or Dot look's mark beside or under the chosen place; it slides between places too. */
export function SlideMark({ dep, className }: { dep: unknown; className?: string }) {
  const ref = useSlide<HTMLSpanElement>("nav-mark", dep, 9999);
  return <span ref={ref} aria-hidden className={cx("tg-slide-mark", className)} />;
}

/** An icon-only place in a `Rail` (Settings at the bottom): a 40 px square marked like the rail's items. */
export const RailButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string; current?: boolean }>(function RailButton(
  { label, current, className, type = "button", ...rest },
  ref,
) {
  return <button ref={ref} type={type} aria-label={label} title={label} aria-current={current ? "page" : undefined} className={cx("tg-rail__button", className)} {...rest} />;
});

// ---------- Start pill ----------

/** A white pill with a tinted round well and a short label. No subtitle. Put them in `StartPills`.
 *  - A way in (Record / System audio / Upload): `icon` and `onClick`.
 *  - One of a few choices (the first run's theme and colour): add `selected` (true or false) and it becomes a radio;
 *    the picked one takes the selected row colour and its icon fills.
 *  - A colour choice: `swatch` (a CSS colour) instead of `icon`; the well is tinted in that colour with a dot of it.
 *  - `hideLabel`: a 56 px circle with no words; the label becomes its name and tooltip. With `swatch` it is one
 *    40 px dot on the plain pill (no tinted well), as big as a named pill's circle. A row of these stays on one line. */
export const StartPill = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { icon?: ComponentType<{ size?: number; weight?: "regular" | "bold" | "fill" }>; swatch?: string; label: ReactNode; selected?: boolean; hideLabel?: boolean }
>(function StartPill({ icon: I, swatch, label, selected, hideLabel, className, style, type = "button", ...rest }, ref) {
  const name = typeof label === "string" ? label : undefined;
  const choice = selected !== undefined;
  const vars = swatch ? ({ "--tg-swatch": swatch, ...style } as CSSProperties) : style;
  return (
    <button
      ref={ref}
      type={type}
      role={choice ? "radio" : undefined}
      aria-checked={choice ? selected : undefined}
      className={cx("tg-start-pill", swatch && "tg-start-pill--swatch", hideLabel && "tg-start-pill--well-only", className)}
      style={vars}
      aria-label={hideLabel ? name : undefined}
      title={hideLabel ? name : undefined}
      {...rest}
    >
      <span className="tg-start-pill__well" aria-hidden>
        {swatch ? <span className="tg-start-pill__dot" /> : I && <I size={20} weight={selected ? "fill" : "regular"} />}
      </span>
      {!hideLabel && label}
    </button>
  );
});

/** A row of `StartPill`s. Give it `label` when the pills are choices, so it reads as one radio group. */
export function StartPills({ label, className, ...rest }: HTMLAttributes<HTMLDivElement> & { label?: string }) {
  return <div role={label ? "radiogroup" : undefined} aria-label={label} className={cx("tg-start-pills", className)} {...rest} />;
}

// ---------- Card with Tangi on top ----------

/** A card with Tangi (or any art) on its top edge: centred 18 px lines on a plain card, like a script someone reads
 *  aloud. The card tucks 20 px under the art, so Tangi sits in front of its top edge (decided Dec 5; give Tangi
 *  `height={84}`). New lines in the text are kept (a blank
 *  line starts a new paragraph). `art` sits on the top edge (the tangerines); `action` in the top-right corner (the
 *  script's language). `dim` fades it while the mic wakes up. */
export function TangiCard({ art, action, dim, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { art?: ReactNode; action?: ReactNode; dim?: boolean }) {
  return (
    <div className={cx("tg-story", className)} {...rest}>
      {art && <div className="tg-story__art">{art}</div>}
      <div className="tg-story__card">
        {action && <div className="tg-story__action">{action}</div>}
        <div className="tg-story__text" data-dim={dim || undefined}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** @deprecated Old name of `TangiCard`. */
export const StoryCard = TangiCard;

// ---------- Recording bars ----------

const BAR_SHAPE = [0.55, 0.72, 0.86, 1, 0.86, 0.72, 0.55];
const BAR_MIN = 20;
const barMax = (i: number) => (i === 3 ? 76 : 46);

/** @deprecated An old exploration (Dec 5): Tangi Voice records with the mascot's `VoiceBars`. Not shown in the showcase.
 *  Seven tangerine bars that move while the mic listens, with Cancel and Stop recording (the primary button) under
 *  them. Give `level` (0 to 1, the mic's loudness) to move them with the voice; without it they breathe gently.
 *  Still when the system asks for reduced motion. */
export function RecordingBars({
  level,
  onStop,
  onCancel,
  stopLabel = "Stop recording",
  cancelLabel = "Cancel",
  className,
}: {
  level?: number;
  onStop: () => void;
  onCancel?: () => void;
  stopLabel?: ReactNode;
  cancelLabel?: ReactNode;
  className?: string;
}) {
  const idle = level === undefined;
  const l = Math.min(1, Math.max(0, level ?? 0));
  return (
    <div role="group" aria-label="Recording" className={cx("tg-rec", className)}>
      <div className="tg-rec__bars" data-idle={idle || undefined} aria-hidden>
        {BAR_SHAPE.map((s, i) => {
          const span = barMax(i) - BAR_MIN;
          const vars = idle
            ? { "--tg-bar-lo": `${BAR_MIN + span * s * 0.3}px`, "--tg-bar-hi": `${BAR_MIN + span * s * 0.85}px`, "--tg-bar-h": `${BAR_MIN + span * s * 0.55}px`, animationDelay: `${i * 130}ms` }
            : { "--tg-bar-h": `${BAR_MIN + span * s * l}px` };
          return <span key={i} className="tg-rec__bar" style={vars as CSSProperties} />;
        })}
      </div>
      <div className="tg-rec__actions">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
        )}
        <Button variant="primary" onClick={onStop}>
          <Stop /> {stopLabel}
        </Button>
      </div>
    </div>
  );
}

// ---------- Script box ----------

/** The one big place people type what to say: a white card with 18 px text and a footer for its controls (`footer`
 *  on the left: voice, quality, language; `actions` on the right: feeling, pause, Make clip). Pass `children` to use
 *  your own editor (give it `tg-script-box__text`) instead of the plain textarea. `boxRef` reaches the box itself (to
 *  measure it), with or without your own editor. */
export const ScriptBox = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { footer?: ReactNode; actions?: ReactNode; children?: ReactNode; boxClassName?: string; boxStyle?: CSSProperties; boxRef?: Ref<HTMLDivElement> }
>(function ScriptBox({ footer, actions, children, boxClassName, boxStyle, boxRef, className, rows = 4, ...rest }, ref) {
  return (
    <div ref={boxRef} className={cx("tg-script-box tg-on-box", boxClassName)} style={boxStyle}>
      {children ?? <textarea ref={ref} rows={rows} className={cx("tg-script-box__text", className)} {...rest} />}
      {(footer || actions) && (
        <div className="tg-script-box__footer">
          {footer}
          {actions && <div className="tg-script-box__actions">{actions}</div>}
        </div>
      )}
    </div>
  );
});

// ---------- Pills inside text ----------

type InlinePillProps = Omit<HTMLAttributes<HTMLElement>, "children"> & { open?: boolean; still?: boolean };

/** A pause's label: "No pause", "0.5 s", "1 s". */
export const pauseLabel = (s: number) => (s <= 0 ? "No pause" : `${+s.toFixed(2)} s`);

const escapeHtml = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A pause pill as an HTML string, for an editor that builds its HTML itself (a contenteditable box). Looks the same as
 *  `PausePill`. `open` lights it while its menu is open; `still` for text you can't change; `small` on a clip's wave.
 *  `editing` hides it (keeping its room) while a `PauseLengthField` drawn over it takes its place. */
/**
 * One space each side of a pill, like a word. Pass the character just before and after the pill ("" at a line's start
 * or end, null for another pill). Spread the result on the pill: a side gets data-gap-before / -after when no space
 * was typed there. Between two touching pills only the first gets the gap, so it's never two.
 */
export const pillGaps = (prev: string | null, next: string | null) => ({
  "data-gap-before": prev !== null && prev !== "" && !/\s/.test(prev) ? "" : undefined,
  "data-gap-after": next !== "" && (next === null || !/\s/.test(next)) ? "" : undefined,
});

/** pillGaps for pills already in an editable box: sets both attributes from what's beside each pill. Run it after every change. */
export function markPillGaps(root: HTMLElement) {
  const PILL = ".tg-pause-pill, .tg-feeling-pill";
  const pills = [...root.querySelectorAll<HTMLElement>(PILL)];
  if (!pills.length) return;
  const isPill = (n: Node | null) => n instanceof HTMLElement && n.matches(PILL);
  const block = (n: Node) => n instanceof HTMLElement && getComputedStyle(n).display === "block";
  const side = (pill: HTMLElement, dir: -1 | 1): string | null => {
    let n: Node | null = pill;
    for (;;) {
      let sib: Node | null = dir < 0 ? n!.previousSibling : n!.nextSibling;
      while (!sib) {
        n = n!.parentNode;
        if (!n || n === root || block(n)) return "";
        sib = dir < 0 ? n.previousSibling : n.nextSibling;
      }
      if (isPill(sib)) return null;
      if (sib.nodeName === "BR" || block(sib)) return "";
      const t = sib.textContent ?? "";
      if (t) return dir < 0 ? t.slice(-1) : t[0];
      n = sib;
    }
  };
  for (const p of pills) {
    const g = pillGaps(side(p, -1), side(p, 1));
    p.toggleAttribute("data-gap-before", g["data-gap-before"] !== undefined);
    p.toggleAttribute("data-gap-after", g["data-gap-after"] !== undefined);
  }
}

export function pausePillHtml(seconds: number, { open, still, small, editing }: { open?: boolean; still?: boolean; small?: boolean; editing?: boolean } = {}) {
  const cls = cx("tg-pause-pill", still && "tg-pause-pill--still", small && "tg-pause-pill--small");
  return `<span contenteditable="false" dir="ltr" class="${cls}" data-seconds="${escapeHtml(String(seconds))}"${open ? " data-open" : ""}${editing ? " data-editing" : ""}>${escapeHtml(pauseLabel(seconds))}</span>`;
}

const capital = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/** A feeling pill as an HTML string, for a contenteditable box: one piece holding only the emoji, the word drawn by CSS
 *  from `data-word` (so the text inside stays one character). `look: "emoji"` drops the word. Looks the same as
 *  `FeelingPill`. */
export function feelingPillHtml(id: string, word: string, emoji: string, look: "pill" | "emoji" = "pill", { open, still }: { open?: boolean; still?: boolean } = {}) {
  const cls = cx("tg-feeling-pill", look === "emoji" && "tg-feeling-pill--emoji", still && "tg-feeling-pill--still");
  return `<span contenteditable="false" class="${cls}" data-feeling="${escapeHtml(id)}" data-word="${escapeHtml(word)}" title="${escapeHtml(capital(word))}"${open ? " data-open" : ""}>${escapeHtml(emoji)}</span>`;
}

/** "1.5", "1,5 s", ".6", "2s" as seconds (0 to `max`); anything else is undefined. */
export function parsePauseSeconds(text: string, max = 10) {
  const m = text.trim().match(/^(\d+(?:[.,]\d+)?|[.,]\d+)\s*s?$/i);
  return m ? Math.min(max, Math.max(0, parseFloat(m[1].replace(",", ".")))) : undefined;
}

/** A pause pill turned into a small number field, to type a length in seconds: same height and colours, as wide as
 *  what's typed, with "s" after it (not when `small`). Enter or leaving the field keeps a new length (`onCommit`); Esc,
 *  an unchanged length or something that isn't a number calls `onCancel`. Draw it in place of the pill; if it floats
 *  over the pill instead, mark the pill `data-editing` (or `pausePillHtml(s, { editing: true })`) to hide it meanwhile. */
export function PauseLengthField({
  seconds,
  small,
  max = 10,
  autoFocus = true,
  commitOnBlur = true,
  onCommit,
  onCancel,
  className,
  style,
}: {
  /** With a menu under the field, turn this off so clicking a menu row doesn't end the edit first. */
  commitOnBlur?: boolean;
  seconds: number;
  small?: boolean;
  /** The longest pause it takes; longer lengths are cut to it. */
  max?: number;
  autoFocus?: boolean;
  onCommit: (seconds: number) => void;
  onCancel: () => void;
  className?: string;
  style?: CSSProperties;
}) {
  const shown = seconds > 0 ? String(+seconds.toFixed(2)) : "";
  const [typed, setTyped] = useState(shown);
  const field = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    if (!autoFocus) return;
    field.current?.focus();
    field.current?.select();
  }, [autoFocus]);
  const finish = (keep: boolean, fromBlur = false) => {
    if (done.current) return;
    const s = keep ? parsePauseSeconds(typed, max) : undefined;
    const changed = s !== undefined && typed.trim() !== shown;
    // Leaving an unchanged field doesn't end the edit, so focus can come back (e.g. after clicking a menu under it).
    if (fromBlur && !changed) return;
    done.current = true;
    if (changed) onCommit(s!);
    else onCancel();
  };
  return (
    <label dir="ltr" className={cx("tg-pause-pill tg-pause-pill--edit", small && "tg-pause-pill--small", className)} data-open style={style}>
      <span className="tg-pause-pill__size" data-value={typed || "0"}>
        <input
          ref={field}
          value={typed}
          inputMode="decimal"
          size={1}
          maxLength={5}
          aria-label="Pause length in seconds"
          onChange={(e) => setTyped(e.target.value)}
          onBlur={() => commitOnBlur && finish(true, true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.preventDefault(), finish(true));
            else if (e.key === "Escape") (e.preventDefault(), e.stopPropagation(), finish(false));
          }}
        />
      </span>
      {!small && <span aria-hidden>s</span>}
    </label>
  );
}

/** A pause inside the text, shown as its length ("1 s"). A button when it has `onClick` (to change it), plain otherwise.
 *  `still` for text you can't change (no hover); `small` on a clip's wave. `editing` turns it into a `PauseLengthField`
 *  in place, with `onCommit` and `onCancel`. */
export function PausePill({
  seconds,
  open,
  still,
  small,
  editing,
  onCommit,
  onCancel,
  className,
  onClick,
  ...rest
}: InlinePillProps & { seconds: number; small?: boolean; editing?: boolean; onCommit?: (seconds: number) => void; onCancel?: () => void }) {
  if (editing) return <PauseLengthField seconds={seconds} small={small} className={className} onCommit={(s) => onCommit?.(s)} onCancel={() => onCancel?.()} />;
  const props = { dir: "ltr", className: cx("tg-pause-pill", still && "tg-pause-pill--still", small && "tg-pause-pill--small", className), "data-seconds": seconds, "data-open": open || undefined, ...rest };
  return onClick ? (
    <button type="button" onClick={onClick} aria-label={`Pause, ${pauseLabel(seconds)}`} {...props}>
      {pauseLabel(seconds)}
    </button>
  ) : (
    <span {...props}>{pauseLabel(seconds)}</span>
  );
}

/** "Said your way" and other small labels in the pause pill's colours, at 12 px: on a sentence's card, beside its text. */
export function SaidPill({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx("tg-said-pill", className)} {...rest} />;
}

/** A laugh or sigh inside the text: its emoji and word in the pause pill's colours, drawn the same way as
 *  `feelingPillHtml` (the word comes from CSS). `emojiOnly` drops the word; `id` goes in `data-feeling` (the word if not
 *  given). */
export function FeelingPill({ emoji, word, id, emojiOnly, open, still, className, onClick, ...rest }: InlinePillProps & { emoji: string; word: string; id?: string; emojiOnly?: boolean }) {
  const props = {
    className: cx("tg-feeling-pill", emojiOnly && "tg-feeling-pill--emoji", still && "tg-feeling-pill--still", className),
    "data-feeling": id ?? word,
    "data-word": word,
    "data-open": open || undefined,
    title: capital(word),
    ...rest,
  };
  return onClick ? (
    <button type="button" onClick={onClick} aria-label={capital(word)} {...props}>
      {emoji}
    </button>
  ) : (
    <span {...props}>{emoji}</span>
  );
}

// ---------- Menus with a title and leading media ----------

/** The small title on top of a menu ("Add a feeling", "Your voices"). */
export function MenuTitle({ children }: { children: ReactNode }) {
  return <div className="tg-menu__title">{children}</div>;
}

/** A menu drawn in place (a popover card with menu rows), with an optional title. Up, Down, Home and End move between
 *  its rows; Enter or Space picks one. For a menu that opens from a trigger, put the same rows in `Menu` or `Popover`. */
export const MenuPanel = forwardRef<HTMLDivElement, Omit<HTMLAttributes<HTMLDivElement>, "title"> & { title?: ReactNode; width?: number | string }>(function MenuPanel(
  { title, width = 224, role = "menu", className, style, children, onKeyDown, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role={role}
      aria-label={typeof title === "string" ? title : undefined}
      className={cx("tg-popover tg-menu", className)}
      style={{ width, ...style }}
      onKeyDown={(e) => (onKeyDown?.(e), moveBetweenRows(e, e.currentTarget))}
      {...rest}
    >
      {title && <MenuTitle>{title}</MenuTitle>}
      {children}
    </div>
  );
});

/** One row in a `MenuPanel`: leading `media` (an 18 px icon or emoji, or a 28 px avatar with `avatar`), the name, then
 *  optional `meta` and `about` lines. `selected` is the pick (row tint plus Picked); `active` is the keyboard
 *  highlight; `end` holds marks such as `PersonalUse`; `caret` shows that it opens a second level. `action` is a button
 *  of its own before the Picked mark (a `MenuRowAction`, e.g. delete): clicking it doesn't pick the row, and the row
 *  becomes a focusable element that isn't a button (a button can't hold one), still picked with Enter or Space. */
export const MenuRow = forwardRef<
  HTMLButtonElement,
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "role" | "about"> & {
    media?: ReactNode;
    avatar?: boolean;
    meta?: ReactNode;
    about?: ReactNode;
    selected?: boolean;
    active?: boolean;
    end?: ReactNode;
    caret?: boolean;
    action?: ReactNode;
    role?: "menuitemradio" | "menuitem" | "option";
  }
>(function MenuRow({ media, avatar, meta, about, selected, active, end, caret, action, role = "menuitemradio", disabled, className, children, onClick, onKeyDown, ...rest }, ref) {
  const lines = meta != null || about != null;
  const shared = {
    role,
    "aria-checked": role === "menuitemradio" ? !!selected : undefined,
    "aria-selected": role === "option" ? !!selected : undefined,
    "aria-disabled": disabled || undefined,
    "data-active": active || undefined,
    className: cx("tg-menu__item", lines && "tg-menu__item--lines", className),
  };
  const inside = (
    <>
      {media != null && (
        <span aria-hidden className={cx("tg-menu__media", avatar && "tg-menu__media--avatar")}>
          {media}
        </span>
      )}
      {lines ? (
        <span className="tg-menu__lines">
          <span className="tg-menu__name">{children}</span>
          {meta != null && <span className="tg-menu__meta">{meta}</span>}
          {about != null && <span className="tg-menu__about">{about}</span>}
        </span>
      ) : (
        <span className="tg-menu__label">{children}</span>
      )}
      {(end || action != null || selected || caret) && (
        <span className="tg-menu__end">
          {end}
          {action != null && (
            <span className="tg-menu__action" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && e.stopPropagation()}>
              {action}
            </span>
          )}
          {selected && <Picked />}
          {caret && <CaretRight />}
        </span>
      )}
    </>
  );
  if (action != null) {
    const { type: _type, ...divRest } = rest;
    return (
      <div
        ref={ref as unknown as Ref<HTMLDivElement>}
        tabIndex={disabled ? -1 : 0}
        {...shared}
        {...(divRest as HTMLAttributes<HTMLDivElement>)}
        onClick={disabled ? undefined : (onClick as unknown as HTMLAttributes<HTMLDivElement>["onClick"])}
        onKeyDown={(e) => {
          onKeyDown?.(e as unknown as ReactKeyboardEvent<HTMLButtonElement>);
          if (e.defaultPrevented || e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
          e.preventDefault();
          e.currentTarget.click();
        }}
      >
        {inside}
      </div>
    );
  }
  return (
    <button ref={ref} type="button" {...shared} onClick={disabled ? undefined : onClick} onKeyDown={onKeyDown} {...rest}>
      {inside}
    </button>
  );
});

/** A small round icon button inside a `MenuRow` (its `action`): delete, edit. `label` names it and shows on hover. */
export const MenuRowAction = forwardRef<HTMLButtonElement, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { label: string; children: ReactNode }>(function MenuRowAction(
  { label, className, children, ...rest },
  ref,
) {
  return withTip(
    <button ref={ref} type="button" aria-label={label} className={cx("tg-menu__action-button", className)} {...rest}>
      {children}
    </button>,
    label,
  );
});

export type Feeling = { id: string; name: string; emoji: string };
/** Tangi Voice's nine feelings. */
export const FEELINGS: Feeling[] = [
  { id: "laugh", name: "Laugh", emoji: "😂" },
  { id: "chuckle", name: "Chuckle", emoji: "😄" },
  { id: "sigh", name: "Sigh", emoji: "😮‍💨" },
  { id: "gasp", name: "Gasp", emoji: "😲" },
  { id: "groan", name: "Groan", emoji: "😩" },
  { id: "shush", name: "Shush", emoji: "🤫" },
  { id: "sniff", name: "Sniff", emoji: "🤧" },
  { id: "cough", name: "Cough", emoji: "😷" },
  { id: "clear throat", name: "Clear throat", emoji: "🗣️" },
];

type PanelProps = Omit<HTMLAttributes<HTMLDivElement>, "title" | "onKeyDown">;

/** Add or change a feeling: each one with its emoji, the current one picked. With `onRemove`, the picked row gets a
 *  trash button to take the feeling out. Panel props (ref, role, aria-label, tabIndex, className, style) pass through,
 *  so an app can place it at the caret. */
export const FeelingsMenu = forwardRef<
  HTMLDivElement,
  PanelProps & { title?: ReactNode; feelings?: Feeling[]; value?: string; onPick: (id: string) => void; onRemove?: () => void; removeLabel?: string }
>(function FeelingsMenu({ title = "Add a feeling", feelings = FEELINGS, value, onPick, onRemove, removeLabel = "Remove feeling", ...panel }, ref) {
  return (
    <MenuPanel ref={ref} title={title} {...panel}>
      {feelings.map((f) => {
        const picked = f.id === value;
        return (
          <MenuRow
            key={f.id}
            media={f.emoji}
            selected={picked}
            onClick={() => onPick(f.id)}
            action={picked && onRemove ? (
              <MenuRowAction label={removeLabel} onClick={onRemove}>
                <Trash size={16} />
              </MenuRowAction>
            ) : undefined}
          >
            {f.name}
          </MenuRow>
        );
      })}
    </MenuPanel>
  );
});

export type ColonItem = { kind: "feeling"; feeling: Feeling } | { kind: "pause"; seconds: number };

/** Quick inserts while typing: the feelings and pauses matching what follows a colon. `active` is the row Enter adds
 *  (marked `data-active`, so it can be scrolled into view). `rowRole="option"` makes it a listbox, for when the caret
 *  stays in the text. Panel props pass through. */
export const ColonMenu = forwardRef<
  HTMLDivElement,
  PanelProps & { items: ColonItem[]; active?: number; onActive?: (i: number) => void; onPick: (item: ColonItem) => void; rowRole?: "menuitem" | "option" }
>(function ColonMenu({ items, active = 0, onActive, onPick, rowRole = "menuitem", role, ...panel }, ref) {
  const feelings = items.filter((i) => i.kind === "feeling");
  const pauses = items.filter((i) => i.kind === "pause");
  const row = (item: ColonItem, i: number) => (
    <MenuRow
      key={item.kind === "feeling" ? item.feeling.id : `p${item.seconds}`}
      role={rowRole}
      active={i === active}
      // The highlight isn't a choice: say it to screen readers, but draw no Picked tick.
      aria-selected={rowRole === "option" ? i === active : undefined}
      media={item.kind === "feeling" ? item.feeling.emoji : <Hourglass size={18} />}
      onPointerEnter={() => onActive?.(i)}
      onMouseDown={rowRole === "option" ? (e) => e.preventDefault() : undefined}
      onClick={() => onPick(item)}
    >
      {item.kind === "feeling" ? item.feeling.name : item.seconds > 0 ? `Pause ${pauseLabel(item.seconds)}` : "No pause"}
    </MenuRow>
  );
  return (
    <MenuPanel ref={ref} role={role ?? (rowRole === "option" ? "listbox" : "menu")} aria-label="Feelings and pauses" {...panel}>
      {feelings.length > 0 && <MenuTitle>Feelings</MenuTitle>}
      {feelings.map((f, i) => row(f, i))}
      {pauses.length > 0 && <MenuTitle>Pause</MenuTitle>}
      {pauses.map((p, i) => row(p, feelings.length + i))}
    </MenuPanel>
  );
});

/** A licence limit on one option: a quiet info icon, with the words in its tooltip. */
export function PersonalUse({ note = "Free for personal use only." }: { note?: string }) {
  return (
    <Tooltip label={note}>
      <span className="tg-personal-use" role="img" aria-label={note}>
        <Info size={18} />
      </span>
    </Tooltip>
  );
}

export type QualityOption = {
  id: string;
  title: string;
  hint: ReactNode;
  /** A third, fainter line: what it costs the first time ("2.5 GB download the first time"). */
  cost?: ReactNode;
  disabled?: boolean;
  /** Why it can't be picked now, shown in place of the hint (the row is disabled too). */
  disabledReason?: ReactNode;
  /** This row's second level. */
  models?: ModelOption[];
  /** This row's second level in titled groups ("Coming soon"). */
  modelGroups?: ModelGroup[];
  /** The title on top of this row's second level ("Models that support feelings"). */
  modelsTitle?: ReactNode;
};
export type ModelOption = { id: string; name: string; by?: string; size?: string; about?: ReactNode; personal?: boolean; disabled?: boolean };
/** A titled part of a second level ("Recommended", "Other models"); a `disabled` group's rows are greyed and can't be
 *  picked. `foldable` starts it folded behind its title with a count, like the Picker's AI voices, unless it holds the
 *  pick (decided Dec 5: Other models folds). Keep its state yourself with `open` + `onOpenChange`. */
export type ModelGroup = { title?: ReactNode; options: ModelOption[]; disabled?: boolean; foldable?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void };

/** The same 4 px as a menu from its trigger (one gap for every menu, decided Dec 5). */
const FLYOUT_GAP = GAP;

/** The second level beside a row: lined up with the row, moved up just enough to stay in the window, on the side with
 *  room. Its ::before bridges the gap so moving across it doesn't close it. */
function Flyout({ row, label, width: given, again, children }: { row: { current: HTMLElement | null }; label: string; width?: number; again?: unknown; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<CSSProperties>({ visibility: "hidden" });
  const [side, setSide] = useState<"left" | "right">("right");
  useLayoutEffect(() => {
    const el = ref.current;
    const r = row.current;
    const panel = el?.offsetParent as HTMLElement | null;
    if (!el || !r || !panel) return;
    // The menu width (200 or 256 px) unless one is given.
    const width = given ?? fitMenuWidth(el);
    el.style.width = `${width}px`;
    const p = panel.getBoundingClientRect();
    const first = el.querySelector<HTMLElement>('[role="option"]');
    const firstAt = first ? first.getBoundingClientRect().top - el.getBoundingClientRect().top : 0;
    const h = el.offsetHeight;
    let top = r.getBoundingClientRect().top - p.top - firstAt;
    // Kept in the window when the menu floats (a menu drawn in a page scrolls with it, so it just lines up).
    if (getComputedStyle(panel).position === "fixed") {
      const over = p.top + top + h - (innerHeight - EDGE);
      if (over > 0) top -= over;
      if (p.top + top < EDGE) top = EDGE - p.top;
    }
    // Beside the menu on the side with room (the right first); with room on neither, the roomier side, nudged in.
    const roomRight = innerWidth - EDGE - (p.right + FLYOUT_GAP);
    const roomLeft = p.left - FLYOUT_GAP - EDGE;
    const right = roomRight >= width || (roomLeft < width && roomRight >= roomLeft);
    const x = right ? p.right + FLYOUT_GAP : p.left - FLYOUT_GAP - width;
    setSide(right ? "right" : "left");
    setPos({ top, left: Math.min(Math.max(x, EDGE), innerWidth - EDGE - width) - p.left, width });
  }, [row, given, again]);
  return (
    <div ref={ref} role="listbox" aria-label={label} data-side={side} className="tg-popover tg-menu tg-quality__flyout" style={{ width: given, ...pos }}>
      {children}
    </div>
  );
}

function QualityRow({
  o,
  value,
  model,
  isOpen,
  hasLevel,
  groups,
  title,
  flyoutWidth,
  onEnter,
  onClick,
  onPickModel,
}: {
  o: QualityOption;
  value?: string;
  model?: string;
  isOpen: boolean;
  hasLevel: boolean;
  groups?: ModelGroup[];
  title?: ReactNode;
  flyoutWidth?: number;
  onEnter: () => void;
  onClick: () => void;
  onPickModel?: (model: string, option: string) => void;
}) {
  const row = useRef<HTMLButtonElement>(null);
  const picked = o.id === value && !o.disabled;
  const [unfolded, setUnfolded] = useState<Set<number>>(new Set());
  const groupOpen = (i: number, g: ModelGroup) => !g.foldable || (g.open ?? unfolded.has(i)) || (picked && g.options.some((m) => m.id === model));
  const fold = (i: number, g: ModelGroup) => {
    const next = !groupOpen(i, g);
    g.onOpenChange?.(next);
    setUnfolded((u) => new Set(next ? [...u, i] : [...u].filter((x) => x !== i)));
  };
  return (
    <div className="tg-quality__row" onPointerEnter={onEnter}>
      <MenuRow
        ref={row}
        role="option"
        selected={picked}
        active={isOpen && !picked}
        aria-disabled={o.disabled || undefined}
        aria-expanded={hasLevel ? isOpen : undefined}
        className={o.disabled ? "tg-quality__off" : undefined}
        about={
          <>
            {o.disabled && o.disabledReason != null ? o.disabledReason : o.hint}
            {o.cost != null && !o.disabled && <span className="tg-menu__cost">{o.cost}</span>}
          </>
        }
        caret={hasLevel}
        onClick={onClick}
      >
        {o.title}
      </MenuRow>
      {isOpen && hasLevel && groups && groups.some((g) => g.options.length) && (
        <Flyout row={row} label={typeof title === "string" ? title : `${o.title} models`} width={flyoutWidth} again={[...unfolded].join()}>
          {title && <MenuTitle>{title}</MenuTitle>}
          {groups.map((g, gi) => (
            <div key={gi} className="tg-quality__group">
              {g.title &&
                (g.foldable ? (
                  <button type="button" className="tg-menu__title tg-picker__fold" aria-expanded={groupOpen(gi, g)} onClick={() => fold(gi, g)}>
                    <span>
                      {g.title} {!groupOpen(gi, g) && <span className="tg-picker__count">· {g.options.length}</span>}
                    </span>
                    <CaretDown className="tg-picker__caret" data-open={groupOpen(gi, g) || undefined} />
                  </button>
                ) : (
                  <MenuTitle>{g.title}</MenuTitle>
                ))}
              {groupOpen(gi, g) && g.options.map((m) => (
                <MenuRow
                  key={m.id}
                  role="option"
                  selected={picked && m.id === model}
                  disabled={m.disabled || g.disabled || o.disabled}
                  meta={[m.by, m.size].filter(Boolean).join(" · ") || undefined}
                  about={m.about}
                  end={m.personal && <PersonalUse />}
                  onClick={() => onPickModel?.(m.id, o.id)}
                >
                  {m.name}
                </MenuRow>
              ))}
            </div>
          ))}
        </Flyout>
      )}
    </div>
  );
}

/** Pick an option and, one level in, how it's made: pointing at a row (or clicking it) opens its models beside it, at
 *  once for the first row, after 150 ms when moving to another and closing 300 ms after the pointer leaves. Rows
 *  without a second level pick on click. Give each option its own `models` / `modelGroups` / `modelsTitle`, or keep the
 *  open row yourself with `open` + `onOpen` and pass `models` for it. Models free for personal use only carry
 *  `PersonalUse`. The picked row shows the tick and the ›, like every row with a second level. */
export const QualityMenu = forwardRef<
  HTMLDivElement,
  {
    options: QualityOption[];
    value?: string;
    /** The row whose second level is open, if you keep it yourself. */
    open?: string;
    onOpen?: (id: string) => void;
    onPick?: (id: string) => void;
    /** The open row's models, when options don't carry their own. */
    models?: ModelOption[];
    modelGroups?: ModelGroup[];
    model?: string;
    /** A model was picked, in the row `option`. */
    onPickModel?: (id: string, option: string) => void;
    modelsTitle?: ReactNode;
    /** Rows open a second level (on by default when there are models). */
    levels?: boolean;
    width?: number;
    flyoutWidth?: number;
    className?: string;
    style?: CSSProperties;
  }
>(function QualityMenu({ options, value, open, onOpen, onPick, models, modelGroups, model, onPickModel, modelsTitle, levels, width = 340, flyoutWidth, className, style }, ref) {
  const [peek, setPeek] = useState<string>();
  const shown = open ?? peek;
  const later = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(later.current), []);
  const own = options.some((o) => o.models || o.modelGroups);
  const twoLevels = levels ?? (own || !!onOpen || !!models || !!modelGroups);
  const hasLevel = (o: QualityOption) => twoLevels && (own ? !!(o.models?.length || o.modelGroups?.length) : true);
  const groupsOf = (o: QualityOption): ModelGroup[] | undefined =>
    o.modelGroups ?? (o.models ? [{ options: o.models }] : own ? undefined : (modelGroups ?? (models ? [{ options: models }] : undefined)));
  const show = (id: string | undefined) => {
    clearTimeout(later.current);
    setPeek(id);
    if (id) onOpen?.(id);
  };
  const soon = (id: string | undefined, wait: number) => {
    clearTimeout(later.current);
    later.current = window.setTimeout(() => show(id), wait);
  };
  return (
    <MenuPanel
      ref={ref}
      role="listbox"
      aria-label="Quality"
      width={width}
      className={cx("tg-quality", className)}
      style={style}
      onPointerLeave={() => twoLevels && soon(undefined, 300)}
    >
      {options.map((o) => (
        <QualityRow
          key={o.id}
          o={o}
          value={value}
          model={model}
          isOpen={shown === o.id}
          hasLevel={hasLevel(o)}
          groups={groupsOf(o)}
          title={o.modelsTitle ?? modelsTitle}
          flyoutWidth={flyoutWidth}
          onEnter={() => (hasLevel(o) ? soon(o.id, shown === undefined || shown === o.id ? 0 : 150) : twoLevels && soon(undefined, 150))}
          onClick={() => (hasLevel(o) ? show(o.id) : !o.disabled && onPick?.(o.id))}
          onPickModel={onPickModel}
        />
      ))}
    </MenuPanel>
  );
});

/**
 * Quality as a pill that opens a `QualityMenu`: `variant="outline"` in an editor, `variant="field"` for a full-width
 * row in a form (its menu as wide as it), or `size="sm"` with a `prefix` ("Quality") as a small chip. Picking a model in
 * the second level picks its row too. Placed like `Picker`.
 */
export function QualityPicker({
  options,
  value,
  model,
  onPick,
  models,
  modelGroups,
  modelsTitle,
  levels,
  label = "Quality",
  placeholder = "…",
  variant = "outline",
  size = "lg",
  prefix,
  tooltip,
  disabled,
  disabledReason,
  width,
  flyoutWidth,
  align = "start",
  className,
}: {
  options: QualityOption[];
  value?: string;
  model?: string;
  /** A row was picked; `model` when it was picked through its second level. */
  onPick: (id: string, model?: string) => void;
  models?: ModelOption[];
  modelGroups?: ModelGroup[];
  modelsTitle?: ReactNode;
  levels?: boolean;
  label?: string;
  /** Shown on the pill while there's no value yet. */
  placeholder?: ReactNode;
  variant?: PickerVariant;
  size?: "lg" | "sm";
  prefix?: ReactNode;
  tooltip?: ReactNode;
  disabled?: boolean;
  disabledReason?: ReactNode;
  width?: number;
  flyoutWidth?: number;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.id === value);
  const field = variant === "field";
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const style = useAnchoredMenu({
    open,
    anchor: () => trigger.current,
    menu,
    width: field ? "trigger" : width,
    align,
    max: 560,
    onClose: close,
    onOpen: () => (menu.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? menu.current?.querySelector<HTMLElement>('[role="option"]'))?.focus(),
  });
  return (
    <>
      {withTip(
        <PickerTrigger
          ref={trigger}
          variant={variant}
          size={size}
          prefix={prefix}
          open={open}
          disabled={disabled}
          className={className}
          aria-label={`${label}: ${current?.title ?? ""}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          value={current?.title ?? placeholder}
        />,
        disabled && disabledReason != null ? disabledReason : tooltip,
        field,
      )}
      {open &&
        createPortal(
          <QualityMenu
            ref={menu}
            options={options}
            value={value}
            model={model}
            models={models}
            modelGroups={modelGroups}
            modelsTitle={modelsTitle}
            levels={levels}
            flyoutWidth={flyoutWidth}
            width={field ? undefined : width}
            className="tg-quality--floating"
            style={style}
            onPick={(id) => (close(), onPick(id))}
            onPickModel={(m, id) => (close(), onPick(id, m))}
          />,
          document.body,
        )}
    </>
  );
}

export type LanguageOption = {
  id: string;
  name: string;
  /** Its own name ("فارسی"), the second line. */
  native?: string;
  /** The `lang` of the native name ("fa"), so it gets the right font and direction. */
  nativeLang?: string;
  /** More words that find it in a search (its English name, other spellings). */
  aliases?: string[];
  /** A flag emoji or picture, in a 24 px box before the name. */
  media?: ReactNode;
};

const MAX_RESULTS = 80;

/** A long list people search: a search field on top, each language with its own name under it, the current one picked.
 *  `featured` is the short list shown before searching (the current one is added on top if it isn't in it); a search
 *  looks through every language, its own name, `aliases` and id, and shows the first 80. Opens with the pick in the
 *  middle of the list. `footer` (hidden while searching) is usually a `PopoverFooter`. */
export const LanguageMenu = forwardRef<
  HTMLDivElement,
  {
    languages: LanguageOption[];
    value?: string;
    onPick: (id: string) => void;
    featured?: string[];
    placeholder?: string;
    /** The list's height; `null` lets the menu around it decide (a `LanguagePicker`). */
    maxHeight?: number | null;
    width?: number;
    autoFocus?: boolean;
    /** The line when a search finds nothing. */
    empty?: (query: string) => ReactNode;
    footer?: (close: () => void) => ReactNode;
    /** Closes the menu it's in, for the footer. */
    onClose?: () => void;
    className?: string;
    style?: CSSProperties;
  }
>(function LanguageMenu({ languages, value, onPick, featured, placeholder, maxHeight = 360, width = 320, autoFocus, empty, footer, onClose, className, style }, ref) {
  const [query, setQuery] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      if (!featured) return languages;
      const short = featured.map((id) => languages.find((l) => l.id === id)).filter((l): l is LanguageOption => !!l);
      const cur = languages.find((l) => l.id === value);
      return cur && !short.includes(cur) ? [cur, ...short] : short;
    }
    const has = (t?: string) => !!t && t.toLowerCase().includes(q);
    return languages.filter((l) => has(l.name) || has(l.native) || l.aliases?.some(has) || l.id.toLowerCase() === q).slice(0, MAX_RESULTS);
  }, [languages, featured, value, query]);
  const flags = languages.some((l) => l.media != null);
  useEffect(() => {
    // Open on the pick, in the middle of the list (after the menu around it has been placed).
    const raf = requestAnimationFrame(() => {
      const l = list.current;
      const row = l?.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!l || !row) return;
      const a = l.getBoundingClientRect();
      const b = row.getBoundingClientRect();
      l.scrollTop += b.top - a.top - (a.height - b.height) / 2;
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: ReactKeyboardEvent) => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    if (!rows.length) return;
    const i = rows.indexOf(document.activeElement as HTMLElement);
    const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? (i < 0 ? rows.length - 1 : i - 1) : null;
    if (to === null) return;
    e.preventDefault();
    rows[(to + rows.length) % rows.length]?.focus();
  };
  return (
    <MenuPanel ref={ref} role="group" aria-label="Language" width={width} className={cx("tg-language", className)} style={style} onKeyDown={move}>
      <SearchField
        className="tg-menu__search"
        autoFocus={autoFocus}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && query && shown[0] && (e.preventDefault(), onPick(shown[0].id))}
        placeholder={placeholder ?? `Find a language (${languages.length})`}
        aria-label="Find a language"
      />
      <div ref={list} role="listbox" aria-label="Language" className="tg-menu__scroll" style={maxHeight == null ? undefined : { maxHeight }}>
        {shown.map((l) => (
          <MenuRow
            key={l.id}
            role="option"
            data-lang={l.id}
            selected={l.id === value}
            className={flags ? "tg-menu__item--flag" : undefined}
            media={flags ? (l.media ?? "") : undefined}
            about={
              l.native ? (
                <span {...scriptProps(l.native, { lang: l.nativeLang })} className="tg-menu__native">
                  {l.native}
                </span>
              ) : undefined
            }
            onClick={() => onPick(l.id)}
          >
            {l.name}
          </MenuRow>
        ))}
        {query && !shown.length && <p className="tg-menu__empty">{empty ? empty(query) : <>No language called “{query}”.</>}</p>}
      </div>
      {footer && !query && footer(() => onClose?.())}
    </MenuPanel>
  );
});

/** A language as an outline pill that opens a `LanguageMenu`, placed like `Picker` (at most 440 px tall, capped to the
 *  room on its side). `tooltip` says why it's set ("Tangi heard this language in your text"). */
export function LanguagePicker({
  languages,
  value,
  onPick,
  featured,
  placeholder,
  empty,
  footer,
  label = "Language",
  tooltip,
  variant = "outline",
  size = "lg",
  prefix,
  disabled,
  disabledReason,
  width,
  maxHeight = 440,
  align = "start",
  className,
}: {
  languages: LanguageOption[];
  value?: string;
  onPick: (id: string) => void;
  featured?: string[];
  placeholder?: string;
  empty?: (query: string) => ReactNode;
  /** One action under the list, hidden while searching; gets a function that closes the menu. */
  footer?: (close: () => void) => ReactNode;
  label?: string;
  tooltip?: ReactNode;
  variant?: PickerVariant;
  size?: "lg" | "sm";
  prefix?: ReactNode;
  disabled?: boolean;
  disabledReason?: ReactNode;
  width?: number;
  maxHeight?: number;
  align?: "start" | "center" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const current = languages.find((l) => l.id === value);
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const field = variant === "field";
  const style = useAnchoredMenu({ open, anchor: () => trigger.current, menu, width: field ? "trigger" : width, align, max: maxHeight, onClose: close, onOpen: () => menu.current?.querySelector("input")?.focus() });
  return (
    <>
      {withTip(
        <PickerTrigger
          ref={trigger}
          variant={variant}
          size={size}
          prefix={prefix}
          open={open}
          disabled={disabled}
          className={className}
          aria-label={`${label}: ${current?.name ?? ""}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          value={current?.name ?? "…"}
        />,
        disabled && disabledReason != null ? disabledReason : tooltip,
        field,
      )}
      {open &&
        createPortal(
          <LanguageMenu
            ref={menu}
            languages={languages}
            value={value}
            featured={featured}
            placeholder={placeholder}
            empty={empty}
            footer={footer}
            onClose={() => close()}
            maxHeight={null}
            className="tg-language--floating"
            style={style}
            onPick={(id) => (close(), onPick(id))}
          />,
          document.body,
        )}
    </>
  );
}

// ---------- Walkthrough: "Before you start" ----------

/** A rounded box's outline as if drawn by hand: a gentle wobble, the two ends overlapping where the pen stopped. */
function drawnOutline(w: number, h: number, seed: number, wobble = 0.4, r = 16, inset = 1.5) {
  const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
  const q = (Math.PI * r) / 2;
  const sides = [x1 - x0 - 2 * r, q, y1 - y0 - 2 * r, q, x1 - x0 - 2 * r, q, y1 - y0 - 2 * r, q];
  const total = sides.reduce((a, b) => a + b, 0);
  const arc = (cx: number, cy: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a)];
  const seg = [
    (t: number) => [x0 + r + t, y0, 0, -1],
    (t: number) => arc(x1 - r, y0 + r, -Math.PI / 2 + t / r),
    (t: number) => [x1, y0 + r + t, 1, 0],
    (t: number) => arc(x1 - r, y1 - r, t / r),
    (t: number) => [x1 - r - t, y1, 0, 1],
    (t: number) => arc(x0 + r, y1 - r, Math.PI / 2 + t / r),
    (t: number) => [x0, y1 - r - t, -1, 0],
    (t: number) => arc(x0 + r, y0 + r, Math.PI + t / r),
  ];
  const at = (d: number) => {
    d = ((d % total) + total) % total;
    for (let i = 0; i < 8; i++) {
      if (d <= sides[i]) return seg[i](d);
      d -= sides[i];
    }
    return seg[7](sides[7]);
  };
  const rand = (k: number) => {
    const x = Math.sin(seed * 97.13 + k * 13.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const waves = [0, 1, 2].map((k) => ({ f: (2 + k * 3 + rand(k) * 2) / total, p: rand(k + 5) * Math.PI * 2, a: [1.1, 0.6, 0.35][k] * wobble }));
  const start = rand(9) * total;
  const steps = Math.ceil(total / 6);
  const pts: string[] = [];
  for (let i = 0; i <= steps * (1 + 0.03 * wobble); i++) {
    const d = start + (i / steps) * total;
    const off = waves.reduce((o, v) => o + v.a * Math.sin(2 * Math.PI * v.f * d + v.p), 0) + (i / steps) * 1.4 * wobble;
    const [x, y, nx, ny] = at(d);
    pts.push(`${(x + nx * off).toFixed(1)},${(y + ny * off).toFixed(1)}`);
  }
  return `M${pts.join(" L")}`;
}

function DrawnTip({ seed, children }: { seed: number; children: ReactNode }) {
  const box = useRef<HTMLLIElement>(null);
  const [size, setSize] = useState<[number, number]>();
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <li ref={box} className="tg-tips__tip">
      <svg aria-hidden width={size?.[0] ?? 0} height={size?.[1] ?? 0}>
        {size && <path d={drawnOutline(size[0], size[1], seed)} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {children}
    </li>
  );
}

export type WalkthroughTip = { art: ReactNode; lines: string[] };

/** A few tips before a first try ("Before you start"): each a picture over one or two short lines (break them by hand)
 *  in a lightly hand-drawn box, then "Don't show this again" and Got it. A dialog over a warm scrim; `inline` draws
 *  just the card in place (for a design page). */
export function Walkthrough({
  title = "Before you start",
  tips,
  hide,
  onHide,
  onDone,
  doneLabel = "Got it",
  hideLabel = "Don't show this again",
  inline = false,
}: {
  title?: ReactNode;
  tips: WalkthroughTip[];
  hide?: boolean;
  onHide?: (hide: boolean) => void;
  onDone: () => void;
  doneLabel?: ReactNode;
  hideLabel?: ReactNode;
  inline?: boolean;
}) {
  const got = useRef<HTMLButtonElement>(null);
  // Fades out like ConfirmDialog (Got it, Esc and the scrim), then calls onDone.
  const [closing, setClosing] = useState(false);
  const done = () => {
    if (inline) return onDone();
    if (closing) return;
    setClosing(true);
    window.setTimeout(onDone, 150);
  };
  const doneRef = useRef(done);
  doneRef.current = done;
  useEffect(() => {
    if (inline) return;
    got.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && doneRef.current();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [inline]);
  const card = (
    <div
      role="dialog"
      aria-modal={inline ? undefined : true}
      aria-label={typeof title === "string" ? title : undefined}
      className="tg-confirm__card tg-tips"
      style={inline ? { animation: "none", boxShadow: "none" } : undefined}
    >
      <h2 className="tg-confirm__title">{title}</h2>
      <ul className="tg-tips__grid">
        {tips.map((t, i) => (
          <DrawnTip key={t.lines.join(" ")} seed={i + 1}>
            <span className="tg-tips__art" aria-hidden>
              {t.art}
            </span>
            <span className="tg-tips__words">
              {t.lines.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </span>
          </DrawnTip>
        ))}
      </ul>
      <div className="tg-tips__end">
        {onHide && <OptionCheck checked={!!hide} onChange={onHide} title={hideLabel} style={{ width: "fit-content" }} />}
        <Button ref={got} variant="primary" onClick={done}>
          {doneLabel}
        </Button>
      </div>
    </div>
  );
  if (inline) return card;
  return createPortal(
    <div className="tg-confirm" data-closing={closing || undefined}>
      <div className="tg-confirm__scrim" onClick={done} />
      {card}
    </div>,
    document.body,
  );
}
