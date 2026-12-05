import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Tooltip } from "./tooltip.js";
import { pushEscape } from "./escape.js";

/** 8 px from the trigger, 16 px from the window edges: the same for every menu and popover. */
export const GAP = 4;
export const EDGE = 16;

/** Menu width (decided Dec 4): every menu and picker list is 200 px when its rows fit, else 256 px (voices, long
 *  names). Measured from the rows' natural width; a menu given its own width keeps it, a field's list is the field's. */
export const MENU_NARROW = 200;
export const MENU_WIDE = 256;
export function fitMenuWidth(el: HTMLElement) {
  el.style.width = "max-content";
  const natural = Math.ceil(el.getBoundingClientRect().width);
  return Math.min(natural <= MENU_NARROW ? MENU_NARROW : MENU_WIDE, innerWidth - 2 * EDGE);
}

const HIDDEN: CSSProperties = { position: "fixed", left: 0, top: 0, visibility: "hidden" };

/**
 * Where a menu that opens from a trigger goes: below it when it fits, otherwise on the side with more room, capped to
 * that room (and to `max`) so its rows scroll instead of leaving the window. Above the trigger it's pinned by its bottom
 * edge, so a list that gets shorter (a search) stays next to the pill. Also closes it on Esc (refocusing the trigger),
 * a click outside or a window resize. `width: "trigger"` makes it as wide as the trigger; no width gives it the menu
 * width (200 or 256 px, see `fitMenuWidth`).
 */
export function useAnchoredMenu({
  open,
  anchor,
  menu,
  width,
  align = "start",
  max = 460,
  minWidth = 0,
  onClose,
  onOpen,
}: {
  open: boolean;
  anchor: () => HTMLElement | null | undefined;
  menu: { current: HTMLElement | null };
  width?: number | "trigger";
  align?: "start" | "center" | "end";
  max?: number;
  /** The narrowest it gets (a `"trigger"` width on a narrow trigger), still kept inside the window. */
  minWidth?: number;
  onClose: (refocus: boolean) => void;
  /** Runs once it's placed and showing (move focus into it here: it can't take focus while it's being measured). */
  onOpen?: () => void;
}): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>(HIDDEN);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const openRef = useRef(onOpen);
  openRef.current = onOpen;

  useLayoutEffect(() => {
    const t = anchor();
    const el = menu.current;
    if (!open || !t || !el) return void setStyle(HIDDEN);
    const r = t.getBoundingClientRect();
    const w = Math.min(Math.max(width === "trigger" ? r.width : (width ?? fitMenuWidth(el)), minWidth), innerWidth - 2 * EDGE);
    el.style.width = `${w}px`;
    el.style.maxHeight = "none";
    const height = el.getBoundingClientRect().height;
    const roomBelow = innerHeight - EDGE - (r.bottom + GAP);
    const roomAbove = r.top - GAP - EDGE;
    const below = height <= roomBelow || roomBelow >= roomAbove;
    const x = align === "end" ? r.right - w : align === "center" ? r.left + (r.width - w) / 2 : r.left;
    setStyle({
      position: "fixed",
      left: Math.min(Math.max(x, EDGE), innerWidth - w - EDGE),
      ...(below ? { top: r.bottom + GAP } : { bottom: innerHeight - r.top + GAP }),
      width: w,
      maxHeight: Math.max(0, Math.min(max, below ? roomBelow : roomAbove)),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, width, align, max, minWidth]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => openRef.current?.());
    const away = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!menu.current?.contains(n) && !anchor()?.contains(n)) closeRef.current(false);
    };
    const shut = () => closeRef.current(false);
    // Scrolling the page behind closes the menu, so it never floats away from its trigger; scrolling its own rows doesn't.
    const scrolled = (e: Event) => {
      const n = e.target as Node;
      if (!menu.current?.contains(n)) closeRef.current(false);
    };
    document.addEventListener("pointerdown", away, true);
    const unEsc = pushEscape(() => closeRef.current(true));
    window.addEventListener("resize", shut);
    document.addEventListener("scroll", scrolled, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", away, true);
      unEsc();
      window.removeEventListener("resize", shut);
      document.removeEventListener("scroll", scrolled, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return style;
}

/** Wraps a trigger in the package Tooltip when there's a hint; a `field` trigger keeps its full width. */
export function withTip(trigger: ReactNode, tooltip: ReactNode | undefined, full = false) {
  if (tooltip == null || tooltip === "") return trigger;
  return (
    <Tooltip label={tooltip} style={full ? { display: "flex", width: "100%" } : undefined}>
      {trigger}
    </Tooltip>
  );
}


/** Menu rows: the enabled `.tg-menu__item` rows of a menu, for arrow keys. */
export const MENU_ROWS = '.tg-menu__item:not([aria-disabled="true"])';

/** Up/Down/Home/End move focus between the rows inside `box`. Skipped when someone already handled the key, or while
 *  typing in a field (Home and End belong to the text there). Returns true when it moved. */
export function moveBetweenRows(e: ReactKeyboardEvent, box: HTMLElement | null, rows = MENU_ROWS) {
  if (e.defaultPrevented || !box) return false;
  const t = e.target as HTMLElement;
  if (t.closest("input, textarea, select, [contenteditable='true']")) return false;
  const list = [...box.querySelectorAll<HTMLElement>(rows)];
  if (!list.length) return false;
  const i = list.findIndex((r) => r.contains(document.activeElement));
  const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? (i < 0 ? list.length - 1 : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : null;
  if (to === null) return false;
  e.preventDefault();
  list[(to + list.length) % list.length]?.focus();
  return true;
}
