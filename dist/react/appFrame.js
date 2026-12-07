import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// The app frame from Tangi Voice: the nav in one of four layouts (Settings → Look) and the page beside it.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, } from "react";
import { cx, Keys } from "./components.js";
import { House } from "./icons.js";
import { motionMs, near, reducedMotion } from "./slide.js";
import { Rail, RailButton, SlideMark, SlidePill } from "./pieces.js";
import { pushEscape } from "./escape.js";
import { FRIENDS } from "./friends.js";
import { useToastsAbove } from "./toast.js";
/** Every Tangi app's logo is Tangi, the mascot's still drawing (decided Dec 5), unless an app passes its own. */
const TANGI_LOGO = FRIENDS.find((f) => f.id === "tangi").url;
const IDLE_MS = 2500;
/** How close (px) the pointer has to come to the tucked dock to bring it back. */
const NEAR = 90;
/** True while the dock should be tucked: after the pointer has been still for a moment (and isn't on the dock), when the
 *  pointer leaves the window, or when the page is scrolled down. It comes back when the pointer comes near it, when the
 *  page is scrolled up, or when something in it gets keyboard focus, and stays while it's being used. */
function useDockTucked(nav, page, current, enabled, mode) {
    const [small, setSmall] = useState(() => typeof window !== "undefined" && (innerWidth < 900 || innerHeight < 800));
    const [tucked, setTucked] = useState(false);
    const on = enabled && (mode === "always" || (mode === "small" && small));
    const timer = useRef(undefined);
    useEffect(() => {
        const r = () => setSmall(innerWidth < 900 || innerHeight < 800);
        addEventListener("resize", r);
        return () => removeEventListener("resize", r);
    }, []);
    useEffect(() => {
        if (!on)
            return setTucked(false);
        const inUse = () => !!nav.current && (nav.current.matches(":hover") || nav.current.contains(document.activeElement));
        const later = () => {
            clearTimeout(timer.current);
            timer.current = window.setTimeout(() => !inUse() && setTucked(true), IDLE_MS);
        };
        const move = (e) => {
            const r = nav.current?.getBoundingClientRect();
            if (r && e.clientY > r.top - NEAR && e.clientX > r.left - NEAR && e.clientX < r.right + NEAR && e.clientY < r.bottom + NEAR)
                setTucked(false);
            later();
        };
        const leave = (e) => !e.relatedTarget && !inUse() && setTucked(true);
        const last = new WeakMap();
        const scroll = (e) => {
            const el = e.target;
            if (!(el instanceof HTMLElement))
                return;
            const y = el.scrollTop;
            const before = last.get(el) ?? y;
            last.set(el, y);
            if (y - before > 4 && !inUse())
                setTucked(true);
            else if (before - y > 4)
                (setTucked(false), later());
        };
        const focus = (e) => nav.current?.contains(e.target) && setTucked(false);
        const scroller = page.current;
        addEventListener("pointermove", move);
        document.documentElement.addEventListener("pointerleave", leave);
        scroller?.addEventListener("scroll", scroll, true);
        addEventListener("focusin", focus);
        later();
        return () => {
            clearTimeout(timer.current);
            removeEventListener("pointermove", move);
            document.documentElement.removeEventListener("pointerleave", leave);
            scroller?.removeEventListener("scroll", scroll, true);
            removeEventListener("focusin", focus);
        };
    }, [on, nav, page]);
    // A new page: show where you are for a moment, then tuck again if nothing happens.
    useEffect(() => {
        if (!on)
            return;
        setTucked(false);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => !(nav.current?.matches(":hover") ?? false) && setTucked(true), IDLE_MS);
    }, [current, on, nav]);
    return { tucked: on && tucked, reveal: () => setTucked(false) };
}
/** Moves the dock's pieces (`[data-flip]`) from where they were to where they are now, whenever `dep` changes, so the
 *  dock grows, shrinks and re-centres in one motion as the chosen place's name comes and goes, and morphs into the
 *  tucked tab and back. `data-flip-scale` pieces (the surface) stretch too, keeping their corners round. */
