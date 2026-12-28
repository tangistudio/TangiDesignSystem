import { forwardRef, useLayoutEffect, useRef, type ReactNode, type TextareaHTMLAttributes } from "react";
import { BusyRing, cx } from "./components.js";

// ---------- Settings ----------

/** A titled group of settings rows, on one soft card. */
export function SettingsGroup({ title, description, children, className }: { title?: ReactNode; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("tg-settings", className)}>
      {(title || description) && (
        <header className="tg-settings__header">
          {title && <h2 className="tg-settings__title">{title}</h2>}
          {description && <p className="tg-settings__description">{description}</p>}
        </header>
      )}
      <div className="tg-settings__card">{children}</div>
    </section>
  );
}

/** One setting: a label and a short hint on the left, its control on the right. One sentence of hint, never two.
 *  `stacked` puts a wide control (theme or layout tiles) under the label instead. */
export function SettingsRow({ label, hint, children, htmlFor, stacked = false, className }: { label: ReactNode; hint?: ReactNode; children?: ReactNode; htmlFor?: string; stacked?: boolean; className?: string }) {
  return (
    <div className={cx("tg-settings__row", stacked && "tg-settings__row--stacked", className)}>
      <div className="tg-settings__text">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="tg-settings__label">
            {label}
          </label>
        ) : (
          <div className="tg-settings__label">{label}</div>
        )}
        {hint && <div className="tg-settings__hint">{hint}</div>}
      </div>
      {children && <div className="tg-settings__control">{children}</div>}
    </div>
  );
}

// ---------- Growing text box ----------

/** A text box that grows with its words, from `minRows` up to `maxRows`, then scrolls. */
export const GrowTextarea = forwardRef<HTMLTextAreaElement, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "rows"> & { minRows?: number; maxRows?: number }>(function GrowTextarea(
  { minRows = 2, maxRows = 12, className, style, value, ...rest },
  ref,
) {
  const own = useRef<HTMLTextAreaElement | null>(null);
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    el.style.height = "auto";
    const want = Math.min(Math.max(el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth), line * minRows + pad), line * maxRows + pad);
    el.style.height = `${want}px`;
    el.style.overflowY = el.scrollHeight + pad > line * maxRows + pad ? "auto" : "hidden";
  }, [value, minRows, maxRows]);
  return (
    <textarea
      ref={(el) => {
        own.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      rows={minRows}
      value={value}
      className={cx("tg-input tg-grow", className)}
      style={style}
      {...rest}
    />
  );
});

// ---------- Loading ----------

/** @deprecated Use BusyRing with nearby status words. Kept for compatibility; it fills and never spins. */
export function Spinner({ size = 18, label, className }: { size?: number; label?: string; className?: string }) {
  return <span role={label ? "status" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={className} style={{ display: "inline-flex" }}><BusyRing size={size} /></span>;
}
