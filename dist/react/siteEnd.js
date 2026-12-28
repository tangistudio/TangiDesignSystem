import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// The end of a Tangi website: three big links over a big low picture (the footer tangerine) rising from the page's
// bottom edge. Used by Tangi Studio and Tangi Voice's landing pages so both end the same way.
import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { cx } from "./components.js";
import { icon } from "./icons.js";
const ArrowUpRight = icon(ArrowUpRight01Icon, "ArrowUpRight");
export function SiteEnd({ links, art, label = "More from us", place = "edge", line = "sides", id, stageClassName, className, children }) {
    const stage = useRef(null);
    useLayoutEffect(() => {
        const el = stage.current;
        if (!el || place !== "even")
            return;
        const measure = () => {
            const link = el.querySelector(".tg-site-end__link");
            const words = [...el.querySelectorAll(".tg-site-end__words")];
            if (!link || !words.length)
                return;
            const widest = Math.max(...words.map((w) => w.getBoundingClientRect().width));
            el.style.setProperty("--tg-site-end-pad", `${Math.max(0, (link.getBoundingClientRect().width - widest) / 2)}px`);
        };
        measure();
        const watch = new ResizeObserver(measure);
        watch.observe(el);
        document.fonts?.ready.then(measure);
        return () => {
            watch.disconnect();
            el.style.removeProperty("--tg-site-end-pad");
        };
    }, [place, links]);
    return (_jsxs("footer", { id: id, className: cx("tg-site-end", className), "data-place": place, "data-line": line, children: [_jsxs("div", { ref: stage, className: cx("tg-site-end__stage", stageClassName), children: [_jsx("nav", { className: "tg-site-end__links", "aria-label": label, children: links.map((link) => {
                            const words = (_jsxs("span", { className: "tg-site-end__words", children: [_jsxs("b", { children: [link.name, _jsx(ArrowUpRight, {})] }), _jsx("span", { children: link.line })] }));
                            return link.href && !link.disabled ? (_jsx("a", { id: link.id, className: "tg-site-end__link", href: link.href, target: "_blank", rel: "noreferrer", children: words }, link.id)) : (_jsx("button", { id: link.id, type: "button", className: "tg-site-end__link", onClick: link.disabled ? undefined : link.onClick, "aria-disabled": link.disabled || (!link.onClick && !link.href) || undefined, title: link.disabled ? "Coming soon" : undefined, children: words }, link.id));
                        }) }), _jsx("img", { className: "tg-site-end__art", src: art, alt: "", "aria-hidden": "true", loading: "lazy" })] }), children] }));
}