function useFlip(root, dep, motion) {
    const last = useRef(new Map());
    useLayoutEffect(() => {
        const box = root.current;
        if (!box)
            return;
        const els = [...box.querySelectorAll("[data-flip]")];
        els.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
        const still = reducedMotion();
        const next = new Map();
        for (const el of els) {
            const to = el.getBoundingClientRect();
            next.set(el.dataset.flip, to);
            const from = last.current.get(el.dataset.flip);
            if (still || !from || !to.width || !to.height || near(from, to))
                continue;
            const frames = [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }];
            if (el.hasAttribute("data-flip-scale")) {
                const sx = from.width / to.width;
                const sy = from.height / to.height;
                frames[0].transform = `translate(${from.left - to.left + (from.width - to.width) / 2}px, ${from.top - to.top + (from.height - to.height) / 2}px) scale(${sx}, ${sy})`;
                const css = getComputedStyle(el);
                // Round ends stay round while it stretches (only when all four corners match; the tucked tab's don't).
                if (css.borderTopLeftRadius === css.borderBottomRightRadius) {
                    const r = Math.min(parseFloat(css.borderTopLeftRadius) || 0, to.width / 2, to.height / 2);
                    frames[0].borderRadius = `${r / sx}px / ${r / sy}px`;
                    frames[1].borderRadius = `${r}px / ${r}px`;
                }
            }
            el.animate(frames, { duration: motionMs(el, motion === "tuck" ? "enter" : motion, motion === "tuck" ? 500 : 300), easing: getComputedStyle(el).getPropertyValue("--tangi-motion-ease-slide").trim() || "ease-out" });
        }
        last.current = next;
    }, [dep]); // eslint-disable-line react-hooks/exhaustive-deps
}
/** Up, Down, Home and End move between a menu's rows. */
function moveFocus(e) {
    const rows = [...e.currentTarget.querySelectorAll('[role="menuitem"]')];
    const i = rows.indexOf(document.activeElement);
    const next = e.key === "ArrowDown" ? (i + 1) % rows.length : e.key === "ArrowUp" ? (i - 1 + rows.length) % rows.length : e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : -1;
    if (next < 0)
        return;
    e.preventDefault();
    rows[next]?.focus();
}
/** Floatie: only the tangerine in the top-left corner; it floats a small menu of places out under it. Esc, a click
 *  outside, or picking a place closes it. */
