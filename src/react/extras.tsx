import { useRef, useState, type CSSProperties, type InputHTMLAttributes } from "react";
import { Button, cx } from "./components.js";
import { Check, Copy } from "./icons.js";
import { toast } from "./toast.js";

/** A value you can copy (a path, a key, a link): read-only text with a Copy button. Shows "Text copied" when copied;
 *  pass `onCopied` to say it your own way (e.g. through your app's notify). */
export function CopyField({ value, label, onCopied, className }: { value: string; label?: string; onCopied?: () => void; className?: string }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setDone(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 1500);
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
