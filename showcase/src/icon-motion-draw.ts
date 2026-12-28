type DrawMotion = { animations: Animation[]; cleanup: () => void };

/** Draw disconnected absolute SVG subpaths in sequence rather than restarting the dash on each one. */
export function animateSmoothDraw(shape: SVGGeometryElement, duration: number, delay: number, reverse: boolean): DrawMotion {
  const d = shape.localName === "path" ? shape.getAttribute("d") ?? "" : "";
  const moves = d.match(/[Mm]/g)?.length ?? 0;
  const canSplit = moves > 1 && moves <= 24 && !d.includes("m") && getComputedStyle(shape).fill === "none";
  const copies = canSplit ? (d.match(/M[^M]*/g) ?? []).map((segment) => {
    const copy = shape.cloneNode(false) as SVGGeometryElement;
    copy.removeAttribute("id");
    copy.setAttribute("d", segment);
    shape.before(copy);
    return copy;
  }) : [];
  const parts = copies.length ? copies : [shape];
  const measured = parts.flatMap((part) => {
    try {
      const length = part.getTotalLength();
      return Number.isFinite(length) && length > 0 ? [{ part, length }] : [];
    } catch {
      return [];
    }
  });
  if (!measured.length) {
    copies.forEach((copy) => copy.remove());
    return { animations: [], cleanup: () => {} };
  }
  const hadStyle = shape.hasAttribute("style");
  const visibility = shape.style.getPropertyValue("visibility");
  const priority = shape.style.getPropertyPriority("visibility");
  if (copies.length) shape.style.setProperty("visibility", "hidden");
  const cleanup = () => {
    copies.forEach((copy) => copy.remove());
    if (!copies.length) return;
    if (visibility) shape.style.setProperty("visibility", visibility, priority);
    else shape.style.removeProperty("visibility");
    if (!hadStyle && !shape.style.cssText) shape.removeAttribute("style");
  };
  const total = measured.reduce((sum, item) => sum + item.length, 0);
  let elapsed = 0;
  const animations = (reverse ? measured.reverse() : measured).map(({ part, length }) => {
    const dash = String(length + 1);
    const segmentDuration = duration * length / total;
    const animation = part.animate([
      { strokeDasharray: dash, strokeDashoffset: reverse ? `-${dash}` : dash },
      { strokeDasharray: dash, strokeDashoffset: "0" },
    ], { duration: segmentDuration, delay: delay + elapsed, easing: measured.length > 1 ? "linear" : "ease-in-out", fill: "backwards" });
    elapsed += segmentDuration;
    return animation;
  });
  return { animations, cleanup };
}
