import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FIGMA } from "./tangerines.js";
import { Tangi } from "./Tangi.js";
import { useTangiLook } from "./TangiLook.js";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (u) => u * u * (3 - 2 * u);
function blinker() {
    const b = { next: 1.2 + Math.random() * 2, t0: -9 };
    return (t) => {
        if (t > b.next) {
            b.t0 = t;
            b.next = t + 2 + Math.random() * 3.5;
        }
        const d = t - b.t0;
        return d < 0.16 ? Math.sin((d / 0.16) * Math.PI) : 0;
    };
}
const W = 20;
const GAP = 13;
const N = 7;
const ROW_H = 80;
const MAX_H = 46;
const HERO_MAX = 76;
const MIN_BAR = W * 0.62;
const ROUND = W * 0.95;
const BAR = "#FFA043";
const HERO_FILL_TODAY = "#FE9D41";
const INK_TODAY = "#722F00";
const T_CROUCH = 0.14;
const T_AIR = 0.6;
// The idle small tangerine is ~90px wide; the hero starts at that size and shrinks down to a bar.
const ORIGIN_SCALE = 4.5;
/**
 * Six bars that dance with your voice and, in the middle, a tiny tangerine. It starts next to the big one,
 * hops down into the row, then stretches like a bar while you talk, blinking and glancing around.
 */
/** For small places like a sentence's card (Nov 12): `settled` starts already in the row (no hop in), `short` makes
 *  the row and the bars' tallest shorter, `bars` sets how many (odd; the tangerine is the middle one) and `fill`
 *  spreads them across the whole width, the first and last at its edges. */
