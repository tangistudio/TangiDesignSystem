import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Button, cx } from "./components.js";
import { Check, Copy, Warning } from "./icons.js";
import { toast } from "./toast.js";
/** A soft pill that hugs its words, with a warning icon: a standing heads-up in place (amber) or a problem (red).
 *  @deprecated Dec 5: no app uses it; say it with a toast (`toast(…, { kind: "heads-up" | "error" })`). */
export function Notice({ tone = "amber", className, children }) {
    return (_jsxs("p", { role: tone === "red" ? "alert" : "status", className: cx("tg-notice", className), "data-tone": tone, children: [_jsx(Warning, {}), _jsx("span", { children: children })] }));
}
/** A value you can copy (a path, a key, a link): read-only text with a Copy button. Shows "Text copied" when copied;
 *  pass `onCopied` to say it your own way (e.g. through your app's notify). */
export function CopyField({ value, label, onCopied, className }) {
    const [done, setDone] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
        }
        catch {
            return;
        }
        setDone(true);
        setTimeout(() => setDone(false), 1500);
        if (onCopied)
            onCopied();
        else
            toast("Text copied", { kind: "success" });
    };
    return (_jsxs("div", { className: cx("tg-copy-field", className), children: [_jsx("span", { className: "tg-copy-field__value", title: value, children: value }), _jsx(Button, { size: "icon-sm", variant: "ghost", onClick: copy, "aria-label": label ? `Copy ${label}` : "Copy", title: "Copy", children: done ? _jsx(Check, {}) : _jsx(Copy, {}) })] }));
}
/** A round dot slider: a thin track with a knob in the theme colour; the part before the knob is filled. */
export function Slider({ value, min = 0, max = 100, className, style, ...rest }) {
    const pct = ((value - min) / (max - min || 1)) * 100;
    return (_jsx("input", { type: "range", value: value, min: min, max: max, className: cx("tg-slider", className), style: { "--tg-slider-fill": `${pct}%`, ...style }, ...rest }));
}
/** Bobbing "…" dots after a waiting word ("Making your voice"). */
export function WaveDots({ className }) {
    return (_jsxs("span", { className: cx("tg-wave-dots", className), "aria-hidden": "true", children: [_jsx("span", {}), _jsx("span", {}), _jsx("span", {})] }));
}
