import { forwardRef, useId, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { useAnchoredMenu, withTip } from "./anchor.js";
import { Picked } from "./controls.js";
import { CaretDown } from "./icons.js";
import { scriptProps } from "./catalog.js";

/** `icon` leads the row in an 18 px box; `avatar` leads it as a 28 px picture: an image URL (cropped to a circle) or your
 *  own drawing (a ReactNode, shown as it is, not clipped). `description` adds a second, quieter line ("Dynamic, with real
 *  rhythm · English"); with it the picture grows to 32 px. A `disabled` row can't be picked; `disabledReason` says why on
 *  hover, and `trailing` goes at the row's end (e.g. a red alert), before the Picked mark when it's the pick. Labels in Farsi read right to left by themselves. */
export type PickerOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
  avatar?: string | ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  disabledReason?: string;
  trailing?: ReactNode;
};

/** A titled group of rows in a Picker ("Your voices", "AI voices"). `foldable` starts it folded with a count, unless it holds the pick. */
export type PickerGroup<T extends string> = {
  title: ReactNode;
  options: PickerOption<T>[];
  foldable?: boolean;
  /** A foldable group's state, if you keep it yourself (e.g. remembered across pickers). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const MAX_MENU = 460;

/** `outline` looks the same as `secondary` since "All outline" (Dec 5) and is kept so nothing breaks: leave it out. */
export type PickerVariant = "secondary" | "outline" | "field";

/** A Picker's trigger on its own, for pickers that draw their own menu (LanguagePicker, QualityPicker): the pill (or the
 *  full-width `field`) with an optional quieter `prefix` ("Quality"), the value and a caret that turns over while open.
 *  `caret={false}` drops the caret, for a chip that opens a popover rather than a list ("Speed 1.00×"). */
export const PickerTrigger = forwardRef<
  HTMLButtonElement,
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "prefix"> & {
    variant?: PickerVariant;
    size?: "lg" | "sm";
    prefix?: ReactNode;
    leading?: ReactNode;
    open?: boolean;
    /** What's picked, shown on the pill. */
    value: ReactNode;
    /** Show the caret (on by default). */
    caret?: boolean;
  }
>(function PickerTrigger({ variant = "secondary", size = "lg", prefix, leading, open, value, caret = true, className, children, ...rest }, ref) {
  const inside = (
    <>
      {leading}
      {prefix != null && <span className="tg-picker__prefix">{prefix}</span>}
      <span className="tg-picker__value" {...(typeof value === "string" ? scriptProps(value) : {})}>
        {value}
      </span>
      {children}
      {caret && <CaretDown className="tg-picker__caret" data-open={open || undefined} />}
    </>
  );
  if (variant === "field")
    return (
      <button ref={ref} type="button" data-size={size === "sm" ? "sm" : undefined} className={cx("tg-picker tg-picker--field", className)} {...rest}>
        {inside}
      </button>
    );
  return (
    <Button ref={ref} variant={variant} size={size === "sm" ? "sm" : "lg"} className={cx("tg-picker", prefix != null && "tg-picker--prefix", className)} {...rest}>
      {inside}
    </Button>
  );
});

/** "Headings, Labels +2": the first two picks, then how many more; `none` when nothing is picked. */
export function pickSummary(labels: string[], none = "None") {
  if (!labels.length) return none;
  return labels.slice(0, 2).join(", ") + (labels.length > 2 ? ` +${labels.length - 2}` : "");
}

type PickOne<T extends string> = { multiple?: false; value: T; onChange: (v: T) => void };
/** `multiple`: pick several. Rows toggle and the menu stays open; the trigger sums up the picks (`summary` to word it yourself). */
type PickMany<T extends string> = { multiple: true; value: T[]; onChange: (v: T[]) => void; summary?: ReactNode; none?: string };

/**
 * Choosing one of many: a gray pill with the current choice and a ⌄ that opens a menu of rows (hover `app-hover`, the
 * pick its <Picked /> mark; decided Dec 7, the tint is only where you point). Use it instead of the browser's own select. Picking closes it; Esc or a click
 * outside closes it too; arrow keys, Home and End move between rows. With `multiple` it picks several: the same menu and
 * rows, but every row leads with a check circle (empty until ticked) and there's no tick on the right; clicking toggles
 * a row and the menu stays open.
 */
export type PickerProps<T extends string> = {
  /** `sm` for a smaller pill (30 px), e.g. inside a list row. */
  size?: "lg" | "sm";
  /** What leads the trigger instead of the picked option's picture: your own drawing, placed as you like. */
  leading?: ReactNode;
  /** A quieter word before the value on the trigger ("Quality"). */
  prefix?: ReactNode;
  /** A hint on the trigger, shown in the package Tooltip (what the choice means, why it's set). */
  tooltip?: ReactNode;
  /** Locks the picker; `disabledReason` says why on hover ("Making your clip…"). */
  disabled?: boolean;
  disabledReason?: string;
  /** The rows. Leave empty when you pass `groups`. */
  options: PickerOption<T>[];
  /** Rows in titled groups instead of one list; a `foldable` group folds open with its title. */
  groups?: PickerGroup<T>[];
  /** What's being picked, for screen readers ("Microphone"). */
  label: string;
  /** Which edge of the trigger the menu lines up with. */
  align?: "start" | "center" | "end";
  /** `secondary` (gray fill) in toolbars and cards; `outline` (no fill, soft ring) when it sits straight on the page;
   *  `field` for a full-width row in a form (44 px, `app-box` fill) whose menu is as wide as it. */
  variant?: PickerVariant;
  className?: string;
  /** Menu width in px (a `field` menu is as wide as the field). */
  menuWidth?: number;
  /** The picked option's avatar sits on the pill's left end, a little tilted and peeking out over the top, so the pill
   *  keeps the height of the buttons beside it (Tangi Voice's voice picker). For an outline or secondary pill. */
  peek?: boolean;
  /** A small title on top of the rows ("Your voices"). */
  title?: ReactNode;
  /** One extra action under the rows, after a divider (e.g. "Show mic names"). Gets a function that closes the menu. */
  footer?: (close: () => void) => ReactNode;
} & (PickOne<T> | PickMany<T>);

export function Picker<T extends string>(props: PickerProps<T>) {
  const {
    options,
    label,
    align = "end",
    variant = "secondary",
    className,
    menuWidth,
    footer,
    title,
    groups,
    size = "lg",
    leading,
    prefix,
    tooltip,
    disabled,
    disabledReason,
    peek,
  } = props;
  const picked: T[] = props.multiple ? props.value : [props.value];
  const isPicked = (v: T) => picked.includes(v);
  const toggle = (v: T) =>
    props.multiple ? props.onChange(isPicked(v) ? props.value.filter((x) => x !== v) : [...props.value, v]) : props.onChange(v);

  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const listId = useId();
  const all = groups ? groups.flatMap((g) => g.options) : options;
  const anyIcon = all.some((o) => o.icon && !o.avatar);
  const current = props.multiple ? undefined : (all.find((o) => o.value === props.value) ?? all[0]);
  const shown = props.multiple ? (props.summary ?? pickSummary(all.filter((o) => isPicked(o.value)).map((o) => o.label), props.none)) : current?.label;
  const [unfolded, setUnfolded] = useState<Set<number>>(new Set());
  const isOpen = (i: number, g: PickerGroup<T>) => !g.foldable || (g.open ?? unfolded.has(i)) || g.options.some((o) => isPicked(o.value));
  const fold = (i: number, g: PickerGroup<T>) => {
    const next = !isOpen(i, g);
    g.onOpenChange?.(next);
    setUnfolded((u) => new Set(next ? [...u, i] : [...u].filter((x) => x !== i)));
  };
  const picture = (a: string | ReactNode) => (typeof a === "string" ? <img src={a} alt="" /> : a);
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const field = variant === "field";
  // Open on the side with room; if neither fits, the roomier side, and the rows scroll so the footer stays in view.
  const style = useAnchoredMenu({
    open,
    anchor: () => trigger.current,
    menu,
    width: field ? "trigger" : menuWidth,
    align: field ? "start" : align,
    max: MAX_MENU,
    onClose: close,
    onOpen: () => (menu.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? menu.current?.querySelector<HTMLElement>('[role="option"]'))?.focus(),
  });

  const move = (e: ReactKeyboardEvent) => {
    const rows = [...(menu.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    const i = rows.indexOf(document.activeElement as HTMLElement);
    const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : null;
    if (to === null) return;
    e.preventDefault();
    rows[(to + rows.length) % rows.length]?.focus();
  };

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
          className={cx(peek && !!current?.avatar && "tg-picker--peek", className)}
          aria-label={`${label}: ${typeof shown === "string" ? shown : ""}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), setOpen(true))}
          leading={
            leading ??
            (peek && current?.avatar ? (
              <span className="tg-picker__peek" aria-hidden>
                {typeof current.avatar === "string" ? <img className="tg-picker__avatar" src={current.avatar} alt="" /> : current.avatar}
              </span>
            ) : current?.avatar ? (
              typeof current.avatar === "string" ? (
                <img className="tg-picker__avatar" src={current.avatar} alt="" />
              ) : (
                <span className="tg-picker__avatar tg-picker__avatar--node">{current.avatar}</span>
              )
            ) : (
              current?.icon
            ))
          }
          value={shown}
        />,
        disabled && disabledReason ? disabledReason : tooltip,
        field,
      )}
      {open &&
        createPortal(
          <div ref={menu} className="tg-popover tg-picker__menu" data-size={size === "sm" ? "sm" : undefined} style={style} onKeyDown={move}>
            {title && <div className="tg-menu__title">{title}</div>}
            <div className="tg-picker__scroll">
            {(groups ?? [{ title: null, options }]).map((g, gi) => (
              <div key={gi} className="tg-picker__group" data-untitled={!g.title || undefined}>
                {g.title &&
                  (g.foldable ? (
                    <button type="button" className="tg-menu__title tg-picker__fold" aria-expanded={isOpen(gi, g)} onClick={() => fold(gi, g)}>
                      <span>
                        {g.title} {!isOpen(gi, g) && <span className="tg-picker__count">· {g.options.length}</span>}
                      </span>
                      <CaretDown className="tg-picker__caret" data-open={isOpen(gi, g) || undefined} />
                    </button>
                  ) : (
                    <div className="tg-menu__title">{g.title}</div>
                  ))}
                {isOpen(gi, g) && (
                  <div id={gi === 0 ? listId : undefined} role="listbox" aria-multiselectable={props.multiple || undefined} aria-label={typeof g.title === "string" ? g.title : label} className="tg-picker__list">
                    {g.options.map((o) => {
                const on = isPicked(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="option"
                    aria-selected={on}
                    aria-disabled={o.disabled || undefined}
                    title={o.disabled ? o.disabledReason : undefined}
                    className="tg-option tg-picker__option"
                    data-two={o.description ? "" : undefined}
                    onClick={() => {
                      if (o.disabled) return;
                      toggle(o.value);
                      if (!props.multiple) close();
                    }}
                  >
                    {props.multiple && <Picked empty={!on} />}
                    {o.avatar ? (
                      <span className={cx("tg-menu__media tg-menu__media--avatar", typeof o.avatar !== "string" && "tg-menu__media--node")}>{picture(o.avatar)}</span>
                    ) : (
                      // A row without an icon keeps an empty icon box when others have one, so every label lines up.
                      (o.icon || anyIcon) && <span className="tg-menu__media">{o.icon}</span>
                    )}
                    {o.description ? (
                      <span className="tg-option__label tg-menu__label--two">
                        <span {...scriptProps(o.label)}>{o.label}</span>
                        <span className="tg-menu__description">{o.description}</span>
                      </span>
                    ) : (
                      <span className="tg-option__label" {...scriptProps(o.label)}>{o.label}</span>
                    )}
                    {o.trailing}
                    {on && !props.multiple && <Picked />}
                  </button>
                );
              })}
                  </div>
                )}
              </div>
            ))}
            </div>
            {footer && <div className="tg-picker__footer">{footer(() => close())}</div>}
          </div>,
          document.body,
        )}
    </>
  );
}