function Floatie({ all, current, onGo, logo, settingsId }) {
    const [open, setOpen] = useState(false);
    const box = useRef(null);
    const button = useRef(null);
    const byKeys = useRef(false);
    useEffect(() => {
        if (!open)
            return;
        const away = (e) => !box.current?.contains(e.target) && setOpen(false);
        addEventListener("pointerdown", away);
        const unEsc = pushEscape(() => {
            setOpen(false);
            if (box.current?.contains(document.activeElement))
                button.current?.focus();
        });
        return () => {
            removeEventListener("pointerdown", away);
            unEsc();
        };
    }, [open]);
    // Opened from the keyboard: focus starts on the current place.
    useEffect(() => {
        if (open && byKeys.current)
            box.current?.querySelector('[role="menuitem"][aria-current="page"], [role="menuitem"]')?.focus();
    }, [open]);
    return (_jsxs("div", { ref: box, className: "tg-app-frame__floatie", children: [_jsx("button", { ref: button, type: "button", className: "tg-app-frame__floatie-button", onClick: (e) => {
                    byKeys.current = e.detail === 0;
                    setOpen((o) => !o);
                }, "aria-label": "Menu", "aria-expanded": open, "aria-haspopup": "menu", title: "Menu", children: _jsx("span", { className: "tg-app-frame__floatie-logo", children: logo ?? _jsx(House, { size: 24 }) }) }), _jsx("nav", { role: "menu", "aria-label": "Places", className: "tg-app-frame__floatie-menu", "data-open": open || undefined, "data-slide-root": "", onKeyDown: moveFocus, children: all.map(({ id, label, icon: I, activeIcon, keys, badge }, i) => {
                    const on = id === current;
                    const Shown = on && activeIcon ? activeIcon : I;
                    return (_jsxs("button", { type: "button", role: "menuitem", tabIndex: open ? undefined : -1, className: "tg-app-frame__floatie-item", "data-apart": id === settingsId || undefined, "aria-current": on ? "page" : undefined, style: { "--tg-i": i }, onClick: () => {
                            onGo(id);
                            setOpen(false);
                        }, children: [on && _jsx(SlidePill, { id: "floatie-pill", dep: current, radius: 12 }), _jsx("span", { className: "tg-app-frame__icon", children: _jsx(Shown, { size: 20 }) }), _jsx("span", { className: "tg-app-frame__floatie-label", children: label }), badge != null && badge !== "" && _jsx("span", { className: "tg-app-frame__badge", children: badge }), keys && _jsx(Keys, { combo: keys, className: "tg-app-frame__floatie-keys" })] }, id));
                }) })] }));
}
/** Tangi Voice's app frame: the nav in one of four `layout`s (side: the icon rail; top: tabs across the top; dock: a
 *  floating dock at the bottom that tucks to a small tab while you read; floatie: just the tangerine, which opens a
 *  menu of places) and the page (`children`) as a rounded panel in the page colour. The chosen place's pill slides
 *  from the old place to the new one; `look` sets how it's marked. `settings` is the Settings place, set apart
 *  (the gear at the end). `logo` goes first and leads to the first place; in Floatie it's the menu button. `name` is
 *  the app's name beside the logo in Top, on wide windows. The page is a CSS container (titles step down under
 *  34 rem), `pageWidth` centred (up to 1024 px) or full; its padding is 64 px, shrinking on narrow pages. */
