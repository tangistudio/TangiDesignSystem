import { useId, type CSSProperties } from "react";

// Empty-state doodles ("A cleaner hand", Figma I95Ts0EzCnx3xOz7654BhP 429:1351). Lines are ink; leaves, sparkles and notes
// are the brand tangerine #FF9043, accent-bright (set --tg-art-accent to change it). The ink follows light and dark. Each has its own height so all three draw lines of the same thickness.

type ArtProps = { height?: number; className?: string; style?: CSSProperties };

// One 9 s loop, a little story of "I moved it and now I'm happy". The box starts solid on the right with three text
// lines on the left. Tangi taps it and it turns dashed (being moved), then it glides to the left while the lines glide
// to the right. There it draws itself solid again, Tangi swishes, the sparkle pops into the box, three small sparkles
// pop in around the page, Tangi hops with a big smile and the leaf flutters. Then it all fades and starts again. The
// still pose (reduced motion) is the happy end: solid box on the left with its sparkle, lines on the right. The box
// keeps the same 6 px inset from the card's edge on either side. The mouth bends with CSS `d`; elsewhere it stretches.
const E = "animation-timing-function:cubic-bezier(.45,0,.55,1)";
const WAND_CSS = `.tg-wand *{transform-box:fill-box;transform-origin:center}
.tg-wand .w,.tg-wand .j,.tg-wand .f,.tg-wand .b,.tg-wand .l{transform-box:view-box}
.tg-wand .w{transform-origin:40px 58px;animation:tg-wand-wave 9s infinite}
.tg-wand .j{transform-origin:16px 85px;animation:tg-wand-hop 9s infinite}
.tg-wand .f{transform-origin:17px 50px;animation:tg-wand-leaf 9s infinite}
.tg-wand .s{animation:tg-wand-spark 9s infinite}
.tg-wand .b{animation:tg-wand-box 9s infinite}
.tg-wand .l{animation:tg-wand-lines 9s infinite}
.tg-wand .q{opacity:0;animation:tg-wand-dash 9s infinite}
.tg-wand .r{stroke-dasharray:1 1;animation:tg-wand-solid 9s infinite}
.tg-wand .e{animation:tg-wand-blink 9s infinite}
.tg-wand .m{animation:tg-wand-mouth 9s infinite}
.tg-wand .o{opacity:0;animation:tg-wand-pop 9s infinite}
@keyframes tg-wand-box{0%{opacity:0;transform:translateX(17px)}6%,22%{opacity:1;transform:translateX(17px);${E}}42%,86%{opacity:1;transform:none}92%,100%{opacity:0;transform:none}}
@keyframes tg-wand-lines{0%{opacity:0;transform:translateX(-29.7px)}6%,22%{opacity:1;transform:translateX(-29.7px);${E}}26%{opacity:0;${E}}38%{opacity:0;${E}}42%,86%{opacity:1;transform:none}92%,100%{opacity:0;transform:none}}
@keyframes tg-wand-dash{0%,10%{opacity:0;${E}}18%,42%{opacity:1;${E}}50%,100%{opacity:0}}
@keyframes tg-wand-solid{0%,10%{opacity:1;stroke-dashoffset:0;${E}}17.9%{opacity:1;stroke-dashoffset:-1}18%,42%{opacity:0;stroke-dashoffset:-1}42.1%{opacity:1;stroke-dashoffset:-1;${E}}50%,100%{opacity:1;stroke-dashoffset:0}}
@keyframes tg-wand-wave{0%,6%,100%{transform:none;${E}}11%{transform:rotate(4deg);${E}}17%,22%{transform:none;${E}}32%{transform:rotate(-3deg);${E}}42%,46%{transform:rotate(-5deg);${E}}52%{transform:rotate(-9deg);animation-timing-function:cubic-bezier(.5,0,.2,1)}57%{transform:rotate(6deg);${E}}64%{transform:rotate(2deg);${E}}72%{transform:none}}
@keyframes tg-wand-spark{0%,52%{opacity:0;transform:scale(.2);animation-timing-function:cubic-bezier(.2,.8,.3,1.2)}58%{opacity:1;transform:scale(1.3) rotate(25deg);${E}}65%{opacity:1;transform:scale(.95) rotate(10deg);${E}}72%,86%{opacity:1;transform:none;${E}}92%,100%{opacity:0;transform:scale(.5) rotate(-12deg)}}
@keyframes tg-wand-pop{0%,54%{opacity:0;transform:scale(.3);animation-timing-function:cubic-bezier(.2,.8,.3,1.2)}61%{opacity:1;transform:translate(calc(var(--x)*.4),calc(var(--y)*.4)) scale(1.1) rotate(20deg);${E}}70%{opacity:1;transform:translate(calc(var(--x)*.75),calc(var(--y)*.75)) scale(.95) rotate(36deg);${E}}78%,100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.4) rotate(56deg)}}
@keyframes tg-wand-hop{0%,55%,100%{transform:none;animation-timing-function:cubic-bezier(.3,0,.4,1)}61%{transform:translateY(-3.2px) scale(.98,1.03);animation-timing-function:cubic-bezier(.6,0,.8,.6)}67%{transform:scale(1.04,.96);${E}}72%{transform:translateY(-1px);${E}}77%{transform:none}}
@keyframes tg-wand-leaf{0%,22%,40%,56%,80%,100%{transform:none;${E}}28%{transform:rotate(-6deg);${E}}35%{transform:rotate(3deg);${E}}62%{transform:rotate(-16deg);${E}}69%{transform:rotate(8deg);${E}}75%{transform:rotate(-3deg);${E}}}
@keyframes tg-wand-blink{0%,30%,34%,100%{transform:none;${E}}32%{transform:scaleY(.1);${E}}}
@keyframes tg-wand-mouth{0%,55%,80%,100%{d:path("M16.5552 65.657C18.1352 67.457 20.4052 66.817 21.4852 64.497");${E}}61%,74%{d:path("M16.25 65.05C17.95 68 20.75 67.65 21.75 63.85");${E}}}
@keyframes tg-wand-grin{0%,55%,80%,100%{transform:none;${E}}61%,74%{transform:scale(1.15,1.3);${E}}}
@supports not (d:path("M0 0")){.tg-wand .m{animation-name:tg-wand-grin}}
@media (prefers-reduced-motion:reduce){.tg-wand *{animation:none!important}}`;
/** Tangi Tweak: no tweaks yet. Tangi waves a wand over a page. Figma SlIaZUKhlYWOgw83RZSyzQ, 103:79. Animated in CSS. */
export function WandPageArt({ height = 88, className, style }: ArtProps) {
  // The viewBox is widened by 10 on each side, so the sparkles around the page never clip and the drawing keeps its size and centre.
  return (
    <svg aria-hidden="true" viewBox="-10 0 108 88" width={(height * 108) / 88} height={height} className={className ? `tg-wand ${className}` : "tg-wand"} style={{ flexShrink: 0, ...style }} fill="none" strokeWidth={Math.max(88 / 36, 132 / height)} strokeLinecap="round" strokeLinejoin="round">
      <style>{WAND_CSS}</style>
      <g transform="translate(0.88 4.55)" stroke="var(--tangi-ink)">
        <path d="M39.8652 47.497C39.1152 47.487 37.3752 47.467 36.6252 47.447C33.5852 47.447 31.1252 44.987 31.1252 41.947C31.4252 30.277 31.4252 18.617 31.1252 6.947C31.1252 3.907 33.5852 1.447 36.6252 1.447C50.6252 1.147 64.6252 1.147 78.6252 1.447C81.6652 1.447 84.1252 3.907 84.1252 6.947C83.7252 18.617 83.7252 30.277 84.1252 41.947C84.1252 44.987 81.6652 47.447 78.6252 47.447C67.7652 47.717 56.2486 47.777 45.3886 47.627M31.1252 9.447C48.7852 9.827 66.4552 9.967 84.1252 9.847M54.1252 39.7803C63.4552 40.0503 67.7952 40.1103 77.1252 39.9803M36.1252 5.447H36.3252M40.5252 5.347H40.7252" />
        <g className="l">
          <path d="M66.7919 17.947C70.7919 18.217 73.4586 18.277 77.4586 18.147" />
          <path d="M66.7919 23.947C69.7919 24.217 71.4586 24.277 74.4586 24.147" />
          <path d="M66.7919 29.947C70.2919 30.217 72.7919 30.277 76.2919 30.147" />
        </g>
        <g className="b">
          <path className="q" d="M41.6252 33.1136H41.5002M56.4585 33.1136H56.6252M41.2502 33.1136H41.1252C40.5828 33.1136 40.0657 33.0057 39.5941 32.8101M37.4287 30.6448C37.2331 30.1731 37.1252 29.656 37.1252 29.1136V26.5303M37.1252 21.3636V18.7803C37.1252 18.2379 37.2331 17.7207 37.4287 17.2491M39.5941 15.0838C40.0657 14.8882 40.5828 14.7803 41.1252 14.7803H43.1252M47.1252 14.7803H51.1252M55.1252 14.7803H57.1252C57.6676 14.7803 58.1847 14.8882 58.6564 15.0838M60.8217 17.2491C61.0173 17.7207 61.1252 18.2379 61.1252 18.7803V21.3636M61.1252 26.5303V29.1136C61.1252 29.656 61.0173 30.1731 60.8217 30.6448M58.6564 32.8101C58.1847 33.0057 57.6676 33.1136 57.1252 33.1136H56.9585" />
          <path className="r" pathLength={1} d="M41.1252 14.7803H57.1252C59.3352 14.7803 61.1252 16.5703 61.1252 18.7803V29.1136C61.1252 31.3236 59.3352 33.1136 57.1252 33.1136H41.1252C38.9152 33.1136 37.1252 31.3236 37.1252 29.1136V18.7803C37.1252 16.5703 38.9152 14.7803 41.1252 14.7803Z" />
        </g>
      </g>
      {/* Tangi, the wand and the leaf hop together; the wand pivots at Tangi's hand. */}
      <g className="j">
        <g transform="translate(0.88 4.55)" stroke="var(--tangi-ink)">
          <path d="M30.0285 60.7802C30.1385 61.3302 30.786 62.4468 30.9585 64.907C31.5085 72.747 25.1652 79.277 17.0952 79.837C9.02522 80.397 1.79522 74.797 1.25522 66.987C0.705219 59.177 7.12522 52.677 15.1552 52.117C20.7952 51.717 27.5285 54.78 30.0285 60.7802Z" />
          <path d="M30.0952 60.817C33.7919 60.1135 34.1252 54.1135 38.7919 53.4468" />
          <path d="M16.3252 51.877C17.8852 49.287 18.5552 47.047 18.7552 45.707" />
          <path className="e" d="M14.8252 62.177H15.0152" />
          <path className="e" d="M23.2252 60.437H23.4252" />
          <path className="m" d="M16.5552 65.657C18.1352 67.457 20.4052 66.817 21.4852 64.497" />
        </g>
        <g className="w" stroke="var(--tangi-ink)">
          <path transform="translate(0.88 4.55)" d="M40.1217 60.2887C38.9998 59.9897 37.9191 59.5736 36.8849 59.0384M35.771 67.4055C36.6185 67.7374 37.566 67.3051 37.8839 66.4505C41.6994 55.9172 45.5687 45.4006 49.4793 34.8992C49.6677 34.3801 49.4103 33.7992 48.8916 33.6014C48.5538 33.5248 48.2342 33.3995 47.9328 33.2255C47.414 33.0277 46.8383 33.2836 46.6374 33.8013C42.6371 44.2689 38.5917 54.7106 34.4997 65.1391C34.1694 65.9923 34.5934 66.9522 35.4409 67.284C35.5685 67.2741 35.6798 67.3181 35.771 67.4055Z" />
        </g>
        <g className="f" stroke="var(--tg-art-accent, var(--tangi-accent-bright))">
          <path transform="translate(5.11 22.44)" d="M11.702 32.0921C10.552 26.8921 5.152 25.6622 1.222 27.1322C3.202 30.9422 7.102 32.7221 11.702 32.0921Z" />
        </g>
      </g>
      <g stroke="var(--tg-art-accent, var(--tangi-accent-bright))">
        <g transform="translate(5.11 22.44)">
          <path className="s" d="M44.722 1.222C46.272 4.83867 46.272 4.83867 49.8887 6.38867C46.272 7.93867 46.272 7.93867 44.722 11.5553C43.172 7.93867 43.172 7.93867 39.5553 6.38867C43.172 4.83867 43.172 4.83867 44.722 1.222Z" />
        </g>
        <path className="o" style={{ animationDelay: "0s", "--x": "-2px", "--y": "-2px" } as CSSProperties} d="M22 9.4C23.38 12.62 23.38 12.62 26.6 14C23.38 15.38 23.38 15.38 22 18.6C20.62 15.38 20.62 15.38 17.4 14C20.62 12.62 20.62 12.62 22 9.4Z" />
        <path className="o" style={{ animationDelay: "0.25s", "--x": "2px", "--y": "-1px" } as CSSProperties} d="M92 23.8C93.26 26.74 93.26 26.74 96.2 28C93.26 29.26 93.26 29.26 92 32.2C90.74 29.26 90.74 29.26 87.8 28C90.74 26.74 90.74 26.74 92 23.8Z" />
        <path className="o" style={{ animationDelay: "0.5s", "--x": "2px", "--y": "2px" } as CSSProperties} d="M89 54C90.2 56.8 90.2 56.8 93 58C90.2 59.2 90.2 59.2 89 62C87.8 59.2 87.8 59.2 85 58C87.8 56.8 87.8 56.8 89 54Z" />
      </g>
    </svg>
  );
}

