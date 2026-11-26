import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useId, useImperativeHandle, useMemo, useRef } from "react";
import { BIG, BIG_MIC, FACE, SMALL } from "./art.js";
import { curvedVeins, noDots, noLeafOutline, noOutline, noVeins } from "./look.js";
import { FACES } from "./face.js";
import { FIGMA } from "./tangerines.js";
import { figArt } from "./artFigma.js";
import { MIC_LOOKS, studioMicArt } from "./micArt.js";
import { useTangiLook } from "./TangiLook.js";
/** The white left around a pupil at the end of a glance (art units; the Figma art only). */
const RIM = 4;
export const ART = { big: BIG, small: SMALL, mic: BIG_MIC, face: FACE };
/** The mic drawing's tangerine is the big one scaled and shifted (matched on the body outline), with its face turned
 *  toward the mic and its own leaves. For a custom look, the big tangerine is drawn exactly as it is without the mic
 *  (same size, same face) and only the arms and the mic are brought over from the mic drawing, fitted onto it. */
const TO_MIC = { a: 0.9146, d: 0.9149, e: 2.0, f: 37.81 };
const toBig = ([x, y]) => [(x - TO_MIC.e) / TO_MIC.a, (y - TO_MIC.f) / TO_MIC.d];
const FROM_MIC = `matrix(${1 / TO_MIC.a} 0 0 ${1 / TO_MIC.d} ${-TO_MIC.e / TO_MIC.a} ${-TO_MIC.f / TO_MIC.d})`;
const inBig = (svg) => svg && `<g transform="${FROM_MIC}">${svg}</g>`;
const onBig = (mic, big = BIG) => {
    // Another big tangerine (the Figma one is wider): the arms and mic stretched across, so the hand meets its side.
    const sx = big.w / BIG.w;
    const fit = (svg) => svg && (sx === 1 ? inBig(svg) : `<g transform="scale(${sx} 1)">${inBig(svg)}</g>`);
    const c = mic.propC && toBig(mic.propC);
    return { ...big, back: fit(mic.back), front: fit(mic.front), prop: fit(mic.prop), propC: c && [c[0] * sx, c[1]], propSway: mic.propSway };
};
/** Whether the mic tangerine is drawn from the plain big one (any look other than the original drawing). */
export const micOnBig = (look) => {
    const { outline = false, leafOutline = outline, veins = "curved", dots = true } = look;
    return !outline || !leafOutline || veins !== "straight" || !dots;
};
/** One tangerine. Poses are applied imperatively through the ref so animation loops don't re-render React. */
export const Tangi = forwardRef(function Tangi({ kind, height, className, outline = false, leafOutline = outline, veins = "curved", dots = true, face: faceProp, look: lookProp }, ref) {
    const { art: tangerines, shape, smallFace: smallFaceLook, face: faceName, mic: micLook } = useTangiLook(faceProp ? { ...lookProp, face: faceProp } : lookProp);
    const faceLook = FACES[faceName] ?? FACES.today;
    const figma = tangerines === "figma";
    const custom = micOnBig({ outline, leafOutline, veins, dots });
    // The Figma art is her tangerine-style redraw, the release look; the mic one is today's handheld mic or the landing
    // page's studio mic, its arms and mic fitted onto the big one (Nov 24: it had none).
    const art = useMemo(() => {
        const micArt = kind === "mic" ? (micLook in MIC_LOOKS && micLook !== "handheld" ? studioMicArt(micLook) : BIG_MIC) : undefined;
        const fig = figma ? figArt(shape, smallFaceLook) : undefined;
        return fig ? (micArt ? onBig(micArt, fig.big) : fig[kind]) : micArt ? (custom ? onBig(micArt) : micArt) : ART[kind];
    }, [kind, micLook, figma, shape, smallFaceLook, custom]);
    const prefix = useId().replace(/[^a-zA-Z0-9]/g, "");
    const fix = (s) => s.replaceAll("__P__", `${prefix}_`);
    const svg = useRef(null);
    const body = useRef(null);
    const leaves = useRef(null);
    const prop = useRef(null);
    const back = useRef(null);
    const front = useRef(null);
    const brows = useRef(null);
    const mouth = useRef(null);
    const talk = useRef(null);
    const talkShape = useRef(null);
    const tongue = useRef(null);
    const clipShape = useRef(null);
    const eyeA = useRef(null);
    const eyeB = useRef(null);
    const pupilA = useRef(null);
    const pupilB = useRef(null);
    const [mx, my] = art.mouthC;
    const [cxA, cyA] = art.eyeA.c;
    const [cxB, cyB] = art.eyeB.c;
    const [sbx, sby] = art.stemBase;
    const rx = kind === "big" || kind === "mic" ? 32 : 20;
    const last = useRef("");
    const wasOpen = useRef(false);
    useImperativeHandle(ref, () => ({
        el: svg.current,
        apply: (p) => {
            const { x = 0, y = 0, sx = 1, sy = 1, rot = 0, lookX = 0, lookY = 0, blink = 0, mouth: m = 0, smile = 0, leaf = 0, brow = 0, prop: pr = 0, propX = 0, propY = 0, arms = 1 } = p;
            body.current?.setAttribute("transform", `translate(${x} ${y}) translate(${art.cx} ${art.bottom}) rotate(${rot}) scale(${sx} ${sy}) translate(${-art.cx} ${-art.bottom})`);
            leaves.current?.setAttribute("transform", `rotate(${leaf} ${sbx} ${sby})`);
            if (art.propC) {
                // ease-out with a tiny overshoot so the mic pops out from behind, and the arms show up quickly
                const e = arms <= 0 ? 0 : arms >= 1 ? 1 : 1 + 2.2 * Math.pow(arms - 1, 3) + 1.2 * Math.pow(arms - 1, 2);
                const vis = Math.min(1, arms * 4);
                const [px, py] = art.propC;
                const sw = art.propSway ?? 1;
                prop.current?.setAttribute("transform", `translate(${propX * sw} ${propY * sw + (1 - e) * 60}) translate(${px} ${py}) rotate(${pr * sw}) scale(${0.7 + 0.3 * e}) translate(${-px} ${-py})`);
                prop.current?.setAttribute("opacity", String(vis));
                back.current?.setAttribute("opacity", String(vis));
                front.current?.setAttribute("opacity", String(vis));
            }
            brows.current?.setAttribute("transform", `translate(0 ${-brow * 9})`);
            const k = 1 - blink * 0.93;
            eyeA.current?.setAttribute("transform", `translate(${cxA} ${cyA}) scale(1 ${k}) translate(${-cxA} ${-cyA})`);
            eyeB.current?.setAttribute("transform", `translate(${cxB} ${cyB}) scale(1 ${k}) translate(${-cxB} ${-cyB})`);
            // A glance moves the pupil; with `fit`, it stops before the pupil leaves the white (a rim of RIM stays).
            const glance = (e) => {
                let dx = lookX * 7, dy = lookY * 6;
                if (e.fit) {
                    const { bc, R, pc, r } = e.fit;
                    const vx = pc[0] - bc[0] + dx, vy = pc[1] - bc[1] + dy;
                    const d = Math.hypot(vx, vy), lim = R - r - RIM;
                    if (d > lim)
                        [dx, dy] = [(vx * lim) / d - (pc[0] - bc[0]), (vy * lim) / d - (pc[1] - bc[1])];
                }
                return `translate(${dx} ${dy})`;
            };
            pupilA.current?.setAttribute("transform", glance(art.eyeA));
            pupilB.current?.setAttribute("transform", glance(art.eyeB));
            const r = art.smileRest ?? 0;
            mouth.current?.setAttribute("transform", `translate(${mx} ${my}) scale(${(1 + 0.4 * smile) / (1 + 0.4 * r)} ${(1 + 0.55 * smile) / (1 + 0.55 * r)}) translate(${-mx} ${-my})`);
            const key = m.toFixed(3);
            if (key !== last.current) {
                last.current = key;
                // The smile is only ever fully shown or fully hidden (no ghost line); the open mouth starts as a thin
                // lens as wide as the smile and rounds up into an "o" as it opens.
                const open = m > (wasOpen.current ? 0.02 : 0.04);
                wasOpen.current = open;
                mouth.current?.setAttribute("opacity", open ? "0" : "1");
                talk.current?.setAttribute("opacity", open ? "1" : "0");
                if (open) {
                    const big = kind === "big" || kind === "mic";
                    const ry = 3 + m * (big ? 62 : 34);
                    const w = rx * (0.8 + 0.2 * (1 - Math.min(1, m * 1.6)));
                    talkShape.current?.setAttribute("ry", String(ry));
                    talkShape.current?.setAttribute("rx", String(w));
                    talkShape.current?.setAttribute("cy", String(my + ry * 0.3));
                    for (const [k, v] of [["ry", ry], ["rx", w], ["cy", my + ry * 0.3]])
                        clipShape.current?.setAttribute(k, String(v));
                    // the tongue only shows for a properly open mouth, sits at the bottom of it and is clipped to it
                    tongue.current?.setAttribute("rx", String(w * 0.75));
                    tongue.current?.setAttribute("ry", String(ry * 0.5));
                    tongue.current?.setAttribute("cy", String(my + ry * 0.3 + ry * 0.95));
                    tongue.current?.setAttribute("opacity", String(Math.min(1, Math.max(0, (m - 0.3) * 6))));
                }
            }
        },
    }));
    // Calmer faces: the whole face shrinks together around its middle, and bead eyes lose their whites.
    const fcx = (cxA + cxB) / 2;
    const fcy = ((cyA + cyB) / 2) * 0.65 + my * 0.35;
    const faceT = faceLook.scale === 1 ? undefined : `translate(${fcx} ${fcy}) scale(${faceLook.scale}) translate(${-fcx} ${-fcy})`;
    const beadT = (cx, cy) => (faceLook.bead ? `translate(${cx} ${cy}) scale(0.6) translate(${-cx} ${-cy})` : undefined);
    const w = (height * art.w) / art.h;
    return (_jsx("svg", { ref: svg, viewBox: art.viewBox, width: w, height: height, className: className, style: { overflow: "visible", display: "block" }, fill: "none", "aria-hidden": true, children: _jsxs("g", { ref: body, children: [art.back && _jsx("g", { ref: back, opacity: 0, dangerouslySetInnerHTML: { __html: fix(art.back) } }), _jsx("g", { dangerouslySetInnerHTML: { __html: fix((d => (dots ? d : noDots(d)))(outline ? art.body : noOutline(art.body))) } }), _jsx("g", { ref: leaves, dangerouslySetInnerHTML: { __html: fix(figma
                            ? art.leaves
                            : veins === "straight"
                                ? leafOutline
                                    ? art.leaves
                                    : noLeafOutline(art.leaves)
                                : noVeins(art.leaves) + (veins === "curved" ? curvedVeins(kind.startsWith("small") ? "small" : "big") : "")) } }), _jsx("g", { dangerouslySetInnerHTML: { __html: fix(art.stem) } }), _jsxs("g", { transform: faceT, children: [_jsx("g", { ref: mouth, dangerouslySetInnerHTML: { __html: fix(art.mouth) } }), _jsxs("g", { ref: talk, opacity: "0", children: [_jsx("clipPath", { id: `${prefix}_mclip`, children: _jsx("ellipse", { ref: clipShape, cx: mx, cy: my, rx: rx, ry: "4" }) }), _jsx("ellipse", { ref: talkShape, cx: mx, cy: my, rx: rx, ry: "4", fill: figma ? FIGMA.ink : "#722F00" }), _jsx("ellipse", { ref: tongue, cx: mx, cy: my, rx: rx * 0.55, ry: "4", fill: "#FF9E5B", clipPath: `url(#${prefix}_mclip)` })] }), _jsx("g", { ref: brows, dangerouslySetInnerHTML: { __html: fix(art.brows) } }), _jsx("g", { transform: beadT(cxA, cyA), children: _jsxs("g", { ref: eyeA, children: [!faceLook.bead && _jsx("g", { dangerouslySetInnerHTML: { __html: fix(outline ? art.eyeA.ball : noOutline(art.eyeA.ball)) } }), _jsx("g", { ref: pupilA, dangerouslySetInnerHTML: { __html: fix(art.eyeA.pupil) } })] }) }), _jsx("g", { transform: beadT(cxB, cyB), children: _jsxs("g", { ref: eyeB, children: [!faceLook.bead && _jsx("g", { dangerouslySetInnerHTML: { __html: fix(outline ? art.eyeB.ball : noOutline(art.eyeB.ball)) } }), _jsx("g", { ref: pupilB, dangerouslySetInnerHTML: { __html: fix(art.eyeB.pupil) } })] }) })] }), art.front && _jsx("g", { ref: front, opacity: 0, dangerouslySetInnerHTML: { __html: fix(art.front) } }), art.prop && _jsx("g", { ref: prop, opacity: 0, dangerouslySetInnerHTML: { __html: fix(art.prop) } })] }) }));
});
