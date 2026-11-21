import { cloneElement, useRef, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button, cx } from "./components.js";
import { useAnchoredMenu } from "./anchor.js";

/** The one action at the bottom of a small popover or menu (New voice, Make it again, Record in Persian): after a
 *  full-width line, an optional one-line `note` over one full-width large button, secondary or `primary`, with an icon. */
export function PopoverFooter({ note, label, icon, primary = false, onClick, className }: { note?: ReactNode; label: ReactNode; icon?: ReactNode; primary?: boolean; onClick: () => void; className?: string }) {
  return (
    <div className={cx("tg-popover-footer", className)}>
      {note != null && <p className="tg-popover-footer__note">{note}</p>}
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
 * after it runs.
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
  align?: "start" | "end";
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