// One slow 6 s breath: Tangi swells from the bottom and droops a little, so the stem and leaf ride along. Each breath the z's fade in one
// after the other near their drawn spots, float a little up and away, then fade. Every 12 s Tangi's head slowly nods
// to one side and back, and the leaf sways once.
const SLEEP_CSS = `.tg-sleep *{transform-box:view-box}
.tg-sleep .n{transform-origin:42.6px 76px;animation:tg-sleep-nod 12s infinite}
.tg-sleep .b{transform-origin:42.6px 76px;animation:tg-sleep-breath 6s infinite}
.tg-sleep .l{transform-origin:41px 28px;animation:tg-sleep-leaf 12s 2.4s infinite}
.tg-sleep .z{transform-box:fill-box;transform-origin:center;animation:tg-sleep-z 6s -1.44s linear infinite}
.tg-sleep .z+.z{animation-delay:0s}
@keyframes tg-sleep-breath{0%,100%{transform:none;animation-timing-function:cubic-bezier(.4,0,.6,1)}42%{transform:translateY(-.6px) rotate(-1.6deg) scale(1.045,1.08);animation-timing-function:cubic-bezier(.35,0,.65,1)}}
@keyframes tg-sleep-nod{0%,36%,70%,100%{transform:none;animation-timing-function:cubic-bezier(.45,0,.55,1)}48%{transform:rotate(4deg) translateY(.4px);animation-timing-function:cubic-bezier(.45,0,.55,1)}60%{transform:rotate(4.6deg) translateY(.5px);animation-timing-function:cubic-bezier(.45,0,.55,1)}}
@keyframes tg-sleep-leaf{0%,62%,100%{transform:none;animation-timing-function:cubic-bezier(.45,0,.55,1)}72%{transform:rotate(-9deg);animation-timing-function:cubic-bezier(.45,0,.55,1)}82%{transform:rotate(4deg);animation-timing-function:cubic-bezier(.45,0,.55,1)}90%{transform:rotate(-1.5deg);animation-timing-function:cubic-bezier(.45,0,.55,1)}}
@keyframes tg-sleep-z{0%{opacity:0;transform:translate(-.55px,.83px) scale(.9)}20%{opacity:1;transform:none}60%{opacity:1}90%,100%{opacity:0;transform:translate(1.9px,-2.9px) scale(1.12)}}
@media (prefers-reduced-motion:reduce){.tg-sleep *{animation:none!important}}`;

