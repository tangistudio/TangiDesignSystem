import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { Picked } from "./controls.js";
import { CaretDown } from "./icons.js";
import { scriptProps } from "./catalog.js";

/** `icon` leads the row in an 18 px box; `avatar` leads it as a 28 px picture: an image URL (cropped to a circle) or your
 *  own drawing (a ReactNode, shown as it is, not clipped). `description` adds a second, quieter line ("Dynamic, with real
 *  rhythm · English"); with it the picture grows to 32 px. A `disabled` row can't be picked; `disabledReason` says why on
 *  hover, and `trailing` replaces the Picked mark (e.g. a red alert). Labels in Farsi read right to left by themselves. */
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

const GAP = 8;
const EDGE = 16; // Same as menus (overlay.tsx): 16 px from the window edges.
const MAX_MENU = 460;

/**
 * Choosing one of many: a gray pill with the current choice and a ⌄ that opens a menu of rows (hover `app-hover`, the
 * pick `app-selected` plus <Picked />). Use it instead of the browser's own select. Picking closes it; Esc or a click
 * outside closes it too; arrow keys, Home and End move between rows.
 */
export function Picker<T extends string>({
  value,
  options,
  onChange,
  label,
  align = "end",
  variant = "secondary",
  className,
  menuWidth = 256,
  footer,
  title,
  groups,
  size = "lg",
  leading,
  disabled,
  disabledReason,
}: {
  /** `sm` for a smaller pill (30 px), e.g. inside a list row. */
  size?: "lg" | "sm";
  /** What leads the trigger instead of the picked option's picture: your own drawing, placed as you like. */
  leading?: ReactNode;
  /** Locks the picker; `disabledReason` says why on hover ("Making your clip…"). */
  disabled?: boolean;
  disabledReason?: string;
  value: T;
  /** The rows. Leave empty when you pass `groups`. */
  options: PickerOption<T>[];
  /** Rows in titled groups instead of one list; a `foldable` group folds open with its title. */
  groups?: PickerGroup<T>[];
  onChange: (v: T) => void;
  /** What's being picked, for screen readers ("Microphone"). */
  label: string;
  /** Which edge of the trigger the menu lines up with. */
  align?: "start" | "end";
  /** `secondary` (gray fill) in toolbars and cards; `outline` (no fill, soft ring) when it sits straight on the page. */
  variant?: "secondary" | "outline";
  className?: string;
  /** Menu width in px. */
  menuWidth?: number;
  /** A small title on top of the rows ("Your voices"). */
  title?: ReactNode;
  /** One extra action under the rows, after a divider (e.g. "Show mic names"). Gets a function that closes the menu. */
  footer?: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  // Hidden at its final width while it's measured, so placing it uses the real size (not the whole window).
  const hidden: CSSProperties = { position: "fixed", left: 0, top: 0, width: menuWidth, visibility: "hidden" };
  const [style, setStyle] = useState<CSSProperties>(hidden);
  const listId = useId();
  const all = groups ? groups.flatMap((g) => g.options) : options;
  const current = all.find((o) => o.value === value) ?? all[0];
  const [unfolded, setUnfolded] = useState<Set<number>>(new Set());
  const isOpen = (i: number, g: PickerGroup<T>) => !g.foldable || (g.open ?? unfolded.has(i)) || g.options.some((o) => o.value === value);
  const fold = (i: number, g: PickerGroup<T>) => {
    const next = !isOpen(i, g);
    g.onOpenChange?.(next);
    setUnfolded((u) => new Set(next ? [...u, i] : [...u].filter((x) => x !== i)));
  };
  const picture = (a: string | ReactNode) => (typeof a === "string" ? <img src={a} alt="" /> : a);
  const close = (refocus = true) => {
    setOpen(false);
    setStyle(hidden);
    if (refocus) trigger.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open || !trigger.current || !menu.current) return;
    const t = trigger.current.getBoundingClientRect();
    const { width, height } = menu.current.getBoundingClientRect();
    // Open on the side with room; if neither fits, the roomier side, and the rows scroll so the footer stays in view.
    const roomBelow = innerHeight - EDGE - (t.bottom + GAP);
    const roomAbove = t.top - GAP - EDGE;
    const below = height <= roomBelow || roomBelow >= roomAbove;
    const maxHeight = Math.min(MAX_MENU, below ? roomBelow : roomAbove);
    const h = Math.min(height, maxHeight);
    const x = align === "end" ? t.right - width : t.left;
    setStyle({
      position: "fixed",
      left: Math.min(Math.max(x, EDGE), innerWidth - width - EDGE),
      top: below ? t.bottom + GAP : t.top - GAP - h,
      width: menuWidth,
      maxHeight,
    });
  }, [open, align, menuWidth]);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus() ?? menu.current?.querySelector<HTMLElement>('[role="option"]')?.focus();
    const away = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!menu.current?.contains(n) && !trigger.current?.contains(n)) close(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && (e.preventDefault(), close());
    const shut = () => close(false);
    document.addEventListener("pointerdown", away, true);
    window.addEventListener("keydown", key);
    window.addEventListener("resize", shut);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", shut);
    };
  }, [open]);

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
      <Button
        ref={trigger}
        variant={variant}
        size={size === "sm" ? "sm" : "lg"}
        disabled={disabled}
        title={disabled ? disabledReason : undefined}
        className={cx("tg-picker", className)}
        aria-label={`${label}: ${current?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (setStyle(hidden), setOpen((o) => !o))}
        onKeyDown={(e) => (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), setOpen(true))}
      >
        {leading ?? (current?.avatar ? typeof current.avatar === "string" ? <img className="tg-picker__avatar" src={current.avatar} alt="" /> : <span className="tg-picker__avatar tg-picker__avatar--node">{current.avatar}</span> : current?.icon)}
        <span className="tg-picker__value" {...scriptProps(current?.label ?? "")}>{current?.label}</span>
        <CaretDown className="tg-picker__caret" data-open={open || undefined} />
      </Button>
      {open &&
        createPortal(
          <div ref={menu} className="tg-popover tg-picker__menu" data-size={size === "sm" ? "sm" : undefined} style={style} onKeyDown={move}>
            {title && <div className="tg-menu__title">{title}</div>}
            <div className="tg-picker__scroll">
            {(groups ?? [{ title: null, options }]).map((g, gi) => (
              <div key={gi} className="tg-picker__group">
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
                  <div id={gi === 0 ? listId : undefined} role="listbox" aria-label={typeof g.title === "string" ? g.title : label} className="tg-picker__list">
                    {g.options.map((o) => {
                const on = o.value === value;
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
                      onChange(o.value);
                      close();
                    }}
                  >
                    {o.avatar ? (
                      <span className={cx("tg-menu__media tg-menu__media--avatar", typeof o.avatar !== "string" && "tg-menu__media--node")}>{picture(o.avatar)}</span>
                    ) : (
                      o.icon && <span className="tg-menu__media">{o.icon}</span>
                    )}
                    {o.description ? (
                      <span className="tg-option__label tg-menu__label--two">
                        <span {...scriptProps(o.label)}>{o.label}</span>
                        <span className="tg-menu__description">{o.description}</span>
                      </span>
                    ) : (
                      <span className="tg-option__label" {...scriptProps(o.label)}>{o.label}</span>
                    )}
                    {o.trailing ?? (on && <Picked />)}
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
