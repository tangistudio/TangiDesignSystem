import { createPortal } from "react-dom";
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cx, Button, type IconLike } from "./components.js";
import { Check, MagnifyingGlass, X } from "./icons.js";
import { pushEscape } from "./escape.js";

/** A palette hue from tokens.json, e.g. "green", "blue", "purple". */
export type Tone = "red" | "orange" | "amber" | "green" | "teal" | "blue" | "purple" | "pink" | "cocoa" | "stone";
const toneVars = (tone?: Tone): CSSProperties | undefined =>
  tone ? ({ "--tg-hue": `var(--tangi-${tone}-500)`, "--tg-hue-dark": `var(--tangi-${tone}-300)` } as CSSProperties) : undefined;

export const Checkbox = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(function Checkbox({ className, ...rest }, ref) {
  return <input ref={ref} type="checkbox" className={cx("tg-checkbox", className)} {...rest} />;
});

/**
 * A choice inside a dialog or panel (replaces a bare checkbox there): a soft card you click anywhere on, with a tick box
 * in the accent colour, a title and an optional quieter line. Checked, it takes the selected tint.
 * Put numbers like sizes in `hint`, not the title, so the title never wraps.
 */
export function OptionCheck({
  checked,
  onChange,
  title,
  hint,
  className,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "title" | "role"> & {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      className={cx("tg-option-check", className)}
      onClick={() => onChange(!checked)}
      {...rest}
    >
      <span className="tg-option-check__box" aria-hidden="true">
        {checked && <Check size={12} weight="bold" />}
      </span>
      <span className="tg-option-check__text">
        <span className="tg-option-check__title">{title}</span>
        {hint && <span className="tg-option-check__hint">{hint}</span>}
      </span>
    </button>
  );
}

export const Switch = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role">>(function Switch({ className, ...rest }, ref) {
  return <input ref={ref} type="checkbox" role="switch" className={cx("tg-switch", className)} {...rest} />;
});

/** Small label for dates, tags and statuses. `variant="accent"` for "Today"-style highlights, `tone` for a palette colour. */
export function Chip({
  icon: I,
  tone,
  variant = "neutral",
  className,
  style,
  children,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { icon?: IconLike; tone?: Tone; variant?: "neutral" | "accent" | "outline" }) {
  return (
    <span className={cx("tg-chip", variant !== "neutral" && `tg-chip--${variant}`, className)} data-tone={tone} style={{ ...toneVars(tone), ...style }} {...rest}>
      {I && <I size={12} />}
      {children}
    </span>
  );
}

/** @deprecated Use `Chip`: the same grey pill. No app uses this one. */
export function Count({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx("tg-count", className)} {...rest} />;
}

/** A language's flag, then words, on one line: a voice's second line (decided Dec 5). In a menu: the flag, how it sounds,
 *  an accent's city ("🇨🇳 Young and natural · Beijing"). In a list of voices: the flag, the voice type and the city
 *  ("🇨🇳 Male · Beijing"). Pass the 18 px Tangi Flag with its pale outline as `flag`; with no flag, write the language's
 *  name in the words instead. */
export function FlagLine({ flag, children, className }: { flag?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <span className={cx("tg-flag-line", className)}>
      {flag && <span className="tg-flag-line__flag">{flag}</span>}
      {children != null && children !== "" && <span className="tg-flag-line__words">{children}</span>}
    </span>
  );
}

/** A status dot. `busy`: something is working right now (the voice engine waking up, speaking, learning): a soft halo in
 *  the dot's colour swells and settles behind it (decided Dec 5). */
export function Dot({ tone, color, busy, className, style }: { tone?: Tone; color?: string; busy?: boolean; className?: string; style?: CSSProperties }) {
  return <span aria-hidden data-busy={busy || undefined} className={cx("tg-dot", className)} style={{ "--tg-dot": color ?? (tone ? `var(--tangi-${tone})` : undefined), ...style } as CSSProperties} />;
}

/** `count`: a small number after the label ("Mine 4"). */
/** `tip`: a hover name, for an icon-only option (give `label` as hidden text for screen readers then). */
export type SegmentedOption<T extends string> = { value: T; label: ReactNode; icon?: IconLike; count?: ReactNode; tip?: string };
/** A few views of the same content (By project / By day / Board). */
/** `showLabel` puts the label beside the control on one line ("Corners  0 4 8 16"), for a row of settings. */
export function Segmented<T extends string>({ options, value, onChange, label, showLabel = false, className }: { options: SegmentedOption<T>[]; value: T; onChange: (v: T) => void; label: string; showLabel?: boolean; className?: string }) {
  const group = (
    <div role="group" aria-label={label} className={cx("tg-segmented", !showLabel && className)}>
      {options.map(({ value: v, label: l, icon: I, count, tip }) => (
        <button key={v} type="button" className="tg-segmented__option" aria-pressed={v === value} title={tip} onClick={() => onChange(v)}>
          {I && <I />}
          {l}
          {count != null && <span className="tg-tabs__count">{count}</span>}
        </button>
      ))}
    </div>
  );
  if (!showLabel) return group;
  return (
    <div className={cx("tg-labelled", className)}>
      <span className="tg-labelled__label" aria-hidden>
        {label}
      </span>
      {group}
    </div>
  );
}

/** The browser's own select, styled. Prefer `Picker` for choosing one of many; keep `Select` for long native lists
 *  inside forms where the system menu helps (countries, time zones). */
/** The browser's own dropdown, which opens the computer's menu over the field. For a choice in a form use
 *  `Picker variant="field"` inside `Field`; keep `Select inline` only where it already is. */
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { inline?: boolean }>(function Select({ inline, className, ...rest }, ref) {
  return <select ref={ref} className={cx("tg-select", inline && "tg-select--inline", className)} {...rest} />;
});

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cx("tg-input", className)} {...rest} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cx("tg-input", className)} {...rest} />;
});