/** Tangi Tweak: can't reach the extension. Tangi is asleep. Figma SlIaZUKhlYWOgw83RZSyzQ, 122:285. Animated in CSS. */
export function AsleepArt({ height = 88, className, style }: ArtProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 88 88" width={height} height={height} className={className ? `tg-sleep ${className}` : "tg-sleep"} style={{ flexShrink: 0, ...style }} fill="none" strokeWidth={Math.max(2.44, 132 / height)} strokeLinecap="round" strokeLinejoin="round">
      <style>{SLEEP_CSS}</style>
      <g className="n">
        <g className="b">
          <g transform="translate(17.65 19.8)" stroke="var(--tangi-ink)">
            <path d="M23.004 11.45C25.054 7.06 25.744 3.39 25.834 1.22M20.574 27.75C21.644 28.76 23.224 28.51 23.894 27.24M33.644 23.56C34.714 24.57 36.304 24.32 36.974 23.05M25.674 33.34C28.484 35.94 31.994 34.54 33.324 30.66M46.294 23.32C46.564 24.18 47.784 25.85 48.464 29.73C50.654 42.12 41.654 53.57 28.904 55.81C16.154 58.05 3.714 50.35 1.544 38.01C-0.636 25.67 8.494 14.26 21.184 12.02C30.084 10.44 41.314 14.19 46.294 23.32Z" />
          </g>
          <g className="l">
            <path transform="translate(22.28 16.97)" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" d="M18.72 11.0335C16.02 2.9435 7.23 1.8935 1.22 4.8935C5.01 10.6235 11.51 12.8035 18.72 11.0335Z" />
          </g>
      </g>
      </g>
      <g transform="translate(22.28 16.97)" stroke="var(--tg-art-accent, var(--tangi-accent-bright))">
        <path className="z" d="M38.92 9.8925C40.74 9.5825 42.56 9.5825 44.12 9.8925L38.92 15.0925C40.74 14.7825 42.56 14.7825 44.12 15.0925" />
        <path className="z" d="M46.42 1.3925C47.75 1.1625 49.08 1.1625 50.22 1.3925L46.42 5.1925C47.75 4.9625 49.08 4.9625 50.22 5.1925" />
      </g>
    </svg>
  );
}

