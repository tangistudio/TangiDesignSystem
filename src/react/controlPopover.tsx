import { cloneElement, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { moveBetweenRows, useAnchoredMenu, withTip } from "./anchor.js";
import { PickerTrigger } from "./picker.js";

/** The one action at the bottom of a small popover or menu (New voice, Make it again, Record in Persian): after a
 *  full-width line, an optional one-line `note` over one full-width large button, secondary or `primary`, with an icon. */
export function PopoverFooter({ note, label, icon, primary = false, onClick, className }: { note?: ReactNode; label: ReactNode; icon?: ReactNode; primary?: boolean; onClick: () => void; className?: string }) {
  return (
    <div className={cx("tg-popover-footer", className)}>
      {note != null && <p className="tg-popover-footer__note" title={typeof note === "string" ? note : undefined}>{note}</p>}
      <Button variant={primary ? "primary" : "secondary"} className="tg-popover-footer__button" onClick={onClick}>
        {icon}
        {label}
      </Button>
    </div>
  );
}

export type PopoverFooterProps = { note?: ReactNode; label: ReactNode; icon?: ReactNode; primary?: boolean; onClick: () => void };

type TriggerProps = { onClick?: (e: React.MouseEvent) => void; "aria-expanded"?: boolean; "aria-haspopup"?: string };

/**
 * One setting behind a pill (Speed, Pitch): the pill opens a small popover with the setting's name on the left and its
 * value on the right, any control under it (a slider, steps), and an optional footer action. Opens 8 px under the pill
 * (over it when there's no room), kept in the window; Esc or a click outside closes it. The footer's button closes it
 * after it runs. The body is just the control: the popover already shows the name and value, so don't pass a control
 * that draws its own label.
 */
export function ControlPopover({
  trigger,
  label,
  value,
  footer,
  width = 288,
  align = "start",
  open: openProp,
  onOpenChange,
  className,
  children,
}: {
  /** The pill. It gets onClick and aria-expanded; pass a function to draw it differently while open. */
  trigger: ReactElement<TriggerProps> | ((state: { open: boolean }) => ReactElement<TriggerProps>);
  /** The setting's name ("Speed"), the popover's title. */
  label: string;
  /** Its current value on the right of the title ("1.25×"). */
  value?: ReactNode;
  footer?: PopoverFooterProps;
  width?: number;
  align?: "start" | "center" | "end";
  /** Keep it open or closed yourself. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** The control, or a function that gets `close`. */
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const host = useRef<HTMLSpanElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const anchor = () => host.current?.firstElementChild as HTMLElement | null;
  const setOpen = (o: boolean) => {
    setOpenState(o);
    onOpenChange?.(o);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) anchor()?.focus();
  };
  const style = useAnchoredMenu({
    open,
    anchor,
    menu: box,
    width,
    align,
    max: 560,
    onClose: close,
    onOpen: () => (box.current?.querySelector<HTMLElement>(".tg-control-popover__body :is(input, button, select, textarea, [tabindex]:not([tabindex='-1']))") ?? box.current)?.focus(),
  });
  const el = typeof trigger === "function" ? trigger({ open }) : trigger;
  return (
    <>
      <span ref={host} style={{ display: "contents" }}>
        {cloneElement(el, {
          "aria-expanded": open,
          "aria-haspopup": "dialog",
          onClick: (e: React.MouseEvent) => (el.props.onClick?.(e), setOpen(!open)),
        })}
      </span>
      {open &&
        createPortal(
          <div ref={box} role="dialog" aria-label={label} tabIndex={-1} className={cx("tg-popover tg-control-popover", className)} style={style}>
            <div className="tg-control-popover__head">
              <span>{label}</span>
              {value != null && <span className="tg-control-popover__value">{value}</span>}
            </div>
            <div className="tg-control-popover__body">{typeof children === "function" ? children(() => close()) : children}</div>
            {footer && <PopoverFooter {...footer} onClick={() => (footer.onClick(), close())} />}
          </div>,
          document.body,
        )}
    </>
  );
}

/**
 * A form field that opens any popover (Loved sentences, Pronunciations): the full-width `field` trigger (44 px,
 * `app-box` fill, fully round) with an accent `icon`, the `value` and a caret, opening a popover under it as wide as the
 * field (or `width`), capped to the room on its side so its body scrolls. Esc or a click outside closes it. The body is
 * yours: a list of `MenuRow`s (arrow keys move between them), a form, anything. Gets `close` if you pass a function.
 */
export function FieldPopover({
  label,
  value,
  icon,
  prefix,
  title,
  size = "lg",
  width = "trigger",
  minWidth,
  max = 460,
  tooltip,
  disabled,
  open: openProp,
  onOpenChange,
  className,
  popoverClassName,
  children,
}: {
  /** What the field is, for screen readers and the popover ("Pronunciations"). */
  label: string;
  /** What the field shows ("3 words"). */
  value: ReactNode;
  /** Leads the field, in the accent colour. */
  icon?: ReactNode;
  /** A quieter word before the value. */
  prefix?: ReactNode;
  /** A small title on top of the popover's body. */
  title?: ReactNode;
  /** `sm` for a 36 px field. */
  size?: "lg" | "sm";
  /** As wide as the field (the default) or a width in px; kept inside the window either way. */
  width?: number | "trigger";
  /** The narrowest the popover gets under a narrow field (e.g. 320). */
  minWidth?: number;
  /** The tallest it gets; less when the room on its side is shorter. */
  max?: number;
  /** A hint on the field, shown in the package Tooltip. */
  tooltip?: ReactNode;
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** On the field. */
  className?: string;
  /** On the popover. */
  popoverClassName?: string;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const trigger = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const setOpen = (o: boolean) => {
    setOpenState(o);
    onOpenChange?.(o);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const style = useAnchoredMenu({
    open,
    anchor: () => trigger.current,
    menu: box,
    width,
    minWidth,
    align: "start",
    max,
    onClose: close,
    onOpen: () =>
      (
        box.current?.querySelector<HTMLElement>('[aria-checked="true"], [aria-selected="true"]') ??
        box.current?.querySelector<HTMLElement>("input, button, select, textarea, [tabindex]:not([tabindex='-1'])") ??
        box.current
      )?.focus(),
  });
  return (
    <>
      {withTip(
        <PickerTrigger
          ref={trigger}
          variant="field"
          size={size}
          prefix={prefix}
          leading={icon != null ? <span className="tg-field-popover__icon">{icon}</span> : undefined}
          value={value}
          open={open}
          disabled={disabled}
          className={className}
          aria-label={typeof value === "string" ? `${label}: ${value}` : label}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          onKeyDown={(e) => e.key === "ArrowDown" && (e.preventDefault(), setOpen(true))}
        />,
        tooltip,
        true,
      )}
      {open &&
        createPortal(
          <div
            ref={box}
            role="dialog"
            aria-label={label}
            tabIndex={-1}
            className={cx("tg-popover tg-field-popover", popoverClassName)}
            style={style}
            onKeyDown={(e) => moveBetweenRows(e, box.current)}
          >
            {title != null && <div className="tg-menu__title">{title}</div>}
            {typeof children === "function" ? children(() => close()) : children}
          </div>,
          document.body,
        )}
    </>
  );
}
