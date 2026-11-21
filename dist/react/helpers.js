import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { cx } from "./components.js";
import { OS, computer } from "./platform.js";
import { toast } from "./toast.js";
/* ---------- Shortcuts ---------- */
/** True when a key event is the combo ("mod+shift+n", "alt+space", "escape"). Letters, digits and Space match by
 *  their key's place (`e.code`), so ⌥ combos and other keyboard layouts still work. */
export function matchesShortcut(e, combo) {
    const parts = combo.toLowerCase().split("+");
    const key = parts.at(-1);
    const want = { mod: parts.includes("mod"), shift: parts.includes("shift"), alt: parts.includes("alt") };
    const mod = OS === "mac" ? e.metaKey : e.ctrlKey;
    if (mod !== want.mod || e.shiftKey !== want.shift || e.altKey !== want.alt)
        return false;
    if (/^[0-9]$/.test(key))
        return e.code === `Digit${key}`;
    if (/^[a-z]$/.test(key))
        return e.code === `Key${key.toUpperCase()}`;
    if (key === "space")
        return e.code === "Space";
    if (key === "esc")
        return e.key === "Escape";
    return e.key.toLowerCase() === key;
}
const typing = (t) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
/** Runs `handler` when a combo is pressed. Combos without ⌘/Ctrl (like "escape") are ignored while typing in a field
 *  unless `inFields` is set. Show the same combo with `Keys` / `keyLabel`. */
export function useShortcut(combo, handler, { enabled = true, inFields = false } = {}) {
    const ref = useRef(handler);
    ref.current = handler;
    const key = Array.isArray(combo) ? combo.join("|") : combo;
    useEffect(() => {
        if (!enabled)
            return;
        const combos = key.split("|");
        const on = (e) => {
            if (e.repeat || e.isComposing)
                return;
            const hit = combos.find((c) => matchesShortcut(e, c));
            if (!hit)
                return;
            if (!hit.includes("mod") && !inFields && typing(e.target))
                return;
            e.preventDefault();
            ref.current(e);
        };
        window.addEventListener("keydown", on);
        return () => window.removeEventListener("keydown", on);
    }, [key, enabled, inFields]);
}
/* ---------- Saved settings ---------- */
const bus = new EventTarget();
/** Saves a usePersistentState value from outside React (e.g. an Undo in a toast); every component using the key sees it. */
export function setPersistent(key, value) {
    const raw = JSON.stringify(value);
    localStorage.setItem(key, raw);
    bus.dispatchEvent(new CustomEvent(key, { detail: raw }));
}
/** useState that survives reloads (saved in localStorage under `key`) and stays in step across every component using the key. */
export function usePersistentState(key, initial) {
    const last = useRef(null);
    const [value, setValue] = useState(() => {
        try {
            const raw = localStorage.getItem(key);
            last.current = raw;
            return raw === null ? initial : JSON.parse(raw);
        }
        catch {
            return initial;
        }
    });
    useEffect(() => {
        const raw = JSON.stringify(value);
        if (raw === last.current)
            return;
        last.current = raw;
        localStorage.setItem(key, raw);
        bus.dispatchEvent(new CustomEvent(key, { detail: raw }));
    }, [key, value]);
    useEffect(() => {
        const on = (e) => {
            const raw = e.detail;
            if (raw === last.current)
                return;
            last.current = raw;
            setValue(JSON.parse(raw));
        };
        const other = (e) => e.key === key && e.newValue !== null && on(new CustomEvent(key, { detail: e.newValue }));
        bus.addEventListener(key, on);
        window.addEventListener("storage", other);
        return () => {
            bus.removeEventListener(key, on);
            window.removeEventListener("storage", other);
        };
    }, [key]);
    return [value, setValue];
}
/* ---------- Words ---------- */
const SHORT_DAY = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
/** "just now", "3 min ago", "2 h ago", "Yesterday", then "Nov 14". */
export function timeAgo(t, now = Date.now()) {
    const ms = typeof t === "number" ? t : t.getTime();
    const s = (now - ms) / 1000;
    if (s < 60)
        return "just now";
    if (s < 3600)
        return `${Math.floor(s / 60)} min ago`;
    if (s < 86400)
        return `${Math.floor(s / 3600)} h ago`;
    if (s < 2 * 86400)
        return "Yesterday";
    return SHORT_DAY.format(ms);
}
/* ---------- Copy ---------- */
/** Copies text and says so ("Text copied", or your words); if the clipboard says no, a problem toast tells people to
 *  copy it themselves. Pass `onDone` / `onFailed` to say it through your own message catalog instead. */