/** Tangi Tweak: the first tweak. Figma SlIaZUKhlYWOgw83RZSyzQ, 90:93. */
export function PeelStickerArt({ height = 88, className, style }: ArtProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 88 88" width={height} height={height} className={className} style={{ flexShrink: 0, ...style }} fill="none" strokeWidth={Math.max(88 / 36, 132 / height)} strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(6.98 9.42)" stroke="var(--tangi-ink)">
        <path d="M7.63896 1.61306C27.1917 0.97139 46.7536 1.22806 66.3063 1.61306C70.5841 1.61306 72.723 3.75198 72.723 8.0298C72.2647 25.7492 72.448 43.4777 72.723 61.1971C72.723 65.4749 70.5841 67.6138 66.3063 67.6138C46.7536 68.1638 27.1917 67.9438 7.63896 67.6138C3.36114 67.6138 1.22222 65.4749 1.22222 61.1971C1.77223 43.4777 1.55223 25.7492 1.22222 8.0298C1.22222 3.75198 3.36114 1.61306 7.63896 1.61306Z" />
        <path d="M1.31389 13.9882C23.2225 13.1632 48.5931 13.4816 72.5184 14.5817M7.63896 7.84647H7.64813M14.0557 7.66313H14.0649" />
        <g className="tg-peel-card" stroke="var(--tangi-accent-bright)">
          <path d="M43.3894 61.1971C32.3892 61.6554 23.2225 61.5638 15.8891 61.1971C12.2223 61.0749 10.4196 59.2415 10.4807 55.697C10.114 46.5302 10.2057 38.2801 10.389 31.8634C10.5112 28.3189 12.3446 26.4856 15.8891 26.3633C28.7225 25.905 41.556 25.9967 50.7228 26.455C54.3895 26.6383 56.2229 28.4411 56.2229 31.8634C56.4979 37.3635 56.4062 42.8635 56.2229 48.3636" />
          <path d="M56.2229 48.3636C52.0978 47.9969 47.5144 47.9053 44.8561 48.1803C43.756 48.3025 43.2366 48.9747 43.2977 50.197C43.206 53.8637 43.3894 57.5304 43.3894 61.1971C47.0561 57.072 51.6395 52.7637 56.2229 48.3636Z" />
          <path d="M17.5391 46.8969C19.5558 43.5969 21.3891 40.6635 23.2225 37.9135C25.0558 40.6635 26.8892 43.5969 28.9059 46.7136C25.0558 47.0803 21.3891 47.0803 17.5391 46.8969ZM33.3059 39.1968C38.1918 38.8302 43.0869 38.9768 47.9728 39.1968M33.3059 46.0719C35.4418 45.8611 37.5776 45.8977 39.7227 45.9802" />
        </g>
      </g>
      <g stroke="var(--tangi-accent-bright)">
        <path className="tg-peel-light" transform="translate(59.6 27.47)" d="M1.22241 8.30804C1.49742 6.65802 1.95575 5.37467 2.6891 4.27466M2.6891 4.27466C5.52157 0.0260078 10.4014 1.02596 12.7725 2.4413C10.0225 5.008 6.17247 5.74134 2.6891 4.27466Z" />
        <path className="tg-peel-dark" transform="translate(59.6 27.38)" d="M1.22241 8.39493C1.49742 6.74491 1.95575 5.46157 2.6891 4.36155M2.6891 4.36155C5.28589 0.466145 9.90137 0.613075 12.7725 2.5282C10.0225 5.09489 6.17247 5.82824 2.6891 4.36155Z" />
      </g>
    </svg>
  );
}

// The back rim is drawn with two round ends that stay a little away from Tangi and close smoothly once Tangi is
// inside (the gap follows Tangi's outline, stem and leaf frame by frame).
// 9 s: Tangi peeks out of the jar, the leaf sways and Tangi blinks. Then Tangi sinks behind the jar's front, waits
// about 2 s and pops back up, with a twinkle and a little hop of the lid. The resting pose is the approved drawing.
const JAR_CSS = `.tg-jar *{transform-box:view-box}
.tg-jar .h{animation:tg-jar-peek 9s infinite}
.tg-jar .c{animation:tg-jar-clip 9s ease-in-out infinite}
.tg-jar .r{stroke-dasharray:1.2 97.6 100;animation:tg-jar-rim 9s linear infinite}
.tg-jar .f{transform-origin:32px 8.7px;animation:tg-jar-leaf 9s ease-in-out infinite}
.tg-jar .k{transform-origin:4.3px 15.9px;animation:tg-jar-lid 9s ease-in-out infinite}
.tg-jar .e,.tg-jar .s{transform-box:fill-box;transform-origin:center}
.tg-jar .e{animation:tg-jar-blink 9s infinite}
.tg-jar .s{animation:tg-jar-spark 9s ease-in-out infinite}
@keyframes tg-jar-peek{0%,42%{transform:none;animation-timing-function:cubic-bezier(.5,0,.75,0)}56%,76%{transform:translateY(30px);animation-timing-function:cubic-bezier(.2,.7,.3,1)}89%{transform:translateY(-1.2px);animation-timing-function:cubic-bezier(.45,0,.55,1)}96%,100%{transform:none}}
@keyframes tg-jar-rim{0%,96%,100%{stroke-dasharray:1.2 97.6 100}46%{stroke-dasharray:1.5 97.1 100}48.5%{stroke-dasharray:2.7 94.8 100}50%{stroke-dasharray:5 90.3 100}51%{stroke-dasharray:8.4 84 100}51.5%{stroke-dasharray:11.1 78.8 100}52%{stroke-dasharray:15.2 71.2 100}52.5%{stroke-dasharray:21.7 63.5 100}53%{stroke-dasharray:30.8 61.3 100}53.5%{stroke-dasharray:26.2 71.6 100}54%{stroke-dasharray:25.5 74.5 100}54.5%{stroke-dasharray:32.8 67.2 100}55%{stroke-dasharray:80 4.3 100}55.5%{stroke-dasharray:82.2 0 100}76.5%{stroke-dasharray:82.5 0 100}77%{stroke-dasharray:72.2 20.5 100}77.5%{stroke-dasharray:29.2 70.8 100}78%{stroke-dasharray:25.2 74.8 100}78.5%{stroke-dasharray:28.5 66.3 100}79%{stroke-dasharray:24.5 63 100}79.5%{stroke-dasharray:16.2 69.3 100}80%{stroke-dasharray:11.4 78.3 100}80.5%{stroke-dasharray:8.3 84.1 100}81.5%{stroke-dasharray:4.7 91 100}83%{stroke-dasharray:2.2 95.7 100}86%{stroke-dasharray:0.6 98.8 100}89%{stroke-dasharray:0.3 99.3 100}}
@keyframes tg-jar-clip{0%,42%,94%,100%{transform:none}47%,87%{transform:translateY(-2.9px)}}
@keyframes tg-jar-leaf{0%,6%,35%,86%,100%{transform:none}14%{transform:rotate(-12deg)}22%{transform:rotate(6deg)}29%{transform:rotate(-2deg)}93%{transform:rotate(-8deg)}}
@keyframes tg-jar-blink{0%,31%,35%,100%{transform:none}33%{transform:scaleY(.1)}}
@keyframes tg-jar-spark{0%,85%,100%{transform:none}91%{transform:scale(1.25) rotate(15deg)}96%{transform:scale(.95) rotate(4deg)}}
@keyframes tg-jar-lid{0%,83%,100%{transform:none}88%{transform:rotate(-7deg)}94%{transform:rotate(2deg)}}
@media (prefers-reduced-motion:reduce){.tg-jar *{animation:none!important}}`;

