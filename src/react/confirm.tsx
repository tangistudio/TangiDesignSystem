import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "./components.js";

const EXIT_MS = 150;

/**
 * Asks before anything that can't be undone (delete a voice, a project, all of history). The window behind dims warm
 * and blurs; Esc or a click on the backdrop cancels. Keep it is focused first; the red action does it.
 * Content: an optional picture, a short question, then two short lines max: what goes, then what stays.
 * Portalled to <body>, so it always covers the whole window.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  art,
  extra,
  confirm = "Delete",
  cancel = "Keep it",
  onConfirm,
  onClose,
}: {
  open: boolean;
  /** The question, e.g. "Delete Pear?" or "Clear all of history?". */
  title: ReactNode;
  /** Two short lines max, each its own element: what goes, then what stays. */
  children?: ReactNode;
  /** Optional picture on top, e.g. the voice's avatar at 72 px. */
  art?: ReactNode;
  /** Something to choose before confirming (e.g. an <OptionCheck>), left-aligned under the message. Widens the card. */
  extra?: ReactNode;
  confirm?: ReactNode;
  cancel?: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [shown, setShown] = useState(open);
  const [closing, setClosing] = useState(false);
  const keep = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    if (open) {
      setShown(true);
      setClosing(false);
      return;
    }
    if (!shown) return;
    setClosing(true);
    const t = setTimeout(() => (setShown(false), setClosing(false)), EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    keep.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (e.preventDefault(), onClose());
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus?.();
    };
  }, [open, onClose]);

  if (!shown || typeof document === "undefined") return null;
  return createPortal(
    <div className="tg-confirm" data-closing={closing || undefined}>
      <div className="tg-confirm__scrim" onClick={onClose} />
      <div role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={children ? bodyId : undefined} className="tg-confirm__card" data-wide={extra ? "" : undefined}>
        {art && <div className="tg-confirm__art">{art}</div>}
        <h2 id={titleId} className="tg-confirm__title">
          {title}
        </h2>
        {children && (
          <p id={bodyId} className="tg-confirm__body">
            {children}
          </p>
        )}
        {extra && <div className="tg-confirm__extra">{extra}</div>}
        <div className="tg-confirm__actions">
          <Button ref={keep} variant="secondary" onClick={onClose}>
            {cancel}
          </Button>
          <Button variant="danger" onClick={() => (onConfirm(), onClose())}>
            {confirm}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
