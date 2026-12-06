import {
  cloneElement,
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx, type IconLike } from "./components.js";
import { CaretRight } from "./icons.js";
import { pushEscape } from "./escape.js";
import { fitMenuWidth } from "./anchor.js";

const GAP = 4;
const EDGE = 16;

type Side = "bottom" | "top" | "right" | "left";
/** `center` centres the box on what opened it (for a trigger centred on its own, like a big picture). */
export type Align = "start" | "center" | "end";
type Anchor = { left: number; top: number; right: number; bottom: number };

/** Places a floating box next to an anchor: on `side`, lined up at `align`, flipped when it wouldn't fit and kept
 *  16 px inside the window. Measured hidden first, so it never flashes in the wrong spot. */
function place(a: Anchor, box: { width: number; height: number }, side: Side, align: Align): CSSProperties {
  const w = innerWidth;
  const h = innerHeight;
  let left: number;
  let top: number;
  if (side === "bottom" || side === "top") {
    const below = side === "bottom" ? a.bottom + GAP + box.height <= h - EDGE || a.top - GAP - box.height < EDGE : a.top - GAP - box.height < EDGE;
    top = below ? a.bottom + GAP : a.top - GAP - box.height;
    left = align === "end" ? a.right - box.width : align === "center" ? (a.left + a.right - box.width) / 2 : a.left;
  } else {
    const right = side === "right" ? a.right + box.width + EDGE <= w || a.left - box.width < EDGE : a.left - box.width < EDGE;
    left = right ? a.right - 4 : a.left - box.width + 4;
    top = align === "end" ? a.bottom - box.height : align === "center" ? (a.top + a.bottom - box.height) / 2 : a.top - 8;
  }
  return {
    position: "fixed",
    left: Math.min(Math.max(left, EDGE), w - box.width - EDGE),
    top: Math.min(Math.max(top, EDGE), h - box.height - EDGE),
  };
}

const HIDDEN: CSSProperties = { position: "fixed", left: 0, top: 0, visibility: "hidden" };

/** A floating box drawn on <body>. Closes on Esc, a click outside, scroll-away resize. Use Popover or Menu instead of
 *  this directly. */
function Floating({
  anchor,
  side,
  align,
  onClose,
  className,
  style,
  children,
  role,
  ignore,
  onKeyDown,
  autoFocus,
  label,
  onPointerEnter,
  onPointerLeave,
  fit,
}: {
  anchor: () => Anchor | null;
  side: Side;
  align: Align;
  onClose: (refocus: boolean) => void;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  role?: string;
  ignore?: () => Element | null;
  onKeyDown?: (e: ReactKeyboardEvent) => void;
  autoFocus?: () => void;
  label?: string;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
  /** Takes the menu width (200 or 256 px) from its rows. */
  fit?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<CSSProperties>(HIDDEN);
  useLayoutEffect(() => {
    const a = anchor();
    if (!a || !box.current) return;
    const w = fit ? fitMenuWidth(box.current) : undefined;
    if (w) box.current.style.width = `${w}px`;
    const r = box.current.getBoundingClientRect();
    setPos({ ...place(a, { width: r.width, height: r.height }, side, align), ...(w ? { width: w } : {}) });
  }, []);
  useEffect(() => {
    autoFocus?.();
    const away = (e: PointerEvent) => {
      const n = e.target as Node;
      if (box.current?.contains(n) || ignore?.()?.contains(n)) return;
      if ((n as Element).closest?.("[data-tg-floating]")) return;
      onClose(false);
    };
    const shut = () => onClose(false);
    // Scrolling the page behind closes it, so it never floats away from what opened it; scrolling inside it doesn't.
    const scrolled = (e: Event) => {
      const n = e.target as Node;
      if (box.current?.contains(n) || (n as Element).closest?.("[data-tg-floating]")) return;
      onClose(false);
    };
    document.addEventListener("pointerdown", away, true);
    const unEsc = pushEscape(() => onClose(true));
    window.addEventListener("resize", shut);
    document.addEventListener("scroll", scrolled, true);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      unEsc();
      window.removeEventListener("resize", shut);
      document.removeEventListener("scroll", scrolled, true);
    };
  }, []);
  return createPortal(
    <div ref={box} data-tg-floating="" role={role} aria-label={label} className={className} style={{ ...style, ...pos }} onKeyDown={onKeyDown} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>
      {children}
    </div>,
    document.body,
  );
}