/** Your clips: no clips yet. Tangi peeks out of the clip jar. Default 100 px tall. Animated in CSS. */
export function ClipJarArt({ height = 100, className, style }: ArtProps) {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg viewBox="0 0 61 74" height={height} className={className ? `tg-jar ${className}` : "tg-jar"} style={{ width: "auto", flexShrink: 0, ...style }} overflow="visible" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <style>{JAR_CSS}</style>
      <defs>
        {/* Tangi hides behind the jar's front rim. While Tangi moves, the edge lifts above the front rim's stroke so the head
            never runs into it. */}
        <clipPath id={`${id}c`}><path className="c" d="M-6 -12H67V26.81H58.76C39.62 29.45 22.79 29.45 8.27 26.81H-6Z" /></clipPath>
      </defs>
      <g stroke="var(--tangi-ink, #2B211A)" strokeWidth={2.673}>
        <path d="M8.26594 26.8088C7.27594 39.6788 9.25594 57.4988 12.2259 66.4088C12.8859 69.7088 15.8559 71.6888 21.1359 72.3488C32.3559 73.0088 42.2559 72.0188 50.8359 69.3788C53.4759 68.0588 55.1259 65.4188 55.7859 61.4588L58.7559 26.8088M8.26594 26.8088C22.7859 29.4488 39.6159 29.4488 58.7559 26.8088M8.26594 26.8088C6.94594 22.8488 9.25594 20.5388 15.1959 19.8788M58.7559 26.8088C60.0759 22.8488 57.1059 20.5388 49.8459 19.8788" />
        <path className="r" pathLength={100} d="M15.1959 19.8788C25.9 18.7 38.96 18.89 49.8459 19.8788" />
        <g className="k"><path d="M1.33594 10.9688C8.59594 6.34883 15.1959 3.70883 21.1359 3.04883C23.1159 3.70883 24.1059 5.35883 24.1059 7.99883C17.5059 9.31883 10.9059 11.9588 4.30594 15.9188L1.33594 10.9688Z" /></g>
        <g clipPath={`url(#${id}c)`}>
          <g className="h">
            <path d="M19.1559 27.7988C18.1659 18.8888 23.1159 11.9588 32.0259 10.9688C39.9459 9.97883 46.8759 16.9088 45.8859 27.7988M31.0359 10.9688C31.0359 8.32883 30.0459 6.01883 28.0659 4.03883M29.0559 22.8488C31.0359 24.1688 33.0159 24.1688 34.9959 22.8488" />
            <path className="e" d="M27.0759 19.8788H27.3234" />
            <path className="e" d="M36.9759 19.8788H37.2234" />
            <path className="f" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" d="M32.0273 8.72852C36.6473 2.12852 40.9355 0.0779422 46.8755 2.05794C44.2355 6.67794 39.9473 8.72852 32.0273 8.72852Z" />
          </g>
        </g>
      </g>
      <path className="s" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" strokeWidth={2.673} d="M33.0155 38.6879C33.6755 43.9679 36.6455 46.9379 41.9255 47.5979C36.6455 48.2579 33.6755 51.2279 33.0155 56.5079C32.3555 51.2279 29.3855 48.2579 24.1055 47.5979C29.3855 46.9379 32.3555 43.9679 33.0155 38.6879Z" />
    </svg>
  );
}

// 7 s: the two tangerines take turns singing into the mic. Each leans in with a little bop, opens its smile wider and
// lets a small note float up in one smooth rise and shrink away, while its leaf sways. They blink on their own. The notes are hidden at rest.
// The mouths bend with CSS `d`; where that isn't supported they stretch a little instead.
const DUO_CSS = `.tg-duo *{transform-box:view-box}
.tg-duo .a{transform-origin:17px 45px;animation:tg-duo-a 7s infinite}
.tg-duo .b{transform-origin:68px 44px;animation:tg-duo-b 7s infinite}
.tg-duo .f{transform-origin:15.5px 8.2px;animation:tg-duo-fa 7s ease-in-out infinite}
.tg-duo .g{transform-origin:70.4px 6.7px;animation:tg-duo-fb 7s ease-in-out infinite}
.tg-duo .e,.tg-duo .m,.tg-duo .o{transform-box:fill-box;transform-origin:center}
.tg-duo .e{animation:tg-duo-blink 7s infinite}
.tg-duo .b .e{animation-delay:-2s}
.tg-duo .m{transform-origin:top;animation:tg-duo-ma 7s ease-in-out infinite}
.tg-duo .b .m{animation-name:tg-duo-mb;animation-delay:-3.08s}
.tg-duo .o{scale:0;animation:tg-duo-rise 7s infinite,tg-duo-size 7s infinite}
.tg-duo .p{--dx:1.6px;--r:-1;animation-name:tg-duo-rise,tg-duo-size;animation-delay:-3.08s}
@keyframes tg-duo-a{0%,8%,42%,100%{transform:none;animation-timing-function:cubic-bezier(.45,0,.55,1)}16%,26%{transform:rotate(5deg) translateY(-1.4px);animation-timing-function:cubic-bezier(.45,0,.55,1)}21%,31%{transform:rotate(4deg) translateY(-.2px);animation-timing-function:cubic-bezier(.45,0,.55,1)}36%{transform:rotate(4.5deg) translateY(-.8px);animation-timing-function:cubic-bezier(.45,0,.55,1)}}
@keyframes tg-duo-b{0%,52%,86%,100%{transform:none;animation-timing-function:cubic-bezier(.45,0,.55,1)}60%,70%{transform:rotate(-5deg) translateY(-1.4px);animation-timing-function:cubic-bezier(.45,0,.55,1)}65%,75%{transform:rotate(-4deg) translateY(-.2px);animation-timing-function:cubic-bezier(.45,0,.55,1)}80%{transform:rotate(-4.5deg) translateY(-.8px);animation-timing-function:cubic-bezier(.45,0,.55,1)}}
@keyframes tg-duo-fa{0%,14%,42%,100%{transform:none}22%{transform:rotate(-12deg)}30%{transform:rotate(5deg)}36%{transform:rotate(-2deg)}}
@keyframes tg-duo-fb{0%,58%,86%,100%{transform:none}66%{transform:rotate(12deg)}74%{transform:rotate(-5deg)}80%{transform:rotate(2deg)}}
@keyframes tg-duo-blink{0%,45%,49%,100%{transform:none}47%{transform:scaleY(.1)}}
@keyframes tg-duo-ma{0%,10%,40%,100%{d:path("M14.051 32.1685C15.4414 35.1992 20.4414 34.6992 21.331 32.1685")}17%,33%{d:path("M14.051 32.1685C15.2 36.9 20.6 36.5 21.331 32.1685")}}
@keyframes tg-duo-mb{0%,10%,40%,100%{d:path("M65.011 30.3485C67.4377 32.7752 69.8643 32.4718 72.291 29.4385")}17%,33%{d:path("M65.011 30.3485C66.6 34.6 70.9 34.6 72.291 29.4385")}}
@keyframes tg-duo-grin{0%,10%,40%,100%{transform:none}17%,33%{transform:scale(1.05,1.45)}}
@keyframes tg-duo-rise{0%,15%{translate:0 0;rotate:calc(var(--r,1)*-8deg);animation-timing-function:cubic-bezier(.3,.5,.4,1)}46%,100%{translate:var(--dx,.4px) -10px;rotate:calc(var(--r,1)*8deg)}}
@keyframes tg-duo-size{0%,15%{scale:0;animation-timing-function:cubic-bezier(.2,.7,.4,1)}23%{scale:1;animation-timing-function:cubic-bezier(.5,0,.6,1)}46%,100%{scale:0}}
@supports not (d:path("M0 0")){.tg-duo .m,.tg-duo .b .m{animation-name:tg-duo-grin}}
@media (prefers-reduced-motion:reduce){.tg-duo *{animation:none!important}}`;