export async function copyText(text, { done = "Text copied", onDone, onFailed } = {}) {
    try {
        if (!navigator.clipboard)
            throw new Error("No clipboard");
        await navigator.clipboard.writeText(text);
    }
    catch {
        if (onFailed)
            onFailed();
        else
            toast("Couldn't copy. Select the text and copy it yourself.", { kind: "error" });
        return false;
    }
    if (onDone)
        onDone();
    else
        toast(done, { kind: "success" });
    return true;
}
/** A name or title you edit in place, exactly as wide as its text. At rest it looks like text; on hover and while typing
 *  it shows the field outline. A long one ends in "…". `look="title"` for a page title. */
export const FitInput = forwardRef(function FitInput({ value, look = "field", className, fitClassName, placeholder, ...rest }, ref) {
    const box = cx("tg-fit__box", look === "title" && "tg-fit__box--title", className);
    return (_jsxs("span", { className: cx("tg-fit", fitClassName), children: [_jsx("span", { "aria-hidden": true, dir: rest.dir, style: rest.style, className: cx(box, "tg-fit__copy"), children: value || placeholder || " " }), _jsx("input", { ref: ref, value: value, placeholder: placeholder, size: 1, ...rest, className: cx(box, "tg-fit__field") })] }));
});
/** Like FitInput, but a long name wraps onto more lines instead of scrolling. Enter is yours to handle. */
export const FitTextarea = forwardRef(function FitTextarea({ value, look = "field", className, fitClassName, placeholder, ...rest }, ref) {
    const box = cx("tg-fit__box tg-fit__box--wrap", look === "title" && "tg-fit__box--title", className);
    return (_jsxs("span", { className: cx("tg-fit", fitClassName), children: [_jsx("span", { "aria-hidden": true, dir: rest.dir, style: rest.style, className: cx(box, "tg-fit__copy"), children: value || placeholder || " " }), _jsx("textarea", { ref: ref, value: value, placeholder: placeholder, rows: 1, cols: 1, ...rest, className: cx(box, "tg-fit__field") })] }));
});
/** Where the computer word is needed in a reason: kept here so `why` and messages agree. */
const full = () => `Your ${computer} is full`;
/**
 * A plain, short reason from anything thrown, for "Couldn't save the clip. <why>." No stack traces or error codes.
 * Pass `words` to say the busy / offline cases your app's way.
 */
export function why(e, words = {}) {
    const name = e instanceof Error ? e.name : "";
    const msg = (e instanceof Error ? e.message : String(e ?? "")).trim();
    if (name === "AbortError" || name === "TimeoutError" || /\baborted\b|timed? ?out|timeout/i.test(msg))
        return words.busy ?? "It's taking too long. Try again in a moment";
    if (/failed to fetch|load failed|networkerror|network request failed|could not connect|connection refused|ECONNREFUSED/i.test(msg))
        return words.offline ?? "Couldn't connect. Try again in a moment";
    if (/no space left|ENOSPC|disk (is )?full|not enough (disk )?space/i.test(msg))
        return full();
    if (/\b404\b|^not found$/i.test(msg))
        return "That's no longer here";
    if (/\b5\d\d\b|internal server error|bad gateway|service unavailable|JSON|unexpected token|unexpected end of|traceback|\[errno|\w+error:|nonetype|has no attribute|index out of range|not subscriptable|cannot unpack/i.test(msg))
        return "Something went wrong. Try again";
    if (!msg)
        return "Something went wrong";
    const plain = msg.replace(/\.$/, "");
    return plain[0].toUpperCase() + plain.slice(1);
}
/* ---------- One open at a time ---------- */
const openBus = new EventTarget();
/** Keeps one floating thing open at a time: when this one opens, any other using useOneOpen closes. */
export function useOneOpen(open, close) {
    const me = useId();
    const closeNow = useRef(close);
    closeNow.current = close;
    useEffect(() => {
        if (!open)
            return;
        openBus.dispatchEvent(new CustomEvent("open", { detail: me }));
        const other = (e) => e.detail !== me && closeNow.current();
        openBus.addEventListener("open", other);
        return () => openBus.removeEventListener("open", other);
    }, [open, me]);
}
