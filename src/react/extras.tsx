import { useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import { Button, cx } from "./components.js";
import { Check, Copy, Warning } from "./icons.js";
import { toast } from "./toast.js";

/** A soft pill that hugs its words, with a warning icon: a standing heads-up in place (amber) or a problem (red).
 *  @deprecated Dec 5: no app uses it; say it with a toast (`toast(…, { kind: "heads-up" | "error" })`). */
export function Notice({ tone = "amber", className, children }: { tone?: "amber" | "red"; className?: string; children: ReactNode }) {
  return (
    <p role={tone === "red" ? "alert" : "status"} className={cx("tg-notice", className)} data-tone={tone}>
      <Warning />
      <span>{children}</span>
    </p>
  );
}

/** A value you can copy (a path, a key, a link): read-only text with a Copy button. Shows "Text copied" when copied;
 *  pass `onCopied` to say it your own way (e.g. through your app's notify). */
export function CopyField({ value, label, onCopied, className }: { value: string; label?: string; onCopied?: () => void; className?: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setDone(true);
    setTimeout(() => setDone(false), 1500);
    if (onCopied) onCopied();
    else toast("Text copied", { kind: "success" });
  };
  return (
    <div className={cx("tg-copy-field", className)}>
      <span className="tg-copy-field__value" title={value}>
        {value}
      </span>
      <Button size="icon-sm" variant="ghost" onClick={copy} aria-label={label ? `Copy ${label}` : "Copy"} title="Copy">
        {done ? <Check /> : <Copy />}
      </Button>
    </div>
  );
}

/** A round dot slider: a thin track with a knob in the theme colour; the part before the knob is filled. */
export function Slider({
  value,
  min = 0,
  max = 100,
  className,
  style,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> & { value: number; min?: number; max?: number }) {
  const pct = ((value - min) / (max - min || 1)) * 100;
  return (
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      className={cx("tg-slider", className)}
      style={{ "--tg-slider-fill": `${pct}%`, ...style } as CSSProperties}
      {...rest}
    />
  );
}

/** Bobbing "…" dots after a waiting word ("Making your voice"). */
export function WaveDots({ className }: { className?: string }) {
  return (
    <span className={cx("tg-wave-dots", className)} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}