const rectOf = (el: Element | null): Anchor | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
};

/**
 * A general popover: a soft card that opens from a trigger (any element; it gets onClick and aria-expanded).
 * For choosing one of many use Picker; for a list of actions use Menu.
 */
export function Popover({
  trigger,
  children,
  side = "bottom",
  align = "start",
  width,
  label,
  className,
}: {
  trigger: ReactElement<{ onClick?: (e: React.MouseEvent) => void; "aria-expanded"?: boolean; "aria-haspopup"?: string; ref?: unknown }>;
  /** The content, or a function that gets `close`. */
  children: ReactNode | ((close: () => void) => ReactNode);
  side?: Side;
  align?: Align;
  width?: number;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLSpanElement>(null);
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) (host.current?.firstElementChild as HTMLElement | null)?.focus();
  };
  return (
    <>
      <span ref={host} style={{ display: "contents" }}>
        {cloneElement(trigger, {
          "aria-expanded": open,
          "aria-haspopup": "dialog",
          onClick: (e: React.MouseEvent) => (trigger.props.onClick?.(e), setOpen((o) => !o)),
        })}
      </span>
      {open && (
        <Floating
          anchor={() => rectOf(host.current?.firstElementChild ?? null)}
          ignore={() => host.current}
          side={side}
          align={align}
          onClose={close}
          role="dialog"
          label={label}
          className={cx("tg-popover tg-popover--card", className)}
          style={{ width }}
        >
          {typeof children === "function" ? children(() => close()) : children}
        </Floating>
      )}
    </>
  );
}

// ---------- Menu ----------

type MenuCtx = { close: (refocus?: boolean) => void };
const MenuContext = createContext<MenuCtx>({ close: () => {} });

const rows = (el: Element | null) => [...(el?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])];
function moveFocus(e: ReactKeyboardEvent, onLeft?: () => void) {
  const list = rows(e.currentTarget);
  const i = list.indexOf(document.activeElement as HTMLElement);
  const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : null;
  if (e.key === "ArrowLeft" && onLeft) return e.preventDefault(), e.stopPropagation(), onLeft();
  if (to === null) return;
  e.preventDefault();
  list[(to + list.length) % list.length]?.focus();
}

/** A list of actions that opens from a trigger (a "⋯" button, a toolbar button). Items: MenuItem, MenuSub,
 *  MenuSeparator, MenuLabel. Arrow keys move, → opens a sub-menu, Esc closes. */
export function Menu({
  trigger,
  children,
  align = "start",
  label,
  width,
}: {
  trigger: ReactElement<{ onClick?: (e: React.MouseEvent) => void; "aria-expanded"?: boolean; "aria-haspopup"?: string }>;
  children: ReactNode;
  align?: Align;
  label: string;
  width?: number;
}) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLSpanElement>(null);
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) (host.current?.firstElementChild as HTMLElement | null)?.focus();
  };
  return (
    <>
      <span ref={host} style={{ display: "contents" }}>
        {cloneElement(trigger, {
          "aria-expanded": open,
          "aria-haspopup": "menu",
          onClick: (e: React.MouseEvent) => (trigger.props.onClick?.(e), setOpen((o) => !o)),
        })}
      </span>
      {open && (
        <MenuContext.Provider value={{ close }}>
          <Floating
            anchor={() => rectOf(host.current?.firstElementChild ?? null)}
            ignore={() => host.current}
            side="bottom"
            align={align}
            onClose={close}
            role="menu"
            label={label}
            className="tg-popover tg-menu"
            style={{ width }}
            fit={width == null}
            onKeyDown={moveFocus}
            autoFocus={() => requestAnimationFrame(() => rows(document.querySelector('[data-tg-floating][role="menu"]'))[0]?.focus())}
          >
            {children}
          </Floating>
        </MenuContext.Provider>
      )}
    </>
  );
}