/** Voices: no voices yet. Two tangerines take turns singing into one mic. Default 77 px tall. Animated in CSS. */
export function TwoTangerinesMicArt({ height = 77, className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 87 47" height={height} className={className ? `tg-duo ${className}` : "tg-duo"} style={{ width: "auto", flexShrink: 0, ...style }} overflow="visible" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <style>{DUO_CSS}</style>
      <g stroke="var(--tangi-ink, #2B211A)" strokeWidth={2.457}>
        <path d="M32.251 18.5185C32.251 33.0785 52.271 33.0785 52.271 18.5185M42.261 30.3485V41.2685M36.801 41.2685H47.721M36.801 7.59852C36.801 0.318516 46.811 -0.591484 47.721 7.59852V18.5185C47.721 25.7985 36.801 25.7985 36.801 18.5185V7.59852Z" />
        <g className="a">
          <path d="M27.701 13.9685C20.421 9.41852 11.321 11.2385 5.86101 16.6985C-1.41899 23.9785 0.401007 36.7185 7.68101 42.1785C14.961 48.5485 26.791 45.8185 32.251 38.5385M14.9414 11.7885C14.9414 8.14852 14.051 5.77852 12.231 3.95852" />
          <path className="m" d="M14.051 32.1685C15.4414 35.1992 20.4414 34.6992 21.331 32.1685" />
          <path className="e" d="M10.411 25.7985H10.593" />
          <path className="e" d="M22.241 24.8885H22.423" />
          <path className="f" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" d="M15.5234 8.24922C17.9501 3.39588 21.5901 1.87922 26.4434 3.69922C24.0168 6.73255 20.3768 8.24922 15.5234 8.24922Z" />
        </g>
        <g className="b">
          <path d="M55.001 13.0585C62.281 7.59852 72.291 8.50852 78.661 13.9685C86.851 19.4285 86.851 30.3485 81.391 37.6285C75.021 45.8185 62.281 45.8185 55.001 40.3585M69.561 9.41852C69.561 6.38518 68.3477 3.65518 65.921 1.22852" />
          <path className="m" d="M65.011 30.3485C67.4377 32.7752 69.8643 32.4718 72.291 29.4385" />
          <path className="e" d="M62.281 23.9785H62.463" />
          <path className="e" d="M75.021 23.0685H75.203" />
          <path className="g" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" d="M70.4415 6.70054C72.8682 2.45387 76.5082 0.937205 81.3615 2.15054C79.5415 5.18387 75.9015 6.70054 70.4415 6.70054Z" />
        </g>
        {/* A little note for each singer. */}
        <g stroke="var(--tg-art-accent, var(--tangi-accent-bright))">
          <g transform="translate(31.4 -8.5)"><g className="o"><ellipse cx="1.75" cy="9.6" rx="1.4" ry=".95" transform="rotate(-22 1.75 9.6)" fill="var(--tg-art-accent, var(--tangi-accent-bright))" /><path d="M3.15 9V0C3.6 2.2 7.2 2.6 6.7 6.6" /></g></g>
          <g transform="translate(49.6 -8.5)"><g className="o p"><ellipse cx="1.75" cy="9.6" rx="1.4" ry=".95" transform="rotate(-22 1.75 9.6)" fill="var(--tg-art-accent, var(--tangi-accent-bright))" /><path d="M3.15 9V0C3.6 2.2 7.2 2.6 6.7 6.6" /></g></g>
        </g>
      </g>
    </svg>
  );
}

