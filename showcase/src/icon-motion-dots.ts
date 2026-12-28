type DotMotion = { animations: Animation[]; cleanup: () => void };

/** Find an aligned trio of small marks, including cutouts in a filled icon's mask. */
export function animateDots(element: HTMLElement, duration: number): DotMotion | undefined {
  const svg = element.querySelector("svg");
  if (!svg) return;
  const replacements: { original: SVGGeometryElement; copies: SVGGeometryElement[]; style: string | null }[] = [];
  const marks: { shape: SVGGeometryElement; x: number; y: number }[] = [];
  const inspect = (shape: SVGGeometryElement) => {
    try {
      const b = shape.getBBox();
      if (b.width <= 2.5 && b.height <= 2.5 && (b.width > 0 || b.height > 0)) marks.push({ shape, x: b.x + b.width / 2, y: b.y + b.height / 2 });
    } catch { /* Unmeasurable marks are not dot candidates. */ }
  };
  for (const shape of svg.querySelectorAll<SVGGeometryElement>("path, circle, ellipse")) {
    const d = shape.getAttribute("d") ?? "";
    const segments = d.match(/M[^M]*/g) ?? [];
    if (segments.length > 1 && !d.includes("m") && segments.length <= 24) {
      const copies = segments.map((segment) => {
        const copy = shape.cloneNode(false) as SVGGeometryElement;
        copy.removeAttribute("id");
        copy.setAttribute("d", segment);
        shape.before(copy);
        inspect(copy);
        return copy;
      });
      replacements.push({ original: shape, copies, style: shape.getAttribute("style") });
    } else inspect(shape);
  }
  // A dot may contain a tiny stem and a circle, or appear twice in a mask. Move those together.
  const clusters: { x: number; y: number; shapes: SVGGeometryElement[] }[] = [];
  for (const mark of marks) {
    const cluster = clusters.find(c => Math.abs(c.x - mark.x) < 0.6 && Math.abs(c.y - mark.y) < 0.6);
    if (cluster) cluster.shapes.push(mark.shape);
    else clusters.push({ x: mark.x, y: mark.y, shapes: [mark.shape] });
  }
  let trio: typeof clusters = [];
  for (const vertical of [false, true]) {
    for (const anchor of clusters) {
      const row = clusters.filter(c => Math.abs(vertical ? c.x - anchor.x : c.y - anchor.y) < 0.6).sort((a,b) => vertical ? a.y - b.y : a.x - b.x);
      if (row.length === 3 && row[2][vertical ? "y" : "x"] - row[0][vertical ? "y" : "x"] >= 5) { trio = row; break; }
    }
    if (trio.length) break;
  }
  const selected = new Set(trio.flatMap(c => c.shapes));
  const kept = replacements.filter(r => r.copies.some(c => selected.has(c)));
  for (const r of replacements) {
    if (kept.includes(r)) r.original.style.setProperty("visibility", "hidden");
    else r.copies.forEach(c => c.remove());
  }
  if (!trio.length) return;
  const animations = trio.flatMap((cluster, index) => cluster.shapes.map(shape => shape.animate([
    { transform: "translateY(0)", easing: "ease-in-out" },
    { transform: "translateY(-1.5px)", offset: 0.35, easing: "ease-in-out" },
    { transform: "translateY(0.35px)", offset: 0.7, easing: "ease-in-out" },
    { transform: "translateY(0)" },
  ], { duration: duration * 0.72, delay: duration * index * 0.14, fill: "backwards" })));
  return { animations, cleanup: () => kept.forEach(r => {
    r.copies.forEach(c => c.remove());
    if (r.style === null) r.original.removeAttribute("style"); else r.original.setAttribute("style", r.style);
  }) };
}
