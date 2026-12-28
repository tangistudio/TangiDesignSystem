/** Base tg-* classes referenced by CSS selectors (not declarations or modifier/element suffixes). */
export function styleClasses(css: string): string[] {
  const all = new Set<string>();
  for (const rule of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
    for (const match of rule[1].matchAll(/\.tg-([a-z0-9-]+?)(?:__|--|[^a-z0-9-]|$)/g)) all.add(match[1]);
  }
  return [...all].sort();
}

/** A newly added component without an example remains visible to the audit. */
export function unshownComponents(classes: string[], shown: string[], excluded: string[]): string[] {
  const covered = new Set([...shown, ...excluded]);
  return classes.filter((name) => !covered.has(name));
}

/** True when a token also touches a real package style with no mapped showcase example. */
export function hasUnshownStyles(classes: string[], all: string[], shown: string[]): boolean {
  const known = new Set(all);
  const mapped = new Set(shown);
  return classes.some((name) => {
    const base = name.replace(/^tg-/, "").replace(/^tk-.*/, "code");
    return known.has(base) && !mapped.has(base);
  });
}
