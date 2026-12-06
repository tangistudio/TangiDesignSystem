import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { UploadSimple } from "./icons.js";
/** Dropping a file anywhere in the window (decided Dec 5, from Tangi Voice). While a file that `fits` (by its MIME type)
 *  is dragged over the window, it returns true: show `DropOverlay`. Dropping it calls `onFile`. A file that doesn't fit
 *  gets the "not allowed" cursor and no cover. Turn it off with `enabled={false}`, e.g. while a dialog is open. */
export function useFileDrop({ fits, onFile, enabled = true }) {
    const [dragging, setDragging] = useState(false);
    const latest = useRef({ fits, onFile });
    latest.current = { fits, onFile };
    useEffect(() => {
        if (!enabled)
            return setDragging(false);
        const files = (dt) => !!dt && [...dt.types].includes("Files");
        // While dragging, the browser only shows each file's kind (MIME type). A Mac web view often shows nothing for a file
        // from Finder, so with no details it counts as fitting and the drop checks the file itself.
        const ok = (dt) => {
            const shown = [...dt.items].filter((i) => i.kind === "file");
            return shown.length === 0 || shown.every((i) => !i.type) || shown.some((i) => latest.current.fits(i.type));
        };
        let depth = 0;
        const enter = (e) => {
            if (files(e.dataTransfer))
                (depth++, setDragging(ok(e.dataTransfer)));
        };
        const over = (e) => {
            if (!files(e.dataTransfer))
                return;
            e.preventDefault();
            e.dataTransfer.dropEffect = ok(e.dataTransfer) ? "copy" : "none";
        };
        const leave = (e) => {
            if (files(e.dataTransfer) && --depth <= 0)
                (depth = 0), setDragging(false);
        };
        const drop = (e) => {
            if (!files(e.dataTransfer))
                return;
            e.preventDefault();
            depth = 0;
            setDragging(false);
            const f = [...e.dataTransfer.files].find((x) => latest.current.fits(x.type || ""));
            if (f)
                latest.current.onFile(f);
        };
        addEventListener("dragenter", enter);
        addEventListener("dragover", over);
        addEventListener("dragleave", leave);
        addEventListener("drop", drop);
        return () => {
            removeEventListener("dragenter", enter);
            removeEventListener("dragover", over);
            removeEventListener("dragleave", leave);
            removeEventListener("drop", drop);
        };
    }, [enabled]);
    return dragging;
}
/** The whole window as a drop zone while a file is dragged over it: a soft blurred cover, a dashed theme-colour frame
 *  16 px inside the window, an upload icon, "Drop it here" and what it takes (`what`). On top of everything, and not a
 *  drop target itself (the window handles the drop). Fades in and out; still with reduced motion. */
export function DropOverlay({ show, what, title = "Drop it here" }) {
    const [shown, setShown] = useState(show);
    useEffect(() => {
        if (show)
            return setShown(true);
        // Stays until its fade out (motion-exit) has run.
        const exit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tangi-motion-exit")) || 200;
        const t = setTimeout(() => setShown(false), exit);
        return () => clearTimeout(t);
    }, [show]);
    if (!shown || typeof document === "undefined")
        return null;
    return createPortal(_jsxs("div", { className: "tg-drop", "data-leaving": show ? undefined : "", role: "status", "aria-live": "polite", children: [_jsx("div", { className: "tg-drop__frame", "aria-hidden": true }), _jsx(UploadSimple, { size: 40, className: "tg-drop__icon" }), _jsx("p", { className: "tg-drop__title", children: title }), what && _jsx("p", { className: "tg-drop__what", children: what })] }), document.body);
}
