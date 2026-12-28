// Click-triggered icon motion for every Tangi icon (`<Icon>` and named icons in `@tangi/design/react`).
// Curated gestures run for common UI icons; all other icons fall back to a detail trace, dot bob or gentle press.
// Zero extra icon imports, so tree-shaking stays intact. Skipped under `prefers-reduced-motion: reduce`.
const SHAPES = "path, circle, rect, ellipse, line, polyline, polygon";
const INTERACTIVE = 'button, a, [role="button"], [role="menuitem"], [role="menuitemradio"], [role="option"], [role="radio"], [role="tab"], summary';
const SKIP_SVG = ".tg-picker__caret, .tg-menu__caret, .ds-apps-chevron, .ds-chev, [data-no-icon-motion]";
const SKIP_ANCESTOR = ".tg-picked, .ds-icon-trial-button, [data-no-icon-motion]";
const running = new WeakMap();
let listening = false;
function readMs(el, token, fallback) {
    const raw = getComputedStyle(el).getPropertyValue(token).trim();
    const value = parseFloat(raw);
    if (!Number.isFinite(value))
        return fallback;
    return raw.endsWith("ms") ? value : value * 1000;
}
/** Draw disconnected absolute SVG subpaths in sequence rather than restarting the dash on each one. */
function animateSmoothDraw(shape, duration, delay = 0) {
    const d = shape.localName === "path" ? shape.getAttribute("d") ?? "" : "";
    const moves = d.match(/[Mm]/g)?.length ?? 0;
    const canSplit = moves > 1 && moves <= 24 && !d.includes("m") && getComputedStyle(shape).fill === "none";
    const copies = canSplit
        ? (d.match(/M[^M]*/g) ?? []).map((segment) => {
            const copy = shape.cloneNode(false);
            copy.removeAttribute("id");
            copy.setAttribute("d", segment);
            shape.before(copy);
            return copy;
        })
        : [];
    const parts = copies.length ? copies : [shape];
    const measured = parts.flatMap((part) => {
        try {
            const length = part.getTotalLength();
            return Number.isFinite(length) && length > 0 ? [{ part, length }] : [];
        }
        catch {
            return [];
        }
    });
    if (!measured.length) {
        copies.forEach((c) => c.remove());
        return { animations: [], cleanup: () => { } };
    }
    const hadStyle = shape.hasAttribute("style");
    const visibility = shape.style.getPropertyValue("visibility");
    const priority = shape.style.getPropertyPriority("visibility");
    if (copies.length)
        shape.style.setProperty("visibility", "hidden");
    const cleanup = () => {
        copies.forEach((c) => c.remove());
        if (!copies.length)
            return;
        if (visibility)
            shape.style.setProperty("visibility", visibility, priority);
        else
            shape.style.removeProperty("visibility");
        if (!hadStyle && !shape.style.cssText)
            shape.removeAttribute("style");
    };
    const total = measured.reduce((sum, item) => sum + item.length, 0);
    let elapsed = 0;
    const animations = measured.map(({ part, length }) => {
        const dash = String(length + 1);
        const segmentDuration = (duration * length) / total;
        const animation = part.animate([
            { strokeDasharray: dash, strokeDashoffset: dash },
            { strokeDasharray: dash, strokeDashoffset: "0" },
        ], { duration: segmentDuration, delay: delay + elapsed, easing: measured.length > 1 ? "linear" : "ease-in-out", fill: "backwards" });
        elapsed += segmentDuration;
        return animation;
    });
    return { animations, cleanup };
}
/** Find an aligned trio of small marks (e.g. More, Chat) and bob them gently in sequence. */
function animateDots(svg, duration) {
    const replacements = [];
    const marks = [];
    const inspect = (shape) => {
        try {
            const b = shape.getBBox();
            if (b.width <= 2.5 && b.height <= 2.5 && (b.width > 0 || b.height > 0))
                marks.push({ shape, x: b.x + b.width / 2, y: b.y + b.height / 2 });
        }
        catch {
            /* unmeasurable */
        }
    };
    for (const shape of svg.querySelectorAll("path, circle, ellipse")) {
        const d = shape.getAttribute("d") ?? "";
        const segments = d.match(/M[^M]*/g) ?? [];
        if (segments.length > 1 && !d.includes("m") && segments.length <= 24) {
            const copies = segments.map((segment) => {
                const copy = shape.cloneNode(false);
                copy.removeAttribute("id");
                copy.setAttribute("d", segment);
                shape.before(copy);
                inspect(copy);
                return copy;
            });
            replacements.push({ original: shape, copies, style: shape.getAttribute("style") });
        }
        else
            inspect(shape);
    }
    const clusters = [];
    for (const mark of marks) {
        const cluster = clusters.find((c) => Math.abs(c.x - mark.x) < 0.6 && Math.abs(c.y - mark.y) < 0.6);
        if (cluster)
            cluster.shapes.push(mark.shape);
        else
            clusters.push({ x: mark.x, y: mark.y, shapes: [mark.shape] });
    }
    let trio = [];
    for (const vertical of [false, true]) {
        for (const anchor of clusters) {
            const row = clusters
                .filter((c) => Math.abs(vertical ? c.x - anchor.x : c.y - anchor.y) < 0.6)
                .sort((a, b) => (vertical ? a.y - b.y : a.x - b.x));
            if (row.length === 3 && row[2][vertical ? "y" : "x"] - row[0][vertical ? "y" : "x"] >= 5) {
                trio = row;
                break;
            }
        }
        if (trio.length)
            break;
    }
    const selected = new Set(trio.flatMap((c) => c.shapes));
    const kept = replacements.filter((r) => r.copies.some((c) => selected.has(c)));
    for (const r of replacements) {
        if (kept.includes(r))
            r.original.style.setProperty("visibility", "hidden");
        else
            r.copies.forEach((c) => c.remove());
    }
    if (!trio.length)
        return;
    const animations = trio.flatMap((cluster, index) => cluster.shapes.map((shape) => shape.animate([
        { transform: "translateY(0)", easing: "ease-in-out" },
        { transform: "translateY(-1.5px)", offset: 0.35, easing: "ease-in-out" },
        { transform: "translateY(0.35px)", offset: 0.7, easing: "ease-in-out" },
        { transform: "translateY(0)" },
    ], { duration: duration * 0.72, delay: duration * index * 0.14, fill: "backwards" })));
    return {
        animations,
        cleanup: () => kept.forEach((r) => {
            r.copies.forEach((c) => c.remove());
            if (r.style === null)
                r.original.removeAttribute("style");
            else
                r.original.setAttribute("style", r.style);
        }),
    };
}
/** Trace a visible detail where possible; icons without a traceable detail get a gentle press instead. */
function animateAutomatic(svg, duration) {
    const dots = animateDots(svg, duration);
    if (dots)
        return dots;
    const groups = [];
    const candidates = [];
    for (const shape of svg.querySelectorAll(SHAPES)) {
        const style = getComputedStyle(shape);
        if (style.stroke === "none" || style.fill !== "none")
            continue;
        if (shape.closest("mask") && style.stroke !== "rgb(0, 0, 0)")
            continue;
        const d = shape.localName === "path" ? shape.getAttribute("d") ?? "" : "";
        const moves = d.match(/[Mm]/g)?.length ?? 0;
        let shapes = [shape];
        if (moves > 1) {
            if (d.includes("m") || moves > 24)
                continue;
            const segments = d.match(/M[^M]*/g) ?? [];
            const copies = segments.map((segment) => {
                const copy = shape.cloneNode(false);
                copy.removeAttribute("id");
                copy.setAttribute("d", segment);
                shape.before(copy);
                return copy;
            });
            groups.push({ original: shape, copies });
            shapes = copies;
        }
        for (const part of shapes) {
            try {
                const length = part.getTotalLength();
                const box = part.getBBox();
                if (Number.isFinite(length) && length >= 3)
                    candidates.push({ shape: part, length, extent: Math.max(box.width, box.height) });
            }
            catch {
                /* unmeasurable */
            }
        }
    }
    const details = candidates.filter((c) => c.extent <= 16);
    const target = (details.length ? details : candidates).sort((a, b) => b.length - a.length)[0];
    const selectedGroup = groups.find((g) => target && g.copies.includes(target.shape));
    for (const group of groups)
        if (group !== selectedGroup)
            group.copies.forEach((c) => c.remove());
    let cleanup = () => { };
    if (selectedGroup) {
        const { original, copies } = selectedGroup;
        const hadStyle = original.hasAttribute("style");
        const visibility = original.style.getPropertyValue("visibility");
        const priority = original.style.getPropertyPriority("visibility");
        original.style.setProperty("visibility", "hidden");
        cleanup = () => {
            copies.forEach((c) => c.remove());
            if (visibility)
                original.style.setProperty("visibility", visibility, priority);
            else
                original.style.removeProperty("visibility");
            if (!hadStyle && !original.style.cssText)
                original.removeAttribute("style");
        };
    }
    if (target) {
        const dash = String(target.length + 1);
        return {
            animations: [
                target.shape.animate([
                    { strokeDasharray: dash, strokeDashoffset: dash },
                    { strokeDasharray: dash, strokeDashoffset: "0" },
                ], { duration, easing: "ease-in-out", fill: "backwards" }),
            ],
            cleanup,
        };
    }
    return {
        animations: [
            svg.animate([
                { transform: "scale(1)", transformOrigin: "center", easing: "ease-out" },
                { transform: "scale(0.92)", transformOrigin: "center", offset: 0.42, easing: "ease-in-out" },
                { transform: "scale(1)", transformOrigin: "center" },
            ], { duration: Math.round(duration * 0.7) }),
        ],
        cleanup,
    };
}
/** Match every SVG path whose `d` starts with `prefix` (includes both stroke and mask layers in filled/hover icons). */
function pathsStarting(svg, prefix) {
    return [...svg.querySelectorAll("path[d]")].filter((p) => (p.getAttribute("d") ?? "").startsWith(prefix));
}
function spring(el, keyframes, duration, delay = 0) {
    return el.animate(keyframes, { duration, delay, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "backwards" });
}
/** Curated Tangi click motions matched by path signature so no extra icons are pulled into consumer bundles. */
function animateCurated(svg, slide, enter) {
    const ds = [...svg.querySelectorAll("path[d]")].map((p) => p.getAttribute("d") ?? "");
    const has = (prefix) => ds.some((d) => d.startsWith(prefix));
    const noop = () => { };
    // Play: triangle stretches forward, then settles.
    if (has("M18.8906 12.846")) {
        const targets = pathsStarting(svg, "M18.8906 12.846");
        return {
            animations: targets.map((p) => spring(p, [
                { transformOrigin: "6px 12px", transform: "scale(1)" },
                { transformOrigin: "6px 12px", transform: "scaleX(0.82)", offset: 0.2 },
                { transformOrigin: "6px 12px", transform: "scaleX(1.22) scaleY(0.92)", offset: 0.5 },
                { transformOrigin: "6px 12px", transform: "scale(1)" },
            ], slide)),
            cleanup: noop,
        };
    }
    // Stop: square presses down like a stop key, then releases.
    if (has("M4 12C4 8.22876") && ds.length <= 2) {
        const targets = pathsStarting(svg, "M4 12C4 8.22876");
        return {
            animations: targets.map((p) => spring(p, [
                { transformOrigin: "12px 19px", transform: "scale(1)" },
                { transformOrigin: "12px 19px", transform: "scale(0.86) translateY(0.8px)", offset: 0.38 },
                { transformOrigin: "12px 19px", transform: "scale(1.03)", offset: 0.74 },
                { transformOrigin: "12px 19px", transform: "scale(1)" },
            ], slide)),
            cleanup: noop,
        };
    }
    // Pause: two bars squeeze toward the middle and settle.
    if (has("M4 7C4 5.58579") && has("M14 7C14 5.58579")) {
        const left = pathsStarting(svg, "M4 7C4 5.58579");
        const right = pathsStarting(svg, "M14 7C14 5.58579");
        return {
            animations: [
                ...left.map((p) => spring(p, [{ transformOrigin: "7px 12px", transform: "none" }, { transformOrigin: "7px 12px", transform: "translateX(1.2px) scaleY(0.86)", offset: 0.42 }, { transformOrigin: "7px 12px", transform: "none" }], slide)),
                ...right.map((p) => spring(p, [{ transformOrigin: "17px 12px", transform: "none" }, { transformOrigin: "17px 12px", transform: "translateX(-1.2px) scaleY(0.86)", offset: 0.42 }, { transformOrigin: "17px 12px", transform: "none" }], slide)),
            ],
            cleanup: noop,
        };
    }
    // Trash / Delete: lid flips open and settles shut.
    if (has("M3 5.5H21M16.0557")) {
        const lids = pathsStarting(svg, "M3 5.5H21M16.0557");
        return {
            animations: lids.map((p) => spring(p, [
                { transformOrigin: "4px 5.5px", transform: "none" },
                { transformOrigin: "4px 5.5px", transform: "translateY(-0.7px) rotate(-21deg)", offset: 0.36 },
                { transformOrigin: "4px 5.5px", transform: "translateY(-1px) rotate(-18deg)", offset: 0.54 },
                { transformOrigin: "4px 5.5px", transform: "translateY(0.4px) rotate(2deg)", offset: 0.78 },
                { transformOrigin: "4px 5.5px", transform: "none" },
            ], enter)),
            cleanup: noop,
        };
    }
    // Copy: front sheet lifts away and lands back.
    if (has("M7.5 14.5C7.5 11.2002")) {
        const front = pathsStarting(svg, "M7.5 14.5C7.5 11.2002");
        return {
            animations: front.map((p) => spring(p, [
                { transformOrigin: "14.5px 14.5px", transform: "none" },
                { transformOrigin: "14.5px 14.5px", transform: "translate(1.8px, -1.8px) rotate(-9deg)", offset: 0.42 },
                { transformOrigin: "14.5px 14.5px", transform: "translate(-0.4px, 0.4px) rotate(1.5deg)", offset: 0.8 },
                { transformOrigin: "14.5px 14.5px", transform: "none" },
            ], enter)),
            cleanup: noop,
        };
    }
    // Settings / Gear: clicks one tooth forward around its still centre.
    if (has("M21.011 14.0965")) {
        const teeth = pathsStarting(svg, "M21.011 14.0965");
        return {
            animations: teeth.map((p) => spring(p, [
                { transformOrigin: "12px 12px", transform: "rotate(0deg)" },
                { transformOrigin: "12px 12px", transform: "rotate(60deg)" },
            ], enter)),
            cleanup: noop,
        };
    }
    // Mic: head perks up while the stand stays still.
    if (has("M8 6C8 3.79086 9.79086 2 12 2")) {
        const head = pathsStarting(svg, "M8 6C8 3.79086 9.79086 2 12 2");
        return {
            animations: head.map((p) => spring(p, [
                { transformOrigin: "12px 15px", transform: "none" },
                { transformOrigin: "12px 15px", transform: "rotate(-10deg) scaleY(0.88)", offset: 0.24 },
                { transformOrigin: "12px 15px", transform: "rotate(5deg) scaleY(1.09)", offset: 0.54 },
                { transformOrigin: "12px 15px", transform: "rotate(-2deg)", offset: 0.78 },
                { transformOrigin: "12px 15px", transform: "none" },
            ], enter)),
            cleanup: noop,
        };
    }
    // Search: lens magnifies briefly while the handle stays put.
    if (has("M19 11C19 6.58172") && has("M17 17L21 21")) {
        const lens = pathsStarting(svg, "M19 11C19 6.58172");
        return {
            animations: lens.map((p) => spring(p, [
                { transformOrigin: "17px 17px", transform: "scale(1)" },
                { transformOrigin: "17px 17px", transform: "scale(1.13)", offset: 0.42 },
                { transformOrigin: "17px 17px", transform: "scale(1)" },
            ], enter)),
            cleanup: noop,
        };
    }
    // Refresh / ArrowClockwise: circular stroke retraces smoothly.
    if (has("M20.4879 15C19.2524")) {
        const ring = pathsStarting(svg, "M20.4879 15C19.2524");
        const runs = ring.map((p) => animateSmoothDraw(p, enter));
        return { animations: runs.flatMap((r) => r.animations), cleanup: () => runs.forEach((r) => r.cleanup()) };
    }
    // Check: draws cleanly from left to right with a subtle settle.
    if (has("M5 13.2592L7.58583")) {
        const checks = pathsStarting(svg, "M5 13.2592L7.58583");
        const runs = checks.map((p) => animateSmoothDraw(p, Math.max(slide, 360)));
        return {
            animations: [
                ...runs.flatMap((r) => r.animations),
                spring(svg, [
                    { transformOrigin: "center", transform: "scale(0.92)" },
                    { transformOrigin: "center", transform: "scale(1.08)", offset: 0.72 },
                    { transformOrigin: "center", transform: "scale(1)" },
                ], Math.max(slide, 360)),
            ],
            cleanup: () => runs.forEach((r) => r.cleanup()),
        };
    }
    // Plus: crisp 90-degree turn.
    if (has("M12.001 5.00003V19.002") && has("M19.002 12.002")) {
        return {
            animations: [
                spring(svg, [
                    { transformOrigin: "center", transform: "rotate(0deg)" },
                    { transformOrigin: "center", transform: "rotate(90deg)" },
                ], slide),
            ],
            cleanup: noop,
        };
    }
    // Sun: rays turn gently while the core stays calm.
    if (has("M12 2V3.5M12 20.5V22")) {
        const rays = pathsStarting(svg, "M12 2V3.5M12 20.5V22");
        return {
            animations: rays.map((p) => spring(p, [
                { transformOrigin: "12px 12px", transform: "rotate(0deg)" },
                { transformOrigin: "12px 12px", transform: "rotate(45deg)" },
            ], enter)),
            cleanup: noop,
        };
    }
    // Moon: rocks with a clear, calm swing.
    if (has("M21.5 14.0784")) {
        const moons = pathsStarting(svg, "M21.5 14.0784");
        return {
            animations: moons.map((p) => spring(p, [
                { transformOrigin: "12px 12px", transform: "rotate(0deg) scale(1)" },
                { transformOrigin: "12px 12px", transform: "rotate(-32deg) scale(1.06)", offset: 0.34 },
                { transformOrigin: "12px 12px", transform: "rotate(14deg) scale(1)", offset: 0.68 },
                { transformOrigin: "12px 12px", transform: "rotate(-5deg)", offset: 0.86 },
                { transformOrigin: "12px 12px", transform: "rotate(0deg) scale(1)" },
            ], Math.round(enter * 1.12))),
            cleanup: noop,
        };
    }
    // Laptop: screen closes flat down onto the keyboard hinge, then opens back up.
    if (has("M20.4999 16.5V8.5")) {
        const screens = pathsStarting(svg, "M20.4999 16.5V8.5");
        return {
            animations: screens.map((p) => spring(p, [
                { transformOrigin: "12px 16.5px", transform: "scaleY(1) scaleX(1)" },
                { transformOrigin: "12px 16.5px", transform: "scaleY(0.06) scaleX(1.04)", offset: 0.38 },
                { transformOrigin: "12px 16.5px", transform: "scaleY(0.06) scaleX(1.04)", offset: 0.48 },
                { transformOrigin: "12px 16.5px", transform: "scaleY(1.06) scaleX(0.99)", offset: 0.84 },
                { transformOrigin: "12px 16.5px", transform: "scaleY(1) scaleX(1)" },
            ], Math.round(enter * 1.2))),
            cleanup: noop,
        };
    }
    // Volume high: the two sound waves roll out from the speaker.
    if (has("M17 9C17.6254") && has("M20 7C21.2508")) {
        const inner = pathsStarting(svg, "M17 9C17.6254");
        const outer = pathsStarting(svg, "M20 7C21.2508");
        const wave = [
            { transformOrigin: "14px 12px", transform: "translateX(0) scale(1)", opacity: 1 },
            { transformOrigin: "14px 12px", transform: "translateX(-1px) scale(0.88)", opacity: 0.35, offset: 0.25 },
            { transformOrigin: "14px 12px", transform: "translateX(1.2px) scale(1.08)", opacity: 1, offset: 0.65 },
            { transformOrigin: "14px 12px", transform: "translateX(0) scale(1)", opacity: 1 },
        ];
        return {
            animations: [
                ...inner.map((p) => spring(p, wave, slide)),
                ...outer.map((p) => spring(p, wave, slide, 75)),
            ],
            cleanup: noop,
        };
    }
    // DashboardSquare01 (Apps grid): four squares pop in cleanly in reading order (top-left to bottom-right).
    if (has("M13.6903 19.4567") && has("M3.1903 8.95671")) {
        const ordered = [
            ["M3.1903 8.95671", "6.75px 6.75px"],
            ["M13.6903 8.95671", "17.25px 6.75px"],
            ["M3.1903 19.4567", "6.75px 17.25px"],
            ["M13.6903 19.4567", "17.25px 17.25px"],
        ];
        return {
            animations: ordered.flatMap(([prefix, origin], i) => pathsStarting(svg, prefix).map((p) => spring(p, [
                { transformOrigin: origin, transform: "scale(0.3)", opacity: 0 },
                { transformOrigin: origin, transform: "scale(1.12)", opacity: 1, offset: 0.65 },
                { transformOrigin: origin, transform: "scale(1)", opacity: 1 },
            ], Math.round(slide * 0.9), i * 75))),
            cleanup: noop,
        };
    }
    // BookOpen01 (Docs): book folds shut along its spine, then opens back up.
    if (has("M7.99978 3.5H6.60021") && has("M16.0001 3.5H17.3997")) {
        const left = pathsStarting(svg, "M7.99978 3.5H6.60021");
        const right = pathsStarting(svg, "M16.0001 3.5H17.3997");
        const fold = (tilt) => [
            { transformOrigin: "12px 13px", transform: "scaleX(1) translateY(0)" },
            { transformOrigin: "12px 13px", transform: `scaleX(0.14) translateY(-0.7px) skewY(${tilt}deg)`, offset: 0.36 },
            { transformOrigin: "12px 13px", transform: `scaleX(0.14) translateY(-0.7px) skewY(${tilt}deg)`, offset: 0.46 },
            { transformOrigin: "12px 13px", transform: "scaleX(1.06) translateY(0)", offset: 0.84 },
            { transformOrigin: "12px 13px", transform: "scaleX(1) translateY(0)" },
        ];
        const dur = Math.round(enter * 1.25);
        return {
            animations: [
                ...left.map((p) => spring(p, fold(-5), dur)),
                ...right.map((p) => spring(p, fold(5), dur)),
            ],
            cleanup: noop,
        };
    }
    // Download arrow drops gently into tray (Download03 / Download04).
    if (has("M12 14.5L12 4.5") || has("M12 15V3")) {
        const arrows = [...pathsStarting(svg, "M12 14.5L12 4.5"), ...pathsStarting(svg, "M12 15V3")];
        return {
            animations: arrows.map((p) => spring(p, [
                { transform: "translateY(0)" },
                { transform: "translateY(-1.5px)", offset: 0.22 },
                { transform: "translateY(2.4px)", offset: 0.56 },
                { transform: "translateY(0)" },
            ], enter)),
            cleanup: noop,
        };
    }
    // AudioWave01: bars bounce in sequence.
    if (has("M9 3V21") && has("M15 7V17")) {
        const bars = [...svg.querySelectorAll("path[d]")];
        return {
            animations: bars.map((p, i) => spring(p, [
                { transformOrigin: "12px 12px", transform: "scaleY(1)" },
                { transformOrigin: "12px 12px", transform: "scaleY(0.55)", offset: 0.35 },
                { transformOrigin: "12px 12px", transform: "scaleY(1.16)", offset: 0.68 },
                { transformOrigin: "12px 12px", transform: "scaleY(1)" },
            ], slide, i * 35)),
            cleanup: noop,
        };
    }
    return undefined;
}
/** Play one icon's click motion on an `<svg>` element. Safe in SSR and with reduced motion. */
export function playIconMotion(svg) {
    if (!svg || typeof window === "undefined" || typeof svg.animate !== "function")
        return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
        return;
    if (svg.matches(SKIP_SVG) || svg.closest(SKIP_ANCESTOR))
        return;
    running.get(svg)?.cancel();
    const slide = readMs(svg, "--tangi-motion-slide", 300);
    const enter = readMs(svg, "--tangi-motion-enter", 500);
    const run = animateCurated(svg, slide, enter) ?? animateAutomatic(svg, enter);
    if (!run.animations.length) {
        run.cleanup();
        return;
    }
    let done = false;
    const finish = () => {
        if (done)
            return;
        done = true;
        run.cleanup();
        if (running.get(svg)?.cancel === cancel)
            running.delete(svg);
    };
    const cancel = () => {
        if (done)
            return;
        done = true;
        run.animations.forEach((a) => {
            try {
                a.cancel();
            }
            catch {
                /* already finished */
            }
        });
        run.cleanup();
        if (running.get(svg)?.cancel === cancel)
            running.delete(svg);
    };
    running.set(svg, { cancel });
    void Promise.allSettled(run.animations.map((a) => a.finished)).then(finish);
}
/** Attach one delegated click listener so every Tangi icon inside a clicked button, link, tab or menu item animates. */
export function enableIconMotion() {
    if (listening || typeof document === "undefined")
        return;
    listening = true;
    document.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const control = target?.closest(INTERACTIVE);
        if (!control)
            return;
        if (control.matches(':disabled, [aria-disabled="true"]') || control.closest(SKIP_ANCESTOR))
            return;
        const played = new WeakSet();
        const playAll = () => {
            if (!control.isConnected)
                return;
            for (const svg of control.querySelectorAll("svg[data-tg-icon]")) {
                if (played.has(svg))
                    continue;
                played.add(svg);
                playIconMotion(svg);
            }
        };
        // Wait one frame for synchronous React icon swaps (Play → Stop), and briefly watch for async swaps (Copy → Check).
        requestAnimationFrame(playAll);
        const observer = new MutationObserver(playAll);
        observer.observe(control, { childList: true, subtree: true });
        window.setTimeout(() => observer.disconnect(), 400);
    }, true);
}