// 8 s: the script rises out of the folder, the pencil lifts and writes a long wavy line, rising a little, low on the folder's front and the
// sparkle twinkles (it also drifts and tilts a little now and then). The folder's front edge and back flap undraw ahead of the pencil and draw back in behind it, so the pencil
// never crosses them. Then the script slides back down and the line fades. The page's sides run on under the folder's front,
// hidden by a clip, so it never shows a gap. The written line is hidden at rest, so the still pose is the approved drawing.
const FOLDER_CSS = `.tg-folder *{transform-box:view-box}
.tg-folder .p{animation:tg-folder-page 8s infinite}
.tg-folder .n{animation:tg-folder-pen 8s linear infinite}
.tg-folder .w{stroke-dasharray:1 2;stroke-dashoffset:1.05;opacity:0;animation:tg-folder-write 8s linear infinite}
.tg-folder .t{animation:tg-folder-front 8s linear infinite}
.tg-folder .r{animation:tg-folder-flap 8s linear infinite}
.tg-folder .s{transform-box:fill-box;transform-origin:center;animation:tg-folder-spark 8s ease-in-out infinite}
@keyframes tg-folder-page{0%,8%,66%,100%{transform:none;animation-timing-function:cubic-bezier(.45,0,.55,1)}22%,52%{transform:translateY(-7px);animation-timing-function:cubic-bezier(.45,0,.55,1)}}
@keyframes tg-folder-pen{0%,20%,58%,100%{transform:none;animation-timing-function:cubic-bezier(.45,0,.55,1)}26%{transform:translate(-20px,2.50px);animation-timing-function:cubic-bezier(.45,0,.55,1)}30%{transform:translate(-20px,5.00px)}32%{transform:translate(-18.33px,2.78px)}34%{transform:translate(-16.67px,4.17px)}36%{transform:translate(-15px,5.55px)}38%{transform:translate(-13.33px,3.33px)}40%{transform:translate(-11.67px,1.12px)}42%{transform:translate(-10px,2.50px)}44%{transform:translate(-8.33px,3.88px)}46%{transform:translate(-6.67px,1.67px)}48%{transform:translate(-5px,-0.55px)}50%{transform:translate(-3.33px,0.83px)}52%{transform:translate(-1.67px,2.22px)}54%{transform:none}56%{transform:translate(.6px,-1.6px);animation-timing-function:cubic-bezier(.45,0,.55,1)}}
@keyframes tg-folder-write{0%,29%{stroke-dashoffset:1.05;opacity:0}30%{stroke-dashoffset:1;opacity:1}54%,66%{stroke-dashoffset:0;opacity:1}78%,100%{stroke-dashoffset:0;opacity:0}}
@keyframes tg-folder-front{0%,19%,57%,100%{stroke-dasharray:1 2}25%,30%{stroke-dasharray:.69 2}54%{stroke-dasharray:.984 2}}
@keyframes tg-folder-flap{0%,18%,60%,100%{stroke-dasharray:1 2;opacity:1}23%{stroke-dasharray:.06 2;opacity:1}24%,40%{stroke-dasharray:0 2;opacity:0}41%{stroke-dasharray:.03 2;opacity:1}54%{stroke-dasharray:.68 2}}
@keyframes tg-folder-spark{0%,100%{transform:none}10%{transform:translateY(-.8px) rotate(-8deg) scale(.9)}20%{transform:none}54%{transform:none}60%{transform:scale(1.3) rotate(18deg)}67%{transform:scale(.92) rotate(6deg)}74%{transform:none}84%{transform:translateY(-.6px) rotate(7deg) scale(1.06)}92%{transform:none}}
@media (prefers-reduced-motion:reduce){.tg-folder *{animation:none!important}}`;

/** Projects: no projects yet. An open folder with a blank script; the pencil writes on the folder. Default 106 px tall. Animated in CSS. */
export function FolderScriptArt({ height = 106, className, style }: ArtProps) {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg viewBox="0 0 92 90" height={height} className={className ? `tg-folder ${className}` : "tg-folder"} style={{ width: "auto", flexShrink: 0, ...style }} overflow="visible" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <style>{FOLDER_CSS}</style>
      <defs>
        <clipPath id={`${id}c`}><path d="M-5 -12H97V42.78H68.58C48.65 42.78 29.48 43.16 11.08 43.93C5.71 43.93 3.03 45.84 3.03 49.68H-5Z" /></clipPath>
      </defs>
      <g stroke="var(--tangi-ink, #2B211A)" strokeWidth={3.105}>
        <path d="M3.0287 49.6781L1.62973 39.2285C1.18202 35.0289 2.63057 32.7285 6.1787 32.6781H13.6289M3.0287 49.6781L5.32869 80.7281C6.09536 85.3281 8.7787 87.6281 13.3787 87.6281L63.9787 86.4781C68.5787 86.4781 71.2621 84.5615 72.0287 80.7281L73.1787 76.1281" />
        {/* The folder's front edge and back flap draw back out of the pencil's way while it writes, then draw in again. */}
        <path className="t" pathLength={1} d="M3.0287 49.6781C3.0287 45.8448 5.71203 43.9281 11.0787 43.9281C29.4787 43.1615 48.6454 42.7781 68.5787 42.7781" />
        <path className="r" pathLength={1} d="M60.5287 31.2781H72.0287C75.0954 31.2781 76.2019 31.1952 76.9686 32.7285" />
        <g clipPath={`url(#${id}c)`}>
          <path className="p" d="M60.81 48L59.3787 15.1781L49.0287 4.82812L22.5787 5.97813C18.7454 5.97813 16.8287 7.51146 16.8287 10.5781L18.165 48M49.0287 4.82812V16.3281L59.3787 15.1781" />
        </g>
        <path className="w" pathLength={1} d="M45.1 78.80Q46.77 74.78 48.43 77.97T51.77 77.13T55.1 76.30T58.43 75.47T61.77 74.63T65.1 73.80" />
        <path className="n" d="M86.9787 38.1781L89.2787 32.4281C90.8121 29.3615 90.0454 27.0615 86.9787 25.5281C83.1454 23.9948 80.4621 24.7615 78.9287 27.8281L76.9686 32.7285L65.1287 62.3281V73.8281L75.4787 66.9281L86.9787 38.1781ZM65.1287 62.3281L75.4787 66.9281M86.9787 38.1781L76.6287 34.7281" />
      </g>
      <path className="s" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" strokeWidth={2.457} d="M74.4989 1.22852C75.1056 4.86852 77.2289 6.99185 80.8689 7.59852C77.2289 8.20518 75.1056 10.3285 74.4989 13.9685C73.8922 10.3285 71.7689 8.20518 68.1289 7.59852C71.7689 6.99185 73.8922 4.86852 74.4989 1.22852Z" />
    </svg>
  );
}

// 4 s: the flag ripples in a soft breeze, one way and then the other. Tangi blinks now and then and its leaf sways
// along with the breeze every other ripple. The flag bends with CSS `d`; where that isn't supported it sways instead.
const FLAG_CSS = `.tg-flag *{transform-box:view-box}
.tg-flag .c{animation:tg-flag-wave 4s ease-in-out infinite}
.tg-flag .f{transform-origin:47.1px 40.8px;animation:tg-flag-leaf 8s ease-in-out infinite}
.tg-flag .e{transform-box:fill-box;transform-origin:center;animation:tg-flag-blink 5.2s 1.4s infinite}
@keyframes tg-flag-wave{0%,100%{d:path("M85.6 17.4C95.2 12.7 106.2 20.5 118.9 17.9C117.7 27.7 118.4 38.2001 118.5 46.4001C106.4 49.2001 96.8 40.7 85.4 45.1")}33%{d:path("M85.6 17.4C95 23.4 106 9.6 117.2 14C116.4 24 116.2 34 117.4 42.8C106.2 38.6 96.6 52.4 85.4 45.1")}67%{d:path("M85.6 17.4C95.2 7.6 106.2 25.8 119.8 21.6C118 31.4 119.4 41.4 119.4 50.2C106.8 54 96.2 35.6 85.4 45.1")}}
@keyframes tg-flag-sway{0%,100%{transform:none}33%{transform:skewY(-2.5deg)}67%{transform:skewY(2deg)}}
@keyframes tg-flag-leaf{0%,40%,90%,100%{transform:none}55%{transform:rotate(-10deg)}70%{transform:rotate(5deg)}80%{transform:rotate(-2deg)}}
@keyframes tg-flag-blink{0%,92%,99%,100%{transform:none}95.5%{transform:scaleY(.1)}}
@supports not (d:path("M0 0")){.tg-flag .c{transform-origin:85.5px 31px;animation-name:tg-flag-sway}}
@media (prefers-reduced-motion:reduce){.tg-flag *{animation:none!important}}`;

