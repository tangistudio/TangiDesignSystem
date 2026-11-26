import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { FruitRig } from "./FruitRig.js";
import { micOnBig, Tangi } from "./Tangi.js";
import { figPair } from "./artFigma.js";
import { useTangiLook } from "./TangiLook.js";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (u) => u * u * (3 - 2 * u);
function blinkAmount(b, t) {
    if (t > b.next) {
        b.t0 = t;
        b.next = t + 2 + Math.random() * 3.5;
    }
    const d = t - b.t0;
    return d < 0.16 ? Math.sin((d / 0.16) * Math.PI) : 0;
}
/** Jump cycle: crouch, spring up, hang, land. Returns lift (0..1) and squash for the moment `u` (0..1). */
function jump(u) {
    if (u < 0.16)
        return { lift: 0, sq: 0.2 * ease(u / 0.16), air: false };
    if (u < 0.8) {
        const a = (u - 0.16) / 0.64;
        return { lift: 4 * a * (1 - a), sq: -0.08 * Math.sin(a * Math.PI), air: true };
    }
    if (u < 0.92)
        return { lift: 0, sq: 0.22 * (1 - (u - 0.8) / 0.12), air: false };
    return { lift: 0, sq: 0, air: false };
}
/** Where each tangerine sits in the pair, in px for a pair `height` tall: today's drawings (675 × 403 units, the big
 *  one 398 wide, the small one 325 × 325 at 350), or the Figma ones for the chosen shape. Everything that draws the two
 *  separately (a splash, a hover, `only`) uses this, so they match <TangiPair>. `look` as on <TangiPair>. */
export function usePairLayout(height, look) {
    const { art, shape } = useTangiLook(look);
    const figma = art === "figma";
    const P = figma ? figPair(shape) : { w: 675, bigW: 398, h: 403, smallH: 325, smallW: 325, smallLeft: 350 };
    const k = height / P.h;
    const smallH = P.smallH * k, smallLeft = P.smallLeft * k;
    return { W: P.w * k, bigW: P.bigW * k, smallH, smallW: P.smallW * k, smallLeft, smallCx: smallLeft + (P.smallW * k) / 2, smallCy: height - smallH / 2 };
}
/**
 * The tangerine pair. Scenes:
 * - idle: calm breathing and blinking, with one short eased "moment" at a time (look, nod, lean, hop, leaf flick...)
 * - watch: the small one jumps up and down while the big one watches (loading)
 * - listen: the small one jumps and talks with your voice level, the big one nods along
 * - cheer: both jump for joy
 * - record: the big one pulls out a microphone, glides to the middle and sings along with `getLevel`;
 *   the small one is gone (it hops into the voice bars, see VoiceBars)
 */