/** Wraps an area so right-clicking it opens a menu at the pointer (Shift+F10 or the context-menu key too). */
/** Right-click menu. While it's open, the thing it belongs to gets `data-open`, so a card keeps its hover look.
 *  `nativeOnSelection`: when the person has already selected text inside it, the system's text menu (Copy, Look Up,
 *  Writing Tools) opens instead, for rows with editable words. */
export function ContextMenu({
  children,
  menu,
  label,
  width,
  nativeOnSelection = false,
}: {
  children: ReactElement<{ onContextMenu?: (e: React.MouseEvent) => void; onMouseDown?: (e: React.MouseEvent) => void; onKeyDown?: (e: React.KeyboardEvent) => void; "data-open"?: string }>;
  menu: ReactNode;
  label: string;
  width?: number;
  nativeOnSelection?: boolean;
}) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const native = useRef(false);
  const close = () => setAt(null);
  return (
    <>
      {cloneElement(children, {
        "data-open": at ? "" : children.props["data-open"],
        onMouseDown: (e: React.MouseEvent) => {
          children.props.onMouseDown?.(e);
          // Checked on the press, before WebKit selects the word under a right-click.
          if (nativeOnSelection && (e.button === 2 || (e.button === 0 && e.ctrlKey))) {
            const sel = getSelection();
            native.current = !!sel && !sel.isCollapsed && !!sel.anchorNode && (e.currentTarget as Element).contains(sel.anchorNode);
          }
        },
        onContextMenu: (e: React.MouseEvent) => {
          children.props.onContextMenu?.(e);
          if (native.current) return void (native.current = false);
          e.preventDefault();
          setAt({ x: e.clientX, y: e.clientY });
        },
        onKeyDown: (e: React.KeyboardEvent) => {
          children.props.onKeyDown?.(e);
          if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
            e.preventDefault();
            const r = (e.currentTarget as Element).getBoundingClientRect();
            setAt({ x: r.left + 12, y: r.top + 12 });
          }
        },
      })}
      {at && (
        <MenuContext.Provider value={{ close }}>
          <Floating
            key={`${at.x},${at.y}`}
            anchor={() => ({ left: at.x, right: at.x, top: at.y - GAP, bottom: at.y - GAP })}
            side="bottom"
            align="start"
            onClose={close}
            role="menu"
            label={label}
            className="tg-popover tg-menu"
            style={{ width }}
            fit={width == null}
            onKeyDown={moveFocus}
            autoFocus={() => requestAnimationFrame(() => rows(document.querySelector('[data-tg-floating][role="menu"]'))[0]?.focus())}
          >
            {menu}
          </Floating>
        </MenuContext.Provider>
      )}
    </>
  );
}

/** Desktop apps (Tauri, Electron): right-click opens nothing where the app has no menu, so the web view's own menu
 *  ("Reload", "Inspect Element") never shows. Text being typed in or selected keeps the system's text menu, and a
 *  `ContextMenu` still opens its own. Call it once at the app's root, with `enabled` only in the desktop app (a website
 *  keeps the browser's menu). `keepWithAlt` lets Option/Alt+right-click through, for Inspect Element in development. */
export function useNativeMenuGuard({ enabled = true, keepWithAlt = false }: { enabled?: boolean; keepWithAlt?: boolean } = {}) {
  useEffect(() => {
    if (!enabled) return;
    const guard = (e: MouseEvent) => {
      if (e.defaultPrevented || (keepWithAlt && e.altKey)) return;
      const t = e.target instanceof Element ? e.target : null;
      const editable = !!t?.closest("input, textarea, [contenteditable]:not([contenteditable='false'])");
      const selected = !!getSelection()?.toString().trim();
      if (!editable && !selected) e.preventDefault();
    };
    window.addEventListener("contextmenu", guard);
    return () => window.removeEventListener("contextmenu", guard);
  }, [enabled, keepWithAlt]);
}

