import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { Picked } from "./controls.js";
import { CaretDown } from "./icons.js";

/** `icon` leads the row in an 18 px box; `avatar` (an image URL) leads it as a 28 px circle instead.
 *  `description` adds a second, quieter line ("Dynamic, with real rhythm · English"); with it the picture grows to 32 px. */
export type PickerOption<T extends string> = { value: T; label: string; icon?: ReactNode; avatar?: string; description?: ReactNode };

/** A titled group of rows in a Picker ("Your voices", "AI voices"). `foldable` starts it folded with a count, unless it holds the pick. */
export type PickerGroup<T extends string> = { title: ReactNode; options: PickerOption<T>[]; foldable?: boolean };

const GAP = 8;
const EDGE = 16; // Same as menus (overlay.tsx): 16 px from the window edges.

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
}: {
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
  const isOpen = (i: number, g: PickerGroup<T>) => !g.foldable || unfolded.has(i) || g.options.some((o) => o.value === value);
  const close = (refocus = true) => {
    setOpen(false);
    setStyle(hidden);
    if (refocus) trigger.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open || !trigger.current || !menu.current) return;
    const t = trigger.current.getBoundingClientRect();
    const { width, height } = menu.current.getBoundingClientRect();
    const below = t.bottom + GAP + height <= innerHeight - EDGE || t.top - GAP - height < EDGE;
    const x = align === "end" ? t.right - width : t.left;
    setStyle({
      position: "fixed",
      left: Math.min(Math.max(x, EDGE), innerWidth - width - EDGE),
      top: below ? t.bottom + GAP : t.top - GAP - height,
      width: menuWidth,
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
        className={cx("tg-picker", className)}
        aria-label={`${label}: ${current?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (setStyle(hidden), setOpen((o) => !o))}
        onKeyDown={(e) => (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), setOpen(true))}
      >
        {current?.avatar ? <img className="tg-picker__avatar" src={current.avatar} alt="" /> : current?.icon}
        <span className="tg-picker__value">{current?.label}</span>
        <CaretDown className="tg-picker__caret" data-open={open || undefined} />
      </Button>
      {open &&
        createPortal(
          <div ref={menu} className="tg-popover tg-picker__menu" style={style} onKeyDown={move}>
            {title && <div className="tg-menu__title">{title}</div>}
            {(groups ?? [{ title: null, options }]).map((g, gi) => (
              <div key={gi} className="tg-picker__group">
                {g.title &&
                  (g.foldable ? (
                    <button type="button" className="tg-menu__title tg-picker__fold" aria-expanded={isOpen(gi, g)} onClick={() => setUnfolded((u) => new Set(u.has(gi) ? [...u].filter((x) => x !== gi) : [...u, gi]))}>
                      <span>
                        {g.title} <span className="tg-picker__count">· {g.options.length}</span>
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
                    className="tg-option tg-picker__option"
                    data-two={o.description ? "" : undefined}
                    onClick={() => {
                      onChange(o.value);
                      close();
                    }}
                  >
                    {o.avatar ? (
                      <span className="tg-menu__media tg-menu__media--avatar">
                        <img src={o.avatar} alt="" />
                      </span>
                    ) : (
                      o.icon && <span className="tg-menu__media">{o.icon}</span>
                    )}
                    {o.description ? (
                      <span className="tg-option__label tg-menu__label--two">
                        {o.label}
                        <span className="tg-menu__description">{o.description}</span>
                      </span>
                    ) : (
                      <span className="tg-option__label">{o.label}</span>
                    )}
                    {on && <Picked />}
                  </button>
                );
              })}
                  </div>
                )}
              </div>
            ))}
            {footer && <div className="tg-picker__footer">{footer(() => close())}</div>}
          </div>,
          document.body,
        )}
    </>
  );
}
