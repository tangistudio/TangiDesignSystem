import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "./components.js";
const EXIT_MS = 150;
/**
 * Asks before anything that can't be undone (delete a voice, a project, all of history). The window behind dims warm
 * and blurs; Esc or a click on the backdrop cancels. Keep it is focused first; the red action does it.
 * Content: an optional picture, a short question, then two short lines max: what goes, then what stays.
 * Portalled to <body>, so it always covers the whole window.
 */
export function ConfirmDialog({ open, title, children, art, extra, confirm = "Delete", cancel = "Keep it", onConfirm, onClose, }) {
    const [shown, setShown] = useState(open);
    const [closing, setClosing] = useState(false);
    const keep = useRef(null);
    const titleId = useId();
    const bodyId = useId();
    useEffect(() => {
        if (open) {
            setShown(true);
            setClosing(false);
            return;
        }
        if (!shown)
            return;
        setClosing(true);
        const t = setTimeout(() => (setShown(false), setClosing(false)), EXIT_MS);
        return () => clearTimeout(t);
    }, [open]);
    useEffect(() => {
        if (!open)
            return;
        const before = document.activeElement;
        keep.current?.focus();
        const onKey = (e) => e.key === "Escape" && (e.preventDefault(), onClose());
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            before?.focus?.();
        };
    }, [open, onClose]);
    if (!shown || typeof document === "undefined")
        return null;
    return createPortal(_jsxs("div", { className: "tg-confirm", "data-closing": closing || undefined, children: [_jsx("div", { className: "tg-confirm__scrim", onClick: onClose }), _jsxs("div", { role: "alertdialog", "aria-modal": "true", "aria-labelledby": titleId, "aria-describedby": children ? bodyId : undefined, className: "tg-confirm__card", "data-wide": extra ? "" : undefined, children: [art && _jsx("div", { className: "tg-confirm__art", children: art }), _jsx("h2", { id: titleId, className: "tg-confirm__title", children: title }), children && (_jsx("p", { id: bodyId, className: "tg-confirm__body", children: children })), extra && _jsx("div", { className: "tg-confirm__extra", children: extra }), _jsxs("div", { className: "tg-confirm__actions", children: [_jsx(Button, { ref: keep, variant: "secondary", onClick: onClose, children: cancel }), _jsx(Button, { variant: "danger", onClick: () => (onConfirm(), onClose()), children: confirm })] })] })] }), document.body);
}
