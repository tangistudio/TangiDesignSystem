import { animateDots } from "./icon-motion-dots";

const SHAPES = "path, circle, rect, ellipse, line, polyline, polygon";

type AutomaticMotion = { animations: Animation[]; cleanup: () => void };

/** Trace a visible detail where possible; solid shapes without a traceable detail get a gentle press instead. */
export function animateAutomatic(element: HTMLElement, duration: number): AutomaticMotion {
  const dots = animateDots(element, duration);
  if (dots) return dots;
  const svg = element.querySelector<SVGSVGElement>("svg");
  if (!svg) return { animations: [], cleanup: () => {} };
  const groups: { original: SVGGeometryElement; copies: SVGGeometryElement[] }[] = [];
  const candidates: { shape: SVGGeometryElement; length: number; extent: number }[] = [];
  for (const shape of svg.querySelectorAll<SVGGeometryElement>(SHAPES)) {
    const style = getComputedStyle(shape);
    if (style.stroke === "none" || style.fill !== "none") continue;
    // In a fill mask, only black strokes represent visible cutouts; white strokes fill the body.
    if (shape.closest("mask") && style.stroke !== "rgb(0, 0, 0)") continue;
    const d = shape.localName === "path" ? shape.getAttribute("d") ?? "" : "";
    const moves = d.match(/[Mm]/g)?.length ?? 0;
    let shapes = [shape];
    if (moves > 1) {
      // Dash animation restarts on every subpath. Split absolute moves so only one connected stroke draws.
      // Relative moves depend on the preceding segment and cannot safely be split this way.
      if (d.includes("m") || moves > 24) continue;
      const segments = d.match(/M[^M]*/g) ?? [];
      const copies = segments.map((segment) => {
        const copy = shape.cloneNode(false) as SVGGeometryElement;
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
        if (Number.isFinite(length) && length >= 3) candidates.push({ shape: part, length, extent: Math.max(box.width, box.height) });
      } catch {
        // Some SVG geometries cannot be measured; use another detail or the fallback.
      }
    }
  }
  const details = candidates.filter((candidate) => candidate.extent <= 16);
  const target = (details.length ? details : candidates).sort((a, b) => b.length - a.length)[0];
  const selectedGroup = groups.find((group) => target && group.copies.includes(target.shape));
  for (const group of groups) if (group !== selectedGroup) group.copies.forEach((copy) => copy.remove());
  let cleanup = () => {};
  if (selectedGroup) {
    const { original, copies } = selectedGroup;
    const hadStyle = original.hasAttribute("style");
    const visibility = original.style.getPropertyValue("visibility");
    const priority = original.style.getPropertyPriority("visibility");
    original.style.setProperty("visibility", "hidden");
    cleanup = () => {
      copies.forEach((copy) => copy.remove());
      if (visibility) original.style.setProperty("visibility", visibility, priority);
      else original.style.removeProperty("visibility");
      if (!hadStyle && !original.style.cssText) original.removeAttribute("style");
    };
  }
  if (target) {
    const dash = String(target.length + 1);
    return { animations: [target.shape.animate([
      { strokeDasharray: dash, strokeDashoffset: dash },
      { strokeDasharray: dash, strokeDashoffset: "0" },
    ], { duration, easing: "ease-in-out", fill: "backwards" })], cleanup };
  }
  return { animations: [svg.animate([
    { transform: "scale(1)", transformOrigin: "12px 12px", easing: "ease-out" },
    { transform: "scale(0.96)", transformOrigin: "12px 12px", offset: 0.45, easing: "ease-in-out" },
    { transform: "scale(1)", transformOrigin: "12px 12px" },
  ], { duration })], cleanup };
}
