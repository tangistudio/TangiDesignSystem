import { forwardRef, useId, useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cx, type IconLike } from "./components.js";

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

// ---------- Tabs ----------

export type Tab<T extends string> = { value: T; label: ReactNode; icon?: IconLike; count?: number };

const rovingKeys = <T,>(e: ReactKeyboardEvent, items: T[], current: T, pick: (v: T) => void, vertical = false) => {
  const i = items.indexOf(current);
  const next = vertical ? "ArrowDown" : "ArrowRight";
  const prev = vertical ? "ArrowUp" : "ArrowLeft";
  const to = e.key === next ? i + 1 : e.key === prev ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : null;
  if (to === null) return;
  e.preventDefault();
  const v = items[(to + items.length) % items.length];
  pick(v);
  requestAnimationFrame(() => (e.currentTarget.querySelector('[aria-selected="true"], [aria-checked="true"]') as HTMLElement | null)?.focus());
};

/**
 * Tabs with panels: switch between views of one place (Log | Network). `line` is an underline (dense panels);
 * `pill` sits on the control fill. For switching how the same content is shown, use Segmented.
 */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  variant = "line",
  actions,
  children,
  className,
}: {
  tabs: Tab<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  /** `pill` is deprecated: use `Segmented` (it takes a `count` too). */
  variant?: "line" | "pill";
  /** Things on the right of the tab row (a filter, a Clear button). */
  actions?: ReactNode;
  /** The panel for the current tab. */
  children?: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cx("tg-tabs", className)} data-variant={variant}>
      <div className="tg-tabs__bar">
        <div role="tablist" aria-label={label} className="tg-tabs__list" onKeyDown={(e) => rovingKeys(e, tabs.map((t) => t.value), value, onChange)}>
          {tabs.map(({ value: v, label: l, icon: I, count }) => (
            <button
              key={v}
              type="button"
              role="tab"
              id={`${id}-${v}`}
              aria-selected={v === value}
              aria-controls={`${id}-panel`}
              tabIndex={v === value ? 0 : -1}
              className="tg-tabs__tab"
              onClick={() => onChange(v)}
            >
              {I && <I />}
              {l}
              {count !== undefined && <span className="tg-tabs__count">{count}</span>}
            </button>
          ))}
        </div>
        {actions && <div className="tg-tabs__actions">{actions}</div>}
      </div>
      {children !== undefined && (
        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${value}`} className="tg-tabs__panel">
          {children}
        </div>
      )}
    </div>
  );
}

// ---------- Radio group ----------

export type RadioOption<T extends string> = { value: T; label: ReactNode; hint?: ReactNode; disabled?: boolean };

/** One of a few, all visible at once (2 to 5 choices, often with a hint each). For longer lists use Picker. */
export function RadioGroup<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: RadioOption<T>[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const enabled = options.filter((o) => !o.disabled).map((o) => o.value);
  return (
    <div role="radiogroup" aria-label={label} className={cx("tg-radios", className)} onKeyDown={(e) => rovingKeys(e, enabled, value, onChange, true)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          disabled={o.disabled}
          tabIndex={o.value === value ? 0 : -1}
          className="tg-radio"
          onClick={() => onChange(o.value)}
        >
          <span className="tg-radio__dot" aria-hidden="true" />
          <span className="tg-radio__text">
            <span className="tg-radio__label">{o.label}</span>
            {o.hint && <span className="tg-radio__hint">{o.hint}</span>}
          </span>
        </button>
      ))}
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

/** A small turning ring for "working on it" inside buttons and rows. Pair it with words ("Saving…"). */
export function Spinner({ size = 18, label, className }: { size?: number; label?: string; className?: string }) {
  return <span role={label ? "status" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cx("tg-spinner", className)} style={{ width: size, height: size }} />;
}

/** @deprecated Not used by any Tangi app (Dec 5): off the showcase until one needs it.
 *  A placeholder shape while something loads: a soft block that gently breathes. Match the real layout's sizes. */
export function Skeleton({ width = "100%", height = 14, round, className, style }: { width?: number | string; height?: number | string; round?: boolean; className?: string; style?: CSSProperties }) {
  return <span aria-hidden="true" className={cx("tg-skeleton", className)} style={{ width, height, borderRadius: round ? "50%" : undefined, ...style }} />;
}