export function VoiceBars({ getFrame, originRef, link, settled = false, short = false, bars: count = N, fill = false }) {
    const figma = useTangiLook().art === "figma";
    const HERO_FILL = figma ? FIGMA.small["#FE9D41"] : HERO_FILL_TODAY;
    const INK = figma ? FIGMA.ink : INK_TODAY;
    const n = count;
    const mid = (n - 1) / 2;
    const rowH = short ? 60 : ROW_H;
    const maxH = short ? 34 : MAX_H;
    const heroMax = short ? 54 : HERO_MAX;
    const [wide, setWide] = useState(0);
    const box = useRef(null);
    useLayoutEffect(() => {
        if (!fill || !box.current)
            return;
        const ro = new ResizeObserver(([e]) => setWide(e.contentRect.width));
        ro.observe(box.current);
        return () => ro.disconnect();
    }, [fill]);
    const gap = fill && wide ? (wide - n * W) / (n - 1) : GAP;
    const row = useRef(null);
    const bars = useRef([]);
    const hero = useRef(null);
    const pill = useRef(null);
    const face = useRef(null);
    const flyer = useRef(null);
    const flyRig = useRef(null);
    const eyes = useRef(null);
    const pupils = useRef(null);
    const smile = useRef(null);
    const oh = useRef(null);
    const frameRef = useRef(getFrame);
    frameRef.current = getFrame;
    useEffect(() => {
        link.current = { ...link.current, ready: false };
        const blink = blinker();
        const t0 = performance.now() - (settled ? (T_CROUCH + T_AIR + 1) * 1000 : 0);
        const v = new Array(n - 1).fill(0);
        let lv = 0;
        let heroH = ROUND;
        let tF = 0;
        let raf = 0;
        const loop = (now) => {
            const t = (now - t0) / 1000;
            const dtF = Math.min(0.05, Math.max(0.001, t - tF));
            tF = t;
            const f = frameRef.current();
            const spec = f.spectrum(n - 1);
            const rowEl = row.current;
            let k = 0;
            for (let c = 0; c < n; c++) {
                if (c === mid)
                    continue;
                const i = k++;
                v[i] += (clamp(spec[i]) - v[i]) * (1 - Math.exp(-dtF / 0.035));
                const reveal = ease(clamp((t - (T_CROUCH + T_AIR - 0.05) - (Math.abs(c - mid) - 1) * 0.1) / 0.45));
                const val = clamp(v[i]);
                const h = (MIN_BAR + (maxH - MIN_BAR) * Math.pow(val, 0.85)) * reveal;
                const el = bars.current[c];
                if (el) {
                    el.style.height = `${h}px`;
                    el.style.top = `${(rowH - h) / 2}px`;
                    el.style.opacity = String(reveal);
                }
            }
            // The tangerine crouches, hops down from the big one's side, lands, then becomes the middle bar.
            let dx = 0;
            let dy = 0;
            let S = 1;
            let sx = 1;
            let sy = 1;
            let air = false;
            const landAt = T_CROUCH + T_AIR;
            if (t < landAt) {
                const rr = rowEl?.getBoundingClientRect();
                const o = originRef.current?.getBoundingClientRect();
                const cx = rr ? rr.left + rr.width / 2 : 0;
                const cy = rr ? rr.top + rr.height / 2 : 0;
                const ox = o ? o.left + o.width * 0.76 - cx : 0;
                const oy = o ? o.top + o.height * 0.6 - cy : -240;
                if (t < T_CROUCH) {
                    const c = ease(t / T_CROUCH);
                    dx = ox;
                    dy = oy;
                    S = ORIGIN_SCALE;
                    sy = 1 - 0.18 * c;
                    sx = 1 + 0.1 * c;
                }
                else {
                    const u = (t - T_CROUCH) / T_AIR;
                    air = true;
                    const e = ease(u);
                    dx = lerp(ox, 0, e);
                    dy = lerp(oy, 0, e) - 70 * Math.sin(Math.PI * u) * (1 - u);
                    S = lerp(ORIGIN_SCALE, 1, e);
                    sy = 1.08;
                    sx = 0.95;
                }
            }
            else {
                const L = t - landAt;
                const sq = 0.24 * Math.exp(-9 * L) * Math.cos(15 * L);
                sy = 1 - sq;
                sx = 1 + sq * 0.6;
            }
            const landed = t >= landAt - 0.05;
            // Same level and same curve as the big tangerine's mouth, with the same short ease.
            lv = landed ? clamp(f.level) : 0;
            const target = ROUND + Math.pow(clamp(lv * 1.3), 0.85) * (heroMax - ROUND);
            heroH += (target - heroH) * (1 - Math.exp(-dtF / 0.035));
            const h = landed ? heroH : ROUND;
            const top = (rowH - h) / 2;
            // While airborne it is the detailed tangerine; on landing it cross-fades into the bar version.
            const blend = clamp((t - landAt) / 0.2);
            if (pill.current)
                pill.current.style.opacity = String(blend);
            if (face.current)
                face.current.style.opacity = String(blend);
            if (flyer.current) {
                flyer.current.style.opacity = String(1 - blend);
                flyer.current.style.top = `${top + h - W}px`;
            }
            flyRig.current?.apply({ lookX: -0.6, lookY: air ? 0.4 : 0.1, blink: 0, mouth: 0, smile: air ? 1 : 0, leaf: air ? Math.sin(t * 18) * 8 : 0 });
            if (pill.current) {
                pill.current.style.height = `${h}px`;
                pill.current.style.top = `${top}px`;
            }
            if (face.current)
                face.current.style.top = `${top}px`;
            if (hero.current) {
                hero.current.style.transformOrigin = `50% ${top + h}px`;
                hero.current.style.transform = `translate(${dx}px, ${dy}px) scale(${S * sx}, ${S * sy})`;
                hero.current.style.opacity = "1";
            }
            const pr = pill.current?.getBoundingClientRect();
            if (pr)
                link.current = { x: pr.left + pr.width / 2, y: pr.top + pr.height * 0.4, level: lv, ready: true };
            // Face: two dots that blink and wander, a smile that opens into an "o" when you talk.
            const bl = air ? 0 : blink(t);
            const lookX = air ? 0 : Math.sin(t * 0.7) * 0.9;
            const lookY = air ? 0.4 : Math.sin(t * 0.43) > 0.6 ? -0.6 : 0.1;
            const m = air || lv < 0.03 ? 0 : Math.pow(clamp(lv * 1.3), 0.85) * 0.95;
            eyes.current?.setAttribute("transform", `translate(8 6.4) scale(1 ${1 - bl * 0.9}) translate(-8 -6.4)`);
            pupils.current?.setAttribute("transform", `translate(${lookX * 0.5} ${lookY * 0.4})`);
            const open = m > 0.12;
            smile.current?.setAttribute("opacity", open ? "0" : "1");
            oh.current?.setAttribute("opacity", open ? "1" : "0");
            if (open) {
                oh.current?.setAttribute("ry", String(0.6 + m * 1.5));
                oh.current?.setAttribute("rx", String(0.9 + m * 0.5));
            }
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [originRef, link, settled, n, mid, rowH, maxH, heroMax]);
    const rowW = n * W + (n - 1) * gap;
    const bars_ = (_jsxs("div", { ref: row, style: { position: "relative", marginInline: "auto", width: rowW, height: rowH }, "aria-hidden": true, children: [Array.from({ length: n }, (_, c) => c === mid ? null : (_jsx("div", { ref: (el) => {
                    bars.current[c] = el;
                }, style: { position: "absolute", borderRadius: 9999, left: c * (W + gap), width: W, height: 0, top: rowH / 2, background: BAR, opacity: 0 } }, c))), _jsxs("div", { ref: hero, style: { pointerEvents: "none", position: "absolute", zIndex: 30, left: mid * (W + gap), width: W, top: 0, height: rowH, opacity: 0 }, children: [_jsx("div", { ref: flyer, style: { position: "absolute", left: 0, width: W, height: W }, children: _jsx(Tangi, { ref: flyRig, kind: "small", height: W }) }), _jsx("div", { ref: pill, style: { position: "absolute", left: 0, width: "100%", borderRadius: 9999, background: HERO_FILL, height: ROUND, top: (rowH - ROUND) / 2 } }), _jsxs("svg", { ref: face, viewBox: "0 0 16 16", width: W, height: W, style: { position: "absolute", left: 0, overflow: "visible" }, children: [_jsxs("g", { ref: eyes, children: [_jsx("circle", { cx: "5.3", cy: "6.4", r: "2.1", fill: "#fff" }), _jsx("circle", { cx: "10.7", cy: "6.4", r: "2.1", fill: "#fff" }), _jsxs("g", { ref: pupils, children: [_jsx("circle", { cx: "5.3", cy: "6.4", r: "1.4", fill: INK }), _jsx("circle", { cx: "10.7", cy: "6.4", r: "1.4", fill: INK })] })] }), _jsx("path", { ref: smile, d: "M6.6 10.2 Q8 11.7 9.4 10.2", fill: "none", stroke: INK, strokeWidth: "0.9", strokeLinecap: "round" }), _jsx("ellipse", { ref: oh, cx: "8", cy: "10.8", rx: "1", ry: "0.8", fill: INK, opacity: "0" })] })] })] }));
    return fill ? (_jsx("div", { ref: box, style: { width: "100%" }, children: wide > 0 && bars_ })) : (bars_);
}
