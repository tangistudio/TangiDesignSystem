import { useId } from "react";
import { ViewOffIcon, WindowsNewIcon } from "@tangi/design/icons";

export function WindowMotionGlyph({ display }: { display: "stroke" | "filled" }) {
  const mask = useId();
  const body = String(WindowsNewIcon[0][1].d);
  const dividers = (cutout: boolean) => <g fill="none" stroke={cutout ? "black" : "currentColor"} strokeWidth={1.8} strokeLinecap="round">
    {["M12 12V3", "M12 12V21", "M12 12H3", "M12 12H21"].map(d => <path key={d} d={d} pathLength={1} className="ds-window-divider" />)}
  </g>;
  return <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {display === "filled" ? <>
      <defs><mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}>
        <path d={body} fill="white" stroke="white" strokeWidth={1.8} />{dividers(true)}
      </mask></defs>
      <rect width={24} height={24} fill="currentColor" mask={`url(#${mask})`} />
    </> : <><path d={body} stroke="currentColor" strokeWidth={1.8} />{dividers(false)}</>}
  </svg>;
}

export function EyeOffMotionGlyph({ display }: { display: "stroke" | "filled" }) {
  const clip = useId();
  return <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={display === "filled" ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <defs><clipPath id={clip}><path d="M2 8C2 8 6 14 12 14C18 14 22 8 22 8C22 8 18 14 12 14C6 14 2 8 2 8Z" className="ds-eye-off-clip" /></clipPath></defs>
    <g clipPath={`url(#${clip})`}><circle cx={12} cy={8} r={2.4} /></g>
    <path d="M2 8C2 8 6 14 12 14C18 14 22 8 22 8" className="ds-eye-off-upper" />
    {ViewOffIcon.map(([, attrs], index) => <path key={index} d={String(attrs.d)} />)}
  </svg>;
}