/** One action in a Menu. `danger` for destructive ones (red words), `keys` for a shortcut hint on the right. */
export function MenuItem({
  icon: I,
  children,
  onSelect,
  danger,
  disabled,
  keys,
  description,
}: {
  icon?: IconLike;
  children: ReactNode;
  onSelect?: () => void;
  danger?: boolean;
  disabled?: boolean;
  keys?: ReactNode;
  /** A second, quieter line under the label ("Dynamic, with real rhythm"). */
  description?: ReactNode;
}) {
  const { close } = useContext(MenuContext);
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      className="tg-menu__item"
      data-danger={danger || undefined}
      onClick={() => {
        if (disabled) return;
        close(true);
        onSelect?.();
      }}
    >
      {I ? <I /> : <span className="tg-menu__gap" />}
      {description ? (
        <span className="tg-menu__label tg-menu__label--two">
          {children}
          <span className="tg-menu__description">{description}</span>
        </span>
      ) : (
        <span className="tg-menu__label">{children}</span>
      )}
      {keys && <span className="tg-menu__keys">{keys}</span>}
    </button>
  );
}

/** A row that opens a second menu 4 px beside its menu, lined up with the row: on hover, → or Enter. ← or Esc goes back. */
export function MenuSub({
  icon: I,
  label,
  children,
  width,
}: {
  icon?: IconLike;
  label: ReactNode;
  children: ReactNode;
  width?: number;
  /** @deprecated Always on now (decided Dec 5): the second menu sits 4 px beside its menu. */
  beside?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const row = useRef<HTMLButtonElement>(null);
  const id = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const parent = useContext(MenuContext);
  const show = () => (clearTimeout(timer.current), setOpen(true));
  const hide = () => (clearTimeout(timer.current), (timer.current = setTimeout(() => setOpen(false), 160)));
  return (
    <>
      <button
        ref={row}
        type="button"
        role="menuitem"
        tabIndex={-1}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        className="tg-menu__item"
        data-open={open || undefined}
        onPointerEnter={show}
        onPointerLeave={hide}
        onClick={show}
        onKeyDown={(e) => (e.key === "ArrowRight" || e.key === "Enter") && (e.preventDefault(), e.stopPropagation(), show())}
      >
        {I ? <I /> : <span className="tg-menu__gap" />}
        <span className="tg-menu__label">{label}</span>
        <CaretRight size={14} className="tg-menu__caret" />
      </button>
      {open && (
        <MenuContext.Provider value={parent}>
          <Floating
            anchor={() => {
              const r = rectOf(row.current);
              const menu = row.current?.closest(".tg-menu")?.getBoundingClientRect();
              // Lined up with its row: the second menu's first row (not its title) sits level with the row that opened
              // it, like QualityMenu's. place() lifts a side menu 8 px, so the anchor moves by the rest.
              const sub = document.getElementById(id);
              const box = sub?.closest(".tg-menu")?.getBoundingClientRect();
              const first = sub?.querySelector(".tg-menu__item")?.getBoundingClientRect();
              const lift = box && first ? first.top - box.top - 8 : 0;
              if (r && lift) (r.top -= lift), (r.bottom -= lift);
              // One gap for every menu (decided Dec 5): 4 px from what opened it, so the second level sits 4 px beside its
              // menu. place() puts a side menu 4 px over the anchor's edge, so moving the edges 8 px out leaves 4 px.
              return r && menu ? { ...r, left: menu.left - 8, right: menu.right + 8 } : r;
            }}
            ignore={() => row.current}
            side="right"
            align="start"
            onClose={(refocus) => (setOpen(false), refocus && row.current?.focus())}
            role="menu"
            className="tg-popover tg-menu"
            style={{ width }}
            fit={width == null}
            onKeyDown={(e) => moveFocus(e, () => (setOpen(false), row.current?.focus()))}
            onPointerEnter={show}
            onPointerLeave={hide}
            autoFocus={() => requestAnimationFrame(() => rows(document.getElementById(id))[0]?.focus())}
          >
            <div id={id} role="none" style={{ display: "contents" }}>
              {children}
            </div>
          </Floating>
        </MenuContext.Provider>
      )}
    </>
  );
}

export const MenuSeparator = () => <div role="separator" className="tg-menu__separator" />;
export const MenuLabel = ({ children }: { children: ReactNode }) => (
  <div role="presentation" className="tg-menu__heading">
    {children}
  </div>
);