/** A search with no match (Tangi Flags): a Tangi holding a blank flag that ripples in the breeze. Default 94 px tall. Animated in CSS. */
export function BlankFlagArt({ height = 94, className, style }: ArtProps) {
  return (
    <svg viewBox="12 7 109 94" height={height} className={className ? `tg-flag ${className}` : "tg-flag"} style={{ width: "auto", flexShrink: 0, ...style }} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <style>{FLAG_CSS}</style>
      <g stroke="var(--tangi-ink, #2B211A)" strokeWidth={3.5}>
        <path d="M47 42.9001C46.7 38.4001 43.9 35.6 41.3 34.1M70.2 65.6C69.3 52.4 58.4 42.5001 44.7 42.9001C27.8 43.3001 16.2 53.7 15.3 69.7C14.2 86.4 26 97.3 42.8 97.8C56.7 98.6 67.1 91 69.5 80.5M47.9 73.4001C51.5 76.7001 55.3 75.1001 57.3 71.4001M68.5 74.2C74.9 76.3 79.1 71.2001 84.7 67.8001M85.7 9.80005C85.1 36.2 85.6 65.2 85.3 94.5" />
        <path className="e" d="M42 64.5H42.35" />
        <path className="e" d="M57.8 61.2001H58.15" />
        <path className="c" d="M85.6 17.4C95.2 12.7 106.2 20.5 118.9 17.9C117.7 27.7 118.4 38.2001 118.5 46.4001C106.4 49.2001 96.8 40.7 85.4 45.1" />
      </g>
      <path className="f" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" strokeWidth={3.5} d="M47.1 40.8C48 32.6 56.1 29.8 62.4 31.4C60 37.6 54.3 41 47.1 40.8Z" />
    </svg>
  );
}

// 8 s: Tangi sits in the open review tray, looks over one shoulder and then the other with a little lift, and settles.
// The leaf sways along and Tangi blinks twice. Nothing else moves, so the still pose is the approved drawing.
const TRAY_CSS = `.tg-tray *{transform-box:view-box}
.tg-tray .h{transform-origin:49px 60px;animation:tg-tray-look 8s infinite}
.tg-tray .f{transform-origin:49.2px 30.6px;animation:tg-tray-leaf 8s infinite}
.tg-tray .e{transform-box:fill-box;transform-origin:center;animation:tg-tray-blink 8s infinite}
@keyframes tg-tray-look{0%,8%,74%,100%{transform:none;${E}}20%,30%{transform:translateY(-1.4px) rotate(-4deg);${E}}46%,58%{transform:translateY(-1px) rotate(3.5deg);${E}}}
@keyframes tg-tray-leaf{0%,12%,40%,62%,86%,100%{transform:none;${E}}21%{transform:rotate(-10deg);${E}}31%{transform:rotate(5deg);${E}}70%{transform:rotate(8deg);${E}}78%{transform:rotate(-3deg);${E}}}
@keyframes tg-tray-blink{0%,35%,39%,86%,90%,100%{transform:none;${E}}37%,88%{transform:scaleY(.1);${E}}}
@media (prefers-reduced-motion:reduce){.tg-tray *{animation:none!important}}`;

/** Review: nothing to review. Tangi sits in an open, empty review tray. Figma SlIaZUKhlYWOgw83RZSyzQ. Default 96 px tall. Animated in CSS. */
export function ReviewTrayArt({ height = 96, className, style }: ArtProps) {
  return (
    <svg aria-hidden="true" viewBox="0 2 96 96" width={height} height={height} className={className ? `tg-tray ${className}` : "tg-tray"} style={{ flexShrink: 0, ...style }} overflow="visible" fill="none" strokeWidth={Math.max(2.67, 144 / height)} strokeLinecap="round" strokeLinejoin="round">
      <style>{TRAY_CSS}</style>
      <path stroke="var(--tangi-ink, #2B211A)" d="M12.4 63.9L18.2 52.4C21.7 52.1 25.1 51.8 28.6 51.7M69.2 50.8C72.1 50.8 74.9 50.8 77.8 50.9L83.7 62.2M12.4 63.9C21 64.2 30 64.1 37.6 63.7C40.2 63.6 41 67.8 44.4 67.9C48.3 68.1 51.5 68 54.6 67.7C57.6 67.4 58 63.4 60.6 63.3C68.4 62.9 76 62.6 83.7 62.2M12.4 63.9C12.6 68.8 13.3 73.2 14.6 76.2C15.2 77.6 16.6 78.2 18.6 78.2C40 78.1 60 77.6 79.4 77.1C81.2 77 82.2 76.3 82.6 74.8C83.3 71 83.6 66.6 83.7 62.2" />
      <g className="h">
        <path stroke="var(--tangi-ink, #2B211A)" d="M33.4 59C31.4 54.4 31 48.4 32.4 43.4C34.6 36 40.4 32.4 47.6 32.1C56.4 31.8 63.6 35.4 65.8 43C67 48 66.4 54 64.6 58.8M48.6 31.9C48.4 29.8 47.7 28.4 46.6 27.2M44.6 46.8C46.8 49.2 50.6 49.1 52.6 46.4" />
        <path className="e" stroke="var(--tangi-ink, #2B211A)" d="M41.6 42.6H41.8" />
        <path className="e" stroke="var(--tangi-ink, #2B211A)" d="M54.4 42.1H54.6" />
        <path className="f" stroke="var(--tg-art-accent, var(--tangi-accent-bright))" d="M49.2 30.6C50.8 27 54.6 25.5 58.4 26.6C56.9 29.8 53.4 31.2 49.2 30.6Z" />
      </g>
    </svg>
  );
}