export function AppFrame({ layout, places, current, onGo, settings, look = "peach", logo = _jsx("img", { src: TANGI_LOGO, alt: "", "data-app-logo": "" }), name, pageWidth = "centred", dockTuck = "small", label = "Main", className, style, children, }) {
    const page = useRef(null);
    const dock = useRef(null);
    const { tucked, reveal } = useDockTucked(dock, page, current, layout === "dock", dockTuck);
    // Toasts sit above the dock, never on it (decided Dec 7). Off in the other layouts: there is no dock to measure.
    useToastsAbove(dock);
    const [wasTucked, setWasTucked] = useState(false);
    useEffect(() => void (tucked && setWasTucked(true)), [tucked]);
    useFlip(dock, `${current}|${tucked}|${layout}`, tucked ? "tuck" : "slide");
    const all = settings ? [...places, settings] : places;
    const home = places[0];
    const mark = look === "line" || look === "dot";
    // Every page starts at its top (the pages share one scrolling area, so a shorter page would keep the old position).
    useLayoutEffect(() => {
        if (page.current)
            page.current.scrollTop = 0;
    }, [current]);
    const logoButton = logo && home && (_jsxs("button", { type: "button", className: "tg-app-frame__logo", onClick: () => onGo(home.id), "aria-label": home.label, children: [logo, layout === "top" && name && _jsx("span", { className: "tg-app-frame__name", children: name })] }));
    const SettingsIcon = settings && (current === settings.id && settings.activeIcon ? settings.activeIcon : settings.icon);
    const gear = settings && SettingsIcon && (_jsx(RailButton, { label: settings.label, current: current === settings.id, "data-keys": settings.keys, onClick: () => onGo(settings.id), className: "tg-app-frame__settings", children: _jsx(SettingsIcon, { size: layout === "side" ? 24 : 20 }) }));
    const bare = layout === "dock" || layout === "floatie";
    const pageEl = (_jsx("main", { ref: page, "data-page": "", className: cx("tg-page-panel", "tg-app-frame__page"), "data-bare": bare || undefined, children: _jsx("div", { className: "tg-app-frame__column", "data-width": pageWidth, children: layout === "floatie" ? _jsx("div", { className: "tg-app-frame__clear", children: children }) : children }) }));
    return (_jsxs("div", { className: cx("tg-app-frame", className), "data-layout": layout, "data-look": look, "data-tucked": tucked || undefined, style: style, children: [layout === "side" && _jsx(Rail, { items: places, value: current, onChange: onGo, look: look, label: label, logo: logoButton, footer: gear }), layout === "top" && (_jsxs("header", { className: "tg-app-frame__header", children: [_jsx("div", { className: "tg-app-frame__start", children: logoButton }), _jsx("nav", { "aria-label": label, className: "tg-app-frame__tabs", "data-slide-root": "", children: places.map(({ id, label: placeName, icon: I, activeIcon, keys }) => {
                            const on = id === current;
                            const Shown = on && activeIcon ? activeIcon : I;
                            return (_jsxs("button", { type: "button", className: "tg-app-frame__tab", "aria-label": placeName, "aria-current": on ? "page" : undefined, "data-keys": keys, onClick: () => onGo(id), children: [on && _jsx(SlidePill, { id: "top-pill", dep: current, radius: 20 }), _jsx("span", { className: "tg-app-frame__icon", children: _jsx(Shown, { size: 20 }) }), _jsx("span", { className: "tg-app-frame__label", children: placeName }), on && mark && _jsx(SlideMark, { className: "tg-app-frame__mark", dep: current })] }, id));
                        }) }), _jsx("div", { className: "tg-app-frame__end", children: gear })] })), pageEl, layout === "dock" && (_jsx("div", { className: "tg-app-frame__dock-row", children: _jsxs("nav", { ref: dock, "aria-label": label, className: "tg-app-frame__dock", "data-slide-root": "", children: [_jsx("span", { "aria-hidden": true, className: "tg-app-frame__dock-surface", "data-flip": "surface", "data-flip-scale": "" }), tucked ? (_jsx("span", { className: "tg-app-frame__mini", children: all.map(({ id, label: placeName, icon: I, activeIcon }) => {
                                const on = id === current;
                                const Shown = on && activeIcon ? activeIcon : I;
                                return (_jsxs(Fragment, { children: [settings && id === settings.id && _jsx("span", { className: "tg-app-frame__divider" }), _jsx("button", { type: "button", className: "tg-app-frame__mini-item", "aria-label": placeName, title: placeName, "aria-current": on ? "page" : undefined, onClick: () => (on ? reveal() : onGo(id)), children: _jsx(Shown, { size: 16 }) })] }, id));
                            }) }, "mini")) : (_jsx("span", { className: "tg-app-frame__dock-places", "data-back": wasTucked || undefined, children: all.map(({ id, label: placeName, icon: I, activeIcon, keys }) => {
                                const on = id === current;
                                const Shown = on && activeIcon ? activeIcon : I;
                                const apart = settings && id === settings.id;
                                return (_jsxs(Fragment, { children: [apart && _jsx("span", { className: "tg-app-frame__divider", "data-flip": "divider" }), _jsxs("button", { type: "button", className: "tg-app-frame__dock-item", "data-apart": apart || undefined, "aria-label": placeName, title: placeName, "data-keys": keys, "aria-current": on ? "page" : undefined, onClick: () => onGo(id), children: [on && _jsx(SlidePill, { id: "dock-pill", dep: current, radius: 24 }), _jsx("span", { className: "tg-app-frame__icon", "data-flip": `icon-${id}`, children: _jsx(Shown, { size: 24 }) }), on && !apart && (_jsx("span", { className: "tg-app-frame__dock-label", "aria-hidden": true, children: placeName }))] })] }, id));
                            }) }, "full"))] }) })), layout === "floatie" && _jsx(Floatie, { all: all, current: current, onGo: onGo, logo: logo, settingsId: settings?.id })] }));
}