/** Label + control + hint or error. The control gets the label's id automatically when it's the only child. */
export function Field({ label, optional, hint, error, children, className }: { label: ReactNode; optional?: boolean; hint?: ReactNode; error?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={cx("tg-field", className)} data-invalid={error ? true : undefined}>
      <label className="tg-field__label" htmlFor={id}>
        {label}
        {optional && <span className="tg-field__optional">(optional)</span>}
      </label>
      <FieldControl id={id}>{children}</FieldControl>
      {error ? <span className="tg-field__error">{error}</span> : hint && <span className="tg-field__hint">{hint}</span>}
    </div>
  );
}
function FieldControl({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const control = ref.current?.querySelector("input, select, textarea, button");
    if (control && !control.id) control.id = id;
  }, [id]);
  return (
    <div ref={ref} style={{ display: "contents" }}>
      {children}
    </div>
  );
}

/** A search box. While it has text, a × clears it in one click (and Escape does too); the field keeps focus. */
export const SearchField = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { onClear?: () => void }>(function SearchField(
  { className, placeholder = "Find…", onClear, onKeyDown, ...rest },
  ref,
) {
  const inner = useRef<HTMLInputElement | null>(null);
  const [filled, setFilled] = useState(() => String(rest.value ?? rest.defaultValue ?? "") !== "");
  const has = rest.value !== undefined ? String(rest.value) !== "" : filled;
  const clear = () => {
    const el = inner.current;
    if (!el) return;
    // Set the value the way typing does, so a controlled field's onChange runs too.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, "");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    setFilled(false);
    onClear?.();
    el.focus();
  };
  return (
    <span className={cx("tg-search", has && "tg-search--filled", className)}>
      <MagnifyingGlass />
      <input
        ref={(el) => {
          inner.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        type="search"
        placeholder={placeholder}
        aria-label={rest["aria-label"] ?? placeholder}
        {...rest}
        onInput={(e) => (setFilled(e.currentTarget.value !== ""), rest.onInput?.(e))}
        onKeyDown={(e) => {
          if (e.key === "Escape" && e.currentTarget.value) (e.preventDefault(), clear());
          onKeyDown?.(e);
        }}
      />
      {has && (
        <button type="button" className="tg-search__clear" aria-label="Clear" title="Clear" onClick={clear}>
          <X size={14} />
        </button>
      )}
    </span>
  );
});

/** A bar that fills up, always with one line of words under it (decided Dec 5): the percent by default, or `text`
 *  ("About 2 min left", "Sentence 1 of 2 · About 10 seconds left"), about 12 px from the bar to the letters.
 *  `text={null}` drops the words, only where they're shown somewhere else nearby. Centre the bar and its line together
 *  on what sits beside them (a Play button). `size="lg"` is an 8 px bar (6 px by default). `glide={false}` drops the
 *  fill's easing, for a value that already moves every frame. */
export function Progress({ value, max = 1, tone, label, text, status, size, glide = true, className }: { value: number; max?: number; tone?: Tone; label?: string; text?: ReactNode; /** @deprecated The same as `text` now: the words always sit under the bar. */ status?: ReactNode; size?: "lg"; glide?: boolean; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const given = status ?? text;
  const words = given === undefined ? `${Math.round(pct)}%` : given;
  const bar = (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={typeof words === "string" ? words : undefined} data-size={size} data-glide={glide ? undefined : "off"} className={cx("tg-progress", words === null && className)}>
      <span style={{ width: `${pct}%`, ...(tone && ({ "--tg-progress": `var(--tangi-${tone})` } as CSSProperties)) }} />
    </div>
  );
  if (words === null) return bar;
  return (
    <div className={cx("tg-progress-stack", className)}>
      {bar}
      <p className="tg-progress-stack__text">{words}</p>
    </div>
  );
}

/** A long wait where one thing is being made (a voice): the 8 px bar with a tangerine leaf riding its tip and two small
 *  stars twinkling beside it, then a line with where it's at on the left and the percentage on the right (decided
 *  Dec 5, from Tangi Voice). Still with reduced motion. */
export function LeafProgress({ value, max = 1, label, status, className }: { value: number; max?: number; label: string; status?: ReactNode; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div role="group" aria-label={label} className={cx("tg-leaf-progress", className)}>
      <div className="tg-leaf-progress__bar">
        <Progress value={value} max={max} label={label} text={null} size="lg" />
        <span aria-hidden className="tg-leaf-progress__tip" style={{ left: `${pct}%` }}>
          <svg viewBox="0 0 20 14" width={22} height={15.4} className="tg-leaf-progress__leaf">
            <path d="M1 12 C3 4 10 0 19 2 C16 10 9 14 1 12 Z" fill="var(--tangi-leaf)" />
            <path d="M2 11.5 C7 8 12 5 17 3" stroke="var(--tangi-leaf-dark)" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          </svg>
          {[
            { size: 10, x: 20, y: -27, delay: "0s" },
            { size: 8, x: 25, y: -15, delay: "1.35s" },
          ].map((st, i) => (
            <svg key={i} viewBox="0 0 10 10" width={st.size} height={st.size} className="tg-leaf-progress__star" style={{ left: st.x, top: st.y, animationDelay: st.delay }}>
              <path d="M5 0 C5.6 3.6 6.4 4.4 10 5 C6.4 5.6 5.6 6.4 5 10 C4.4 6.4 3.6 5.6 0 5 C3.6 4.4 4.4 3.6 5 0 Z" fill="currentColor" />
            </svg>
          ))}
        </span>
      </div>
      <div className="tg-leaf-progress__row">
        <span>{status}</span>
        <span className="tg-leaf-progress__pct">{Math.round(pct)}%</span>
      </div>
    </div>
  );
}

export type Day = { date: Date; dots?: number; caption?: ReactNode };
/** A week (or any run) of days to pick from, e.g. the planner's week strip. */
export function DayPicker({
  days,
  value,
  onChange,
  today = new Date(),
  locale,
  className,
}: {
  days: Day[];
  value?: Date | null;
  onChange?: (d: Date) => void;
  today?: Date;
  locale?: string;
  className?: string;
}) {
  const same = (a?: Date | null, b?: Date | null) => !!a && !!b && a.toDateString() === b.toDateString();
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  return (
    <div role="group" aria-label="Days" className={cx("tg-days", className)}>
      {days.map(({ date, dots = 0, caption }) => (
        <button
          key={date.toDateString()}
          type="button"
          className="tg-day"
          aria-pressed={same(date, value)}
          aria-current={same(date, today) ? "date" : undefined}
          onClick={() => onChange?.(date)}
        >
          <span className="tg-day__weekday">{weekday.format(date)}</span>
          <span className="tg-day__date">{date.getDate()}</span>
          <span className="tg-day__dots" aria-hidden>
            {Array.from({ length: Math.min(dots, 4) }, (_, i) => (
              <span key={i} />
            ))}
          </span>
          {caption && <span className="tg-day__caption">{caption}</span>}
        </button>
      ))}
    </div>
  );
}

/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it. */
export function List({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div role="list" className={cx("tg-list", className)} {...rest} />;
}

/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it.
 *  A row in a list: optional leading control, the label, and trailing meta (chips, dates, actions). */
export function ListRow({ leading, children, meta, done, className, ...rest }: HTMLAttributes<HTMLDivElement> & { leading?: ReactNode; meta?: ReactNode; done?: boolean }) {
  return (
    <div role="listitem" className={cx("tg-row", className)} data-done={done || undefined} {...rest}>
      {leading}
      <span className="tg-row__label">{children}</span>
      {meta && <span className="tg-row__meta">{meta}</span>}
    </div>
  );
}

export function Board({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("tg-board", className)} {...rest} />;
}

export function BoardColumn({ title, count, children, empty = "Nothing here yet.", className }: { title: ReactNode; count?: ReactNode; children?: ReactNode; empty?: ReactNode; className?: string }) {
  const has = Array.isArray(children) ? children.some(Boolean) : !!children;
  return (
    <section className={cx("tg-board__column", className)}>
      <header className="tg-board__header">
        <span>{title}</span>
        {count !== undefined && <Count>{count}</Count>}
      </header>
      {has ? children : <div className="tg-board__empty">{empty}</div>}
    </section>
  );
}

export function BoardCard({ dragging, className, ...rest }: HTMLAttributes<HTMLDivElement> & { dragging?: boolean }) {
  return <div className={cx("tg-board__card", className)} data-dragging={dragging || undefined} {...rest} />;
}

/** Modal dialog: backdrop, Escape and backdrop-click to close, focus moves in and returns. `eyebrow` is the small label above the title. */
export function Dialog({
  open,
  onClose,
  eyebrow,
  title,
  children,
  footer,
  width = 520,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    panel.current?.querySelector<HTMLElement>("input, select, textarea, button:not([data-close])")?.focus();
    const unEsc = pushEscape(() => closeRef.current());
    return () => {
      unEsc();
      before?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  // Rendered into <body> so a scrolling or rounded parent can't clip the dimmed backdrop.
  return createPortal(
    <div className="tg-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} className="tg-dialog tg-dialog--animate" style={{ maxWidth: width }}>
        <div className="tg-dialog__header">
          <div>
            {eyebrow && <div className="tg-label">{eyebrow}</div>}
            <h2 id={titleId} className="tg-section-title" style={{ fontSize: "var(--tangi-text-2xl)" }}>
              {title}
            </h2>
          </div>
          <Button size="icon" variant="ghost" aria-label="Close" data-close onClick={onClose}>
            <X />
          </Button>
        </div>
        {children}
        {footer && <div className="tg-dialog__footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/** The picked row's mark: a little orange dot with a white tick. */
/** `empty`: the same circle with no tick, for a row that can be ticked but isn't (pick-several lists). */
export function Picked({ className, empty }: { className?: string; empty?: boolean }) {
  return (
    <span aria-hidden className={cx("tg-picked", empty && "tg-picked--empty", className)}>
      {!empty && <Check size={12} weight="bold" />}
    </span>
  );
}

/** A row you pick from (voice lists, menus, history). Hover is a light tint, selected a stronger one plus the Picked mark. */
export const Option = forwardRef<HTMLButtonElement, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & { selected?: boolean; leading?: ReactNode }>(
  function Option({ selected, leading, children, className, ...rest }, ref) {
    return (
      <button ref={ref} type="button" aria-pressed={!!selected} className={cx("tg-option", className)} {...rest}>
        {leading}
        <span className="tg-option__label">{children}</span>
        {selected && <Picked />}
      </button>
    );
  },
);