export function TangiPair({ scene = "idle", height = 200, only, getLevel, mic = false, speaker = null, link, followPointer = true, className = "", fruit, outline = false, leafOutline = outline, veins = "curved", dots = true, face, look: lookProp }) {
    const look = face ? { ...lookProp, face } : lookProp;
    const big = useRef(null);
    const small = useRef(null);
    const root = useRef(null);
    const sceneRef = useRef(scene);
    sceneRef.current = scene;
    const levelRef = useRef(getLevel);
    levelRef.current = getLevel;
    const linkRef = useRef(link);
    linkRef.current = link;
    const smallWrap = useRef(null);
    const bigWrap = useRef(null);
    const sceneSince = useRef({ scene, t: 0 });
    const talkRef = useRef(speaker);
    talkRef.current = speaker;
    const dims = useRef({ W: 0, bigW: 0 });
    const pointer = useRef({ x: 0, y: 0, at: -99 });
    useEffect(() => {
        if (!followPointer)
            return;
        const on = (e) => (pointer.current = { x: e.clientX, y: e.clientY, at: performance.now() / 1000 });
        window.addEventListener("pointermove", on);
        return () => window.removeEventListener("pointermove", on);
    }, [followPointer]);
    useEffect(() => {
        const bb = { next: 1.5, t0: -9 };
        const sb = { next: 2.5, t0: -9 };
        let raf = 0;
        let lvl = 0;
        let smallY = 0;
        let smallV = 0;
        let arms = 0;
        let rx = 0;
        let ms = 0;
        let sm = 0;
        let bm = 0;
        let smile = 0;
        let micT = { x: 15, y: 9, r: 9 };
        let talkEnv = 0;
        let rl = { x: 0, y: 0.15 };
        const moments = [
            ["lookAtEachOther", 1.5],
            ["glanceAway", 1.3],
            ["nod", 0.9],
            ["lean", 1.5],
            ["hop", 0.62],
            ["leafB", 0.9],
            ["leafS", 0.9],
            ["brow", 0.9],
            ["sway", 1.4],
            ["tilt", 1.1],
        ];
        let moment = null;
        let lastName = "";
        let nextAt = 1.6;
        // Smoothed channels (frame-rate independent): the look direction, tilt, sideways shift, brows, leaves, smile.
        const mkF = () => ({ lx: 0, ly: 0, rot: 0, x: 0, brow: 0, leaf: 0, smile: 0.4 });
        const fB = mkF();
        const fS = mkF();
        let tPrev = 0;
        let tFrame = 0;
        const damp = (cur, target, tau, dt) => cur + (target - cur) * (1 - Math.exp(-dt / tau));
        const bell = (p) => Math.pow(Math.sin(Math.PI * clamp(p)), 2);
        const t00 = performance.now();
        const loop = (now) => {
            const t = (now - t00) / 1000;
            const dtF = Math.min(0.05, Math.max(0.001, t - tFrame));
            tFrame = t;
            const sc = sceneRef.current;
            if (sceneSince.current.scene !== sc)
                sceneSince.current = { scene: sc, t };
            const P = 1.15;
            const sH = 325;
            let bp = {};
            let sp = {};
            if (sc === "idle") {
                const dt = Math.min(0.05, Math.max(0.001, t - tPrev));
                const speakB = talkRef.current === "big";
                const speakS = talkRef.current === "small";
                const speaking = speakB || speakS;
                // schedule: nothing new starts while someone is talking
                if (moment && t > moment.start + moment.dur) {
                    moment = null;
                    nextAt = t + 1.8 + Math.random() * 3;
                }
                if (!moment && !speaking && t > nextAt) {
                    const pool = moments.filter(([n]) => n !== lastName);
                    const [name, dur] = pool[Math.floor(Math.random() * pool.length)];
                    lastName = name;
                    moment = { name, start: t, dur, sign: Math.random() < 0.5 ? -1 : 1, gx: (Math.random() * 2 - 1) * 0.9, gy: Math.random() * 1.0 - 0.55 };
                }
                const prog = moment ? (t - moment.start) / moment.dur : 0;
                const on = (n) => (moment && moment.name === n ? moment : null);
                // where each one looks: at the other by default, somewhere else during a glance, at the pointer when it is near
                let bx = 0.75;
                let by = 0.05;
                let sx = -0.75;
                let sy = 0.05;
                const ga = on("glanceAway");
                if (ga) {
                    const k = bell(prog) > 0.15 ? 1 : 0;
                    if (k) {
                        bx = ga.gx;
                        by = ga.gy;
                        sx = ga.sign > 0 ? ga.gx : -0.75;
                        sy = ga.sign > 0 ? ga.gy : 0.05;
                    }
                }
                if (on("lookAtEachOther")) {
                    by = -0.1;
                    sy = -0.1;
                }
                const p = pointer.current;
                const near = now / 1000 - p.at < 2.5;
                if (near && root.current) {
                    const r = root.current.getBoundingClientRect();
                    const dx = p.x - (r.left + r.width / 2);
                    const dy = p.y - (r.top + r.height / 2);
                    const d = Math.hypot(dx, dy) || 1;
                    bx = sx = dx / d;
                    by = sy = dy / d;
                }
                if (speakS) {
                    bx = 0.75;
                    by = 0;
                }
                if (speakB) {
                    sx = -0.75;
                    sy = 0;
                }
                fB.lx = damp(fB.lx, bx, 0.1, dt);
                fB.ly = damp(fB.ly, by, 0.1, dt);
                fS.lx = damp(fS.lx, sx, 0.1, dt);
                fS.ly = damp(fS.ly, sy, 0.1, dt);
                // body targets for the current moment (all eased, all return to zero)
                let bY = 0;
                let sY = 0;
                let bRot = 0;
                let sRot = 0;
                let bX = 0;
                let sX = 0;
                let sSy = 1;
                let sSx = 1;
                let bBrow = 0;
                let sBrow = 0;
                let bLeaf = 0;
                let sLeaf = 0;
                const nd = on("nod");
                if (nd)
                    bY = Math.abs(Math.sin(prog * Math.PI * 2)) * 9 * (1 - prog * 0.5) * bell(Math.min(1, prog * 1.15));
                const ln = on("lean");
                if (ln) {
                    bRot = bell(prog) * 4;
                    sRot = -bell(prog) * 4;
                }
                const hp = on("hop");
                if (hp) {
                    const j = jump(prog);
                    sY = -j.lift * 32;
                    sSy = 1 - j.sq;
                    sSx = 1 + j.sq * 0.6;
                    bBrow = j.air ? 0.5 : 0;
                }
                const lb = on("leafB");
                if (lb)
                    bLeaf = lb.sign * 10 * Math.exp(-3 * prog) * Math.sin(prog * 22);
                const ls = on("leafS");
                if (ls)
                    sLeaf = ls.sign * 12 * Math.exp(-3 * prog) * Math.sin(prog * 22);
                const br = on("brow");
                if (br)
                    bBrow = bell(prog) * 0.9;
                const sw = on("sway");
                if (sw) {
                    bX = Math.sin(prog * Math.PI * 2) * bell(Math.min(1, prog * 1.1)) * 10 * sw.sign;
                    sX = bX * 0.6;
                }
                const tl = on("tilt");
                if (tl)
                    bRot = bell(prog) * 5 * tl.sign;
                const q = speaking ? 0.4 : 1;
                fB.rot = damp(fB.rot, bRot * q, 0.12, dt);
                fS.rot = damp(fS.rot, sRot * q, 0.12, dt);
                fB.x = damp(fB.x, bX, 0.14, dt);
                fS.x = damp(fS.x, sX, 0.14, dt);
                fB.brow = damp(fB.brow, bBrow, 0.09, dt);
                fS.brow = damp(fS.brow, sBrow, 0.09, dt);
                fB.leaf = damp(fB.leaf, bLeaf, 0.04, dt);
                fS.leaf = damp(fS.leaf, sLeaf, 0.04, dt);
                fB.smile = damp(fB.smile, speakB ? 0 : 0.45, 0.2, dt);
                fS.smile = damp(fS.smile, speakS ? 0 : 0.45, 0.2, dt);
                // the talker's mouth moves; everyone else rests
                const talkWave = Math.abs(Math.sin(t * 7.8) * Math.sin(t * 2.9 + 1));
                bm = damp(bm, speakB ? 0.25 + 0.4 * talkWave : 0, 0.07, dt);
                sm = damp(sm, speakS ? 0.25 + 0.4 * talkWave : 0, 0.07, dt);
                // at rest: only a slow breath
                const breathB = Math.sin(t * 1.2) * 0.7;
                const breathS = Math.sin(t * 1.5 + 1) * 0.7;
                bp = {
                    x: fB.x,
                    y: breathB + bY + (speakB ? Math.sin(t * 9) * 1.8 : 0),
                    sy: 1 + breathB * 0.004,
                    rot: fB.rot + (speakB ? Math.sin(t * 5) * 1 : 0),
                    lookX: fB.lx,
                    lookY: fB.ly,
                    blink: blinkAmount(bb, t),
                    leaf: fB.leaf + (speakB ? Math.sin(t * 8) * 2.5 : 0),
                    brow: fB.brow,
                    mouth: bm,
                    smile: fB.smile,
                };
                sp = {
                    x: fS.x,
                    y: breathS + sY,
                    sy: sSy + breathS * 0.004,
                    sx: sSx,
                    rot: fS.rot + (speakS ? Math.sin(t * 5.5) * 1.2 : 0),
                    lookX: fS.lx,
                    lookY: fS.ly,
                    blink: blinkAmount(sb, t),
                    leaf: fS.leaf + (speakS ? Math.sin(t * 9) * 2.5 : 0),
                    brow: fS.brow,
                    mouth: sm,
                    smile: fS.smile,
                };
                tPrev = t;
            }
            else if (sc === "watch") {
                const u = (t % P) / P;
                const j = jump(u);
                const lift = j.lift * 105;
                bp = {
                    lookX: 0.85,
                    lookY: -clamp(j.lift) * 0.95,
                    blink: blinkAmount(bb, t),
                    y: u > 0.8 && u < 0.9 ? 4 : Math.sin(t * 2) * 1.5,
                    sy: u > 0.8 && u < 0.9 ? 0.985 : 1,
                    leaf: u > 0.8 ? Math.sin((u - 0.8) * 60) * 6 * (1 - (u - 0.8) / 0.2) : Math.sin(t * 1.5) * 1.5,
                    brow: j.air ? 0.8 : 0.15,
                    mouth: 0,
                };
                sp = { y: -lift, sy: 1 - j.sq, sx: 1 + j.sq * 0.6, lookX: -0.85, lookY: -0.2 + (j.air ? -0.3 : 0.4), blink: j.air ? 0 : blinkAmount(sb, t), mouth: 0, smile: j.air ? 1 : 0.3, leaf: j.air ? Math.sin(t * 18) * 8 : 0, rot: j.air ? Math.sin(u * 12) * 3 : 0 };
            }
            else if (sc === "listen") {
                const raw = clamp(levelRef.current?.() ?? 0);
                lvl = lerp(lvl, raw, raw > lvl ? 0.45 : 0.14);
                // springy follow so the jump feels weighty
                const target = lvl * sH * 0.36;
                smallV += (target - smallY) * 0.28;
                smallV *= 0.62;
                smallY += smallV;
                const stretch = clamp(smallV / 18, -0.15, 0.2);
                bp = {
                    lookX: 0.6 + Math.sin(t * 0.7) * 0.1,
                    lookY: -lvl * 0.4,
                    blink: blinkAmount(bb, t),
                    y: -lvl * 10 + Math.sin(t * 1.3) * 2,
                    sy: 1 + lvl * 0.012,
                    brow: 0.25 + lvl * 0.75,
                    leaf: Math.sin(t * 2.4) * (2 + lvl * 7),
                    mouth: 0,
                };
                sp = { y: -smallY, sy: 1 + stretch - (smallY < 4 ? lvl * 0.04 : 0), sx: 1 - stretch * 0.5, lookX: -0.7, lookY: -0.1, blink: blinkAmount(sb, t), mouth: clamp(lvl * 1.5), leaf: Math.sin(t * 14) * lvl * 14, rot: Math.sin(t * 9) * lvl * 4 };
            }
            else if (sc === "record") {
                const since = t - sceneSince.current.t;
                // The level is already smoothed once, by the recorder; the mouth only adds a very short ease, so it opens and
                // closes in step with the bars (see VoiceBars: same level, same curve).
                lvl = clamp(levelRef.current?.() ?? 0);
                arms = clamp((since - 0.05) / 0.35);
                // glance at the small one down in the bars, now and then at you
                let tx = 0;
                let ty = 0.15;
                const l = linkRef.current?.current;
                const r = bigWrap.current?.getBoundingClientRect();
                if (r && l?.ready && Math.sin(t * 0.5) < 0.75) {
                    const dx = l.x - (r.left + r.width * 0.5);
                    const dy = l.y - (r.top + r.height * 0.45);
                    const d = Math.hypot(dx, dy) || 1;
                    tx = dx / d;
                    ty = clamp(dy / d, -1, 1);
                }
                else if (!l?.ready) {
                    tx = 0.8;
                    ty = 0.2;
                }
                rl = { x: lerp(rl.x, tx, 0.12), y: lerp(rl.y, ty, 0.12) };
                rx = lerp(rx, 1, 0.08);
                // Silence: closed, smiling. Normal talking: a friendly open mouth. Only real shouting opens it wide.
                const talkAmt = lvl < 0.03 ? 0 : Math.pow(clamp(lvl * 1.3), 0.85) * 0.95;
                ms += (talkAmt - ms) * (1 - Math.exp(-dtF / 0.035));
                // talkEnv is a slow envelope ("is the person talking right now?") that drives the smile and the mic
                talkEnv = lerp(talkEnv, lvl > 0.12 ? 1 : 0, lvl > 0.12 ? 0.06 : 0.025);
                smile = lerp(smile, (1 - talkEnv) * 0.85, 0.05);
                // Talking: the mic comes in toward the mouth and sways with the voice. Pausing: it drifts back down and out.
                const near = talkEnv;
                const wander = (Math.sin(t * 1.7) * 4 + Math.sin(t * 2.9 + 1) * 3) * (0.35 + 0.65 * near);
                micT = {
                    x: lerp(micT.x, lerp(34, 8, near) + wander + Math.sin(t * 6) * lvl * 8, 0.12),
                    y: lerp(micT.y, lerp(26, 2, near) + Math.sin(t * 2.3 + 2) * 2.5 - lvl * 6 + Math.sin(t * 7.3) * lvl * 5, 0.12),
                    r: lerp(micT.r, lerp(18, 2, near) + Math.sin(t * 2.1) * 3 + Math.sin(t * 6.1) * lvl * 8, 0.12),
                };
                bp = {
                    y: Math.sin(t * 1.3) * 2.5 - lvl * 7,
                    sy: 1 + Math.sin(t * 1.3 + 1) * 0.008 + lvl * 0.012,
                    rot: Math.sin(t * 3.1) * lvl * 2,
                    lookX: rl.x,
                    lookY: rl.y,
                    blink: blinkAmount(bb, t),
                    leaf: Math.sin(t * 2.2) * (2 + lvl * 5) + Math.sin(t * 11) * lvl * 14,
                    brow: 0.1 + lvl * 0.7,
                    mouth: ms,
                    smile,
                    arms,
                    prop: micT.r,
                    propX: micT.x,
                    propY: micT.y,
                };
                sp = {};
            }
            else {
                // cheer
                const uB = (t % 0.95) / 0.95;
                const uS = ((t + 0.3) % 0.95) / 0.95;
                const jb = jump(uB);
                const js = jump(uS);
                bp = { y: -jb.lift * 70, sy: 1 - jb.sq * 0.8, sx: 1 + jb.sq * 0.5, lookX: 0, lookY: -0.3, blink: 0, mouth: 0, smile: 1, leaf: Math.sin(t * 16) * 9, brow: 0.8, rot: Math.sin(t * 8) * 2 };
                sp = { y: -js.lift * 105, sy: 1 - js.sq, sx: 1 + js.sq * 0.6, lookX: 0, lookY: -0.3, blink: 0, mouth: 0, smile: 1, leaf: Math.sin(t * 20) * 10, rot: Math.sin(t * 10) * 4 };
            }
            if (sc !== "record") {
                arms = lerp(arms, 0, 0.2);
                rx = lerp(rx, 0, 0.2);
                bp = { ...bp, arms };
            }
            if (bigWrap.current)
                bigWrap.current.style.transform = `translateX(${rx * ((dims.current.W - dims.current.bigW) / 2)}px)`;
            if (smallWrap.current)
                smallWrap.current.style.visibility = sc === "record" ? "hidden" : "visible";
            big.current?.apply(bp);
            small.current?.apply(sp);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, []);
    const figma = useTangiLook(look).art === "figma";
    const { W, bigW, smallH, smallW, smallLeft } = usePairLayout(height, look);
    dims.current = { W, bigW };
    // The microphone drawing is taller than the plain one (the mic hangs below the body), so it sits a bit lower.
    // With a custom look the mic one is the plain big tangerine plus arms, so it keeps the plain size and place.
    const micArt = mic && !figma && !micOnBig({ outline, leafOutline, veins, dots });
    const bigH = micArt ? height * (435 / 403) : height;
    const bigDrop = micArt ? -height * (30 / 403) : 0;
    const bigKind = mic ? "mic" : "big";
    if (only === "small") {
        return (_jsx("div", { ref: root, className: className, style: { position: "relative", width: smallW, height: smallH }, children: _jsx(Tangi, { ref: small, kind: "small", height: smallH, outline: outline, leafOutline: leafOutline, veins: veins, dots: dots, look: look }) }));
    }
    if (only === "big") {
        return (_jsx("div", { ref: root, className: className, style: { position: "relative", width: bigW, height }, children: _jsx(Tangi, { ref: big, kind: bigKind, height: bigH, outline: outline, leafOutline: leafOutline, veins: veins, dots: dots, look: look }) }));
    }
    if (fruit) {
        // Fruit pictures are square and fill their box, so they are drawn a little smaller than the tangerines.
        const fb = height * 0.92;
        const fs = smallH * 0.92;
        return (_jsxs("div", { ref: root, className: className, style: { position: "relative", width: W, height }, children: [_jsx("div", { ref: bigWrap, style: { position: "absolute", bottom: 0, left: 0 }, children: _jsx(FruitRig, { ref: big, src: fruit, height: fb, units: 403 }) }), _jsx("div", { ref: smallWrap, style: { position: "absolute", bottom: 0, left: W - fs }, children: _jsx(FruitRig, { ref: small, src: fruit, height: fs, units: 325 }) })] }));
    }
    return (_jsxs("div", { ref: root, className: className, style: { position: "relative", width: W, height }, children: [_jsx("div", { ref: bigWrap, style: { position: "absolute", left: 0, bottom: bigDrop }, children: _jsx(Tangi, { ref: big, kind: bigKind, height: bigH, outline: outline, leafOutline: leafOutline, veins: veins, dots: dots, look: look }) }), _jsx("div", { ref: smallWrap, style: { position: "absolute", bottom: 0, left: smallLeft }, children: _jsx(Tangi, { ref: small, kind: "small", height: smallH, outline: outline, leafOutline: leafOutline, veins: veins, dots: dots, look: look }) })] }));
}
