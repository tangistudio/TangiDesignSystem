// Builds everything in dist/ that comes from tokens/tokens.json, and copies the hand-written CSS next to it.
// Run with `pnpm build` (which also compiles the React components).
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const t = JSON.parse(readFileSync(join(root, "tokens/tokens.json"), "utf8"));

const STATIC = { brand: "", font: "font-", text: "text-", radius: "radius-", icon: "icon-", motion: "motion-", layout: "layout-" };
const THEMES = ["light", "dark"];
const fail = (m) => {
  throw new Error(`tokens.json: ${m}`);
};

// ---------- colour maths (OKLCH → sRGB, WCAG contrast) ----------
const toHex = (rgb) => "#" + rgb.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, "0")).join("");
const fromHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
function oklchToRgb(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return lin.map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.sign(x) * Math.abs(x) ** (1 / 2.4) - 0.055));
}
/** Same lightness and hue, chroma reduced until the colour fits in sRGB. */
function oklch(L, C, h) {
  for (let c = C; c >= 0; c -= 0.002) {
    const rgb = oklchToRgb(L, c, h);
    if (rgb.every((x) => x >= -0.0005 && x <= 1.0005)) return toHex(rgb);
  }
  return toHex(oklchToRgb(L, 0, h));
}
const toLinear = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
/** Mix `amount` of hex b into hex a (sRGB, like CSS color-mix in srgb). */
const mix = (a, b, amount) => toHex(fromHex(a).map((x, i) => x * (1 - amount) + fromHex(b)[i] * amount));
const luminance = (hex) => {
  const [r, g, b] = fromHex(hex).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// ---------- resolve colours: core, aliases, palette ----------
const colors = {};
for (const [name, tok] of Object.entries(t.color)) {
  if (tok.alias) colors[name] = { ...tok, kind: "alias" };
  else if (tok.tint) colors[name] = { ...tok, kind: "core" };
  else {
    for (const theme of THEMES) if (typeof tok[theme] !== "string") fail(`color.${name} needs "light" and "dark" (or "alias")`);
    colors[name] = { ...tok, kind: "core" };
  }
}
// Tints: a see-through wash of another colour (states). The hex is that colour with alpha; CSS mixes the live
// variable instead, so a theme that changes --tangi-accent changes these too.
for (const [name, tok] of Object.entries(colors)) {
  if (!tok.tint) continue;
  const base = colors[tok.tint.of];
  if (!base || base.kind !== "core" || base.tint) fail(`color.${name} tints "${tok.tint.of}", which isn't a plain core colour`);
  for (const theme of THEMES) {
    const pct = tok.tint[theme];
    if (typeof pct !== "number" || pct <= 0 || pct >= 100) fail(`color.${name}.tint needs a "${theme}" percentage`);
    tok[theme] = base[theme].slice(0, 7) + Math.round((pct / 100) * 255).toString(16).padStart(2, "0");
  }
}
const cssValue = (tok, theme) =>
  tok.kind === "alias" ? `var(${v("color", tok.alias)})` : tok.tint ? `color-mix(in srgb, var(${v("color", tok.tint.of)}) ${tok.tint[theme]}%, transparent)` : tok[theme];
const { steps, hues, ramp } = t.palette;
// Ramps: 100–900 per hue for illustration, marketing and charts. The same in both themes.
const ramps = {};
// A hue can give its own hand-picked ramp (the tangerine family) instead of the recipe.
for (const [hue, def] of Object.entries(hues))
  ramp.steps.forEach((step, i) => (ramps[`${hue}-${step}`] = def.ramp?.[step] ?? oklch(ramp.l[i], ramp.c[i] * (def.chroma ?? 1), def.h)));
// The brand tangerine and the accent are steps of that family, so they can't drift apart.
for (const [token, step] of [["accent-bright", "orange-400"], ["accent", "orange-500"], ["splash-pith", "orange-200"], ["splash-juice", "orange-300"]])
  if (t.color[token] && t.color[token].light.toLowerCase() !== ramps[step]) fail(`${token} (${t.color[token].light}) should match ${step} (${ramps[step]})`);
const paletteName = (hue, step) => (step === "solid" ? hue : `${hue}-${step}`);
for (const [hue, def] of Object.entries(hues)) {
  const chromaScale = def.chroma ?? 1;
  // Solid and ink first; faint is the solid mixed into the page colour.
  for (const step of ["solid", "ink", "faint"]) {
    const recipe = steps[step];
    const tok = { group: "Palette", kind: "palette", hue, step, use: recipe.use };
    for (const theme of THEMES) {
      const r = recipe[theme];
      tok[theme] = r.mix !== undefined ? mix(t.color[r.into ?? "app"][theme], colors[paletteName(hue, "solid")][theme], r.mix) : oklch(r.l, r.c * chromaScale, def.h);
    }
    colors[paletteName(hue, step)] = tok;
  }
  // Ink is pushed (darker in light, lighter in dark) until it is readable on the page, cards and its own faint.
  for (const theme of THEMES) {
    const ink = colors[paletteName(hue, "ink")];
    const min = steps.ink.minContrast ?? 4.5;
    const bgs = () => [t.color.app[theme], t.color["app-box"][theme], colors[paletteName(hue, "faint")][theme]];
    let l = steps.ink[theme].l;
    while (Math.min(...bgs().map((bg) => contrast(ink[theme], bg))) < min) {
      l += theme === "light" ? -0.01 : 0.01;
      if (l < 0.2 || l > 0.97) fail(`palette ${hue}-ink can't reach ${min}:1 in ${theme}`);
      ink[theme] = oklch(l, steps.ink[theme].c * chromaScale, def.h);
    }
  }
}
const resolve = (name, theme, seen = []) => {
  const tok = colors[name];
  if (!tok) fail(`alias target "${name}" doesn't exist (${seen.join(" → ")})`);
  if (seen.includes(name)) fail(`alias loop: ${[...seen, name].join(" → ")}`);
  return tok.kind === "alias" ? resolve(tok.alias, theme, [...seen, name]) : tok[theme];
};
for (const [name, tok] of Object.entries(colors)) if (tok.kind === "alias") for (const theme of THEMES) tok[theme] = resolve(name, theme);

// ---------- Illustration colours (art): drawings only, never UI ----------
// Each is a `value`, a `light`/`dark` pair, or a `ref` to brand.{name}, palette.{hue-step} or {group}.{name}, so a colour
// that already exists isn't copied. `sets` are the data drawings are built from (lists, washes), resolved to hex.
const ART_IN = t.art ?? { colors: {}, sets: {} };
const HEX = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;
const own = (o) => Object.entries(o ?? {}).filter(([k]) => !k.startsWith("$"));
const artName = (ref) => `art-${ref.replace(".", "-")}`;
const artTok = (ref) => {
  const [g, n] = [ref.slice(0, ref.indexOf(".")), ref.slice(ref.indexOf(".") + 1)];
  if (g === "brand") return t.brand[n] ? { value: t.brand[n].value, css: `var(--tangi-${n})` } : fail(`art: no brand colour "${n}"`);
  if (g === "palette") return ramps[n] ? { value: ramps[n], css: `var(--tangi-${n})` } : fail(`art: no palette ramp step "${n}"`);
  const tok = n.startsWith("$") ? undefined : ART_IN.colors[g]?.[n];
  return tok ?? fail(`art: "${ref}" doesn't exist`);
};
/** A colour's value in a theme, following refs. */
const artValue = (ref, theme, seen = []) => {
  if (seen.includes(ref)) fail(`art: ref loop ${[...seen, ref].join(" → ")}`);
  const tok = artTok(ref);
  return tok.ref ? artValue(tok.ref, theme, [...seen, ref]) : (tok.value ?? tok[theme]);
};
const artThemed = (ref) => {
  const tok = artTok(ref);
  return tok.ref ? artThemed(tok.ref) : tok.value === undefined;
};
const artColors = {};
for (const [g, set] of Object.entries(ART_IN.colors)) {
  if (typeof set.$use !== "string") fail(`art.colors.${g} needs a "$use"`);
  for (const [n, tok] of own(set)) {
    const ref = `${g}.${n}`;
    if (typeof tok.use !== "string") fail(`art.colors.${ref} needs a "use"`);
    if (!tok.ref && !(tok.value ?? (tok.light && tok.dark))) fail(`art.colors.${ref} needs "value", "light" and "dark", or "ref"`);
    for (const theme of THEMES) if (!HEX.test(artValue(ref, theme))) fail(`art.colors.${ref} isn't a lowercase hex (${artValue(ref, theme)})`);
    const themed = artThemed(ref);
    const css = (theme) => (tok.ref ? (artTok(tok.ref).css ?? `var(--tangi-${artName(tok.ref)})`) : (tok.value ?? tok[theme]));
    artColors[artName(ref)] = { group: g, ref: tok.ref, use: tok.use, themed, css, light: artValue(ref, "light"), dark: artValue(ref, "dark") };
  }
}
const resolveSet = (x, path) =>
  typeof x === "string"
    ? artThemed(x)
      ? fail(`art.sets.${path}: "${x}" changes with the theme; sets need fixed colours`)
      : artValue(x, "light")
    : Array.isArray(x)
      ? x.map((y, i) => resolveSet(y, `${path}[${i}]`))
      : Object.fromEntries(own(x).map(([k, y]) => [k, resolveSet(y, `${path}.${k}`)]));
const artSets = Object.fromEntries(own(ART_IN.sets).map(([k, x]) => [k, resolveSet(x, k)]));
const ART = {
  colors: Object.fromEntries(
    Object.keys(ART_IN.colors).map((g) => [
      g,
      Object.fromEntries(Object.entries(artColors).filter(([, c]) => c.group === g).map(([n, c]) => [n.slice(`art-${g}-`.length), c.themed ? { light: c.light, dark: c.dark } : c.light])),
    ]),
  ),
  ...artSets,
};

for (const [name, tok] of Object.entries(t.shadow)) for (const theme of THEMES) if (typeof tok[theme] !== "string") fail(`shadow.${name} is missing "${theme}"`);
for (const group of Object.keys(STATIC)) for (const [name, tok] of Object.entries(t[group])) if (typeof tok.value !== "string") fail(`${group}.${name} is missing "value"`);

// ---------- CSS ----------
const v = (group, name) => `--tangi-${group === "color" || group === "brand" ? "" : group === "shadow" ? "shadow-" : STATIC[group]}${name}`;
const banner = `/* @tangi/design ${pkg.version}. Generated from tokens/tokens.json. Do not edit by hand. */\n`;
// Aliases are repeated in each theme block so a .tangi-dark subtree re-resolves them.
const themeBlock = (theme) =>
  [
    ...Object.entries(colors).map(([n, tok]) => `  ${v("color", n)}: ${cssValue(tok, theme)};`),
    ...Object.entries(t.shadow).map(([n, tok]) => `  ${v("shadow", n)}: ${tok[theme]};`),
    ...Object.entries(artColors).filter(([, c]) => c.themed).map(([n, c]) => `  --tangi-${n}: ${c.css(theme)};`),
  ].join("\n");
const staticBlock = [
  ...Object.keys(STATIC).flatMap((g) => Object.entries(t[g]).map(([n, tok]) => `  ${v(g, n)}: ${tok.value};`)),
  ...Object.entries(ramps).map(([n, hex]) => `  --tangi-${n}: ${hex};`),
  ...Object.entries(artColors).filter(([, c]) => !c.themed).map(([n, c]) => `  --tangi-${n}: ${c.css("light")};`),
].join("\n");

const tokensCss = `${banner}
/* Light ("Apricot") is the default. Dark ("Mocha"): add class="tangi-dark" (or data-theme="dark") on <html> or any subtree. */
:root,
.tangi-light,
.tangi-theme,
[data-theme="light"] {
  color-scheme: light;
${staticBlock}
${themeBlock("light")}
}

.tangi-dark,
[data-theme="dark"] {
  color-scheme: dark;
${themeBlock("dark")}
}
`;

// ---------- Colour themes and grey tones ----------
// A theme swaps the accent family for its hue's palette steps; grey tones swap the surfaces and text. Both re-declare
// every tint and alias too, because a var() inside a custom property is resolved where it's declared.
const TH = t.themes;
const accentHex = (hue, theme, key) => {
  const step = TH.accent[theme][key];
  if (typeof step === "string") return step;
  const hex = ramps[`${hue}-${step}`];
  if (!hex) fail(`themes: no ramp step ${hue}-${step}`);
  return hex;
};
const dependents = (theme) =>
  Object.entries(colors)
    .filter(([, tok]) => tok.kind === "alias" || tok.tint)
    .map(([n, tok]) => `  ${v("color", n)}: ${cssValue(tok, theme)};`)
    .join("\n");
const DARK = `:is(.tangi-dark, [data-theme="dark"])`;
const LIGHT = `:is(.tangi-light, [data-theme="light"])`;
const themeRules = [];
for (const theme of THEMES) {
  for (const hue of TH.list.filter((h) => h !== "tangi")) {
    if (!hues[hue]) fail(`themes: "${hue}" isn't a palette hue`);
    const sel = `[data-tangi-theme="${hue}"]`;
    const selector = theme === "light" ? `${sel},\n${sel} ${LIGHT}` : `${DARK}${sel},\n${DARK} ${sel},\n${sel} ${DARK}`;
    const accents = Object.keys(TH.accent[theme]).map((k) => `  ${v("color", k)}: ${accentHex(hue, theme, k)};`).join("\n");
    themeRules.push(`${selector} {\n${accents}\n${dependents(theme)}\n}`);
  }
  for (const [name, set] of Object.entries(TH.greys)) {
    for (const k of Object.keys(set[theme])) if (!colors[k] || colors[k].kind !== "core" || colors[k].tint) fail(`themes.greys.${name}: "${k}" isn't a plain core colour`);
    const explicit = `[data-tangi-greys="${name}"]`;
    // The colour themes take the soft greys unless greys are picked; Tangi keeps its own warm surfaces.
    const byDefault = name === TH.defaultGreys ? `[data-tangi-theme]:not([data-tangi-theme="tangi"]):not([data-tangi-greys])` : null;
    const sels = [explicit, byDefault].filter(Boolean);
    const selector = theme === "light" ? sels.flatMap((x) => [x, `${x} ${LIGHT}`]).join(",\n") : sels.flatMap((x) => [`${DARK}${x}`, `${DARK} ${x}`, `${x} ${DARK}`]).join(",\n");
    const vals = Object.entries(set[theme]).map(([k, hex]) => `  ${v("color", k)}: ${hex};`).join("\n");
    themeRules.push(`${selector} {\n${vals}\n${dependents(theme)}\n}`);
  }
}
const themesCss = `${banner}
/* Colour themes and grey tones. Included in styles.css and tailwind.css.
   <html data-tangi-theme="blue" data-tangi-greys="neutral"> — themes: ${TH.list.join(", ")}; greys: ${Object.keys(TH.greys).join(", ")}. */
${themeRules.join("\n\n")}
`;

// Tailwind v4: `inline` makes utilities read --tangi-* directly, so switching the theme class on any subtree works.
const tw = (prefix, group, names = Object.keys(t[group])) => names.map((n) => `  --${prefix}${n}: var(${v(group, n)});`).join("\n");
const tailwindCss = `${banner}
/* Use after \`@import "tailwindcss";\`. Gives bg-app, text-ink, bg-accent, bg-green-faint, text-blue-ink, rounded-card, font-note, ... plus the Tangi base and component styles. */
@import "./styles.css";

@custom-variant dark (&:where(.tangi-dark, .tangi-dark *, [data-theme="dark"], [data-theme="dark"] *));

/* Only Tangi colours: Tailwind's default palette is switched off, so bg-blue-300 is the Tangi blue. */
@theme {
  --color-*: initial;
  --color-white: #ffffff;
  --color-black: #000000;
}

@theme inline {
${tw("color-", "color", Object.keys(colors))}
${Object.keys(ramps).map((n) => `  --color-${n}: var(--tangi-${n});`).join("\n")}
${tw("color-", "brand")}
${Object.keys(artColors).map((n) => `  --color-${n}: var(--tangi-${n});`).join("\n")}
${tw("font-", "font")}
${tw("text-", "text")}
${Object.entries(t.text).filter(([, v]) => v.leading).map(([k, v]) => `  --text-${k}--line-height: ${v.leading};`).join("\n")}
${tw("radius-", "radius")}
  --shadow-float: var(--tangi-shadow-float);
  --shadow-bar: var(--tangi-shadow-bar);
  --shadow-card: var(--tangi-shadow-card);
  --shadow-dialog: var(--tangi-shadow-dialog);
  --shadow-confirm: var(--tangi-shadow-confirm);
  --shadow-toast: var(--tangi-shadow-toast);
  --ease-tangi: var(--tangi-motion-ease);
  --ease-slide: var(--tangi-motion-ease-slide);
  --container-page: var(--tangi-layout-page-width);
}

${readFileSync(join(root, "src/css/tailwind-extras.css"), "utf8")}`;

// ---------- Contrast: every text-on-surface pair must reach AA (4.5:1) in both themes, or the build fails ----------
const flatten = (fg, bg) => {
  // A see-through colour (8-digit hex) is drawn on the page colour first.
  if (fg.length !== 9) return fg;
  const a = parseInt(fg.slice(7), 16) / 255;
  return toHex(fromHex(fg.slice(0, 7)).map((x, i) => x * a + fromHex(bg)[i] * (1 - a)));
};
const TEXT_PAIRS = [
  ...["ink", "ink-dull", "ink-faint"].flatMap((f) => ["app", "app-box", "sidebar"].map((b) => [f, b])),
  ["ink", "app-selected"],
  ["ink", "app-active"],
  ["ink", "app-hover"],
  ["on-accent", "accent"],
  ["on-recording", "recording"],
  ["card-ink", "app-box"],
  ...["code-ink", "code-comment", "code-keyword", "code-string", "code-number", "code-function", "code-property", "code-punct"].map((f) => [f, "code-bg"]),
];
const contrastChecks = [];
for (const theme of THEMES)
  for (const [f, b] of TEXT_PAIRS) {
    if (!colors[f] || !colors[b]) continue;
    const page = colors.app[theme];
    const ratio = contrast(flatten(colors[f][theme], page), flatten(colors[b][theme], page));
    contrastChecks.push({ theme, text: f, on: b, ratio: Math.round(ratio * 100) / 100 });
  }
// Grey tones follow the same rule: every text colour on the page and on cards.
for (const [name, set] of Object.entries(t.themes.greys))
  for (const theme of THEMES)
    for (const f of ["ink", "ink-dull", "ink-faint"])
      for (const b of ["app", "app-box"]) {
        const ratio = contrast(set[theme][f], set[theme][b]);
        contrastChecks.push({ theme, greys: name, text: f, on: b, ratio: Math.round(ratio * 100) / 100 });
      }
const failing = contrastChecks.filter((c) => c.ratio < 4.5);
if (failing.length) fail(`contrast below AA (4.5:1): ${failing.map((c) => `${c.text} on ${c.on} (${c.greys ? `${c.greys} greys, ` : ""}${c.theme}) ${c.ratio}`).join(", ")}`);

// ---------- JS / JSON ----------
const pick = (group, key) => Object.fromEntries(Object.entries(t[group]).filter(([, tok]) => tok[key] !== undefined).map(([n, tok]) => [n, tok[key]]));
const pickColors = (theme) => Object.fromEntries(Object.entries(colors).map(([n, tok]) => [n, tok[theme]]));
const meta = Object.fromEntries(
  Object.entries(colors).map(([n, tok]) => [n, { group: tok.group, kind: tok.kind, ...(tok.alias && { alias: tok.alias }), ...(tok.hue && { hue: tok.hue, step: tok.step }), ...(tok.tint && { tint: tok.tint }), use: tok.use ?? "" }]),
);
const data = {
  version: pkg.version,
  color: { light: pickColors("light"), dark: pickColors("dark") },
  colorMeta: meta,
  palette: {
    hues: Object.fromEntries(Object.entries(hues).map(([h, d]) => [h, d.use ?? ""])),
    steps: Object.fromEntries(Object.entries(steps).map(([s, d]) => [s, d.use ?? ""])),
    rampSteps: ramp.steps,
    ramp: ramps,
  },
  shadow: { light: pick("shadow", "light"), dark: pick("shadow", "dark") },
  brand: pick("brand", "value"),
  brandMeta: pick("brand", "use"),
  brandGroup: pick("brand", "group"),
  art: {
    colors: { light: Object.fromEntries(Object.entries(artColors).map(([n, c]) => [n, c.light])), dark: Object.fromEntries(Object.entries(artColors).map(([n, c]) => [n, c.dark])) },
    meta: Object.fromEntries(Object.entries(artColors).map(([n, c]) => [n, { group: c.group, use: c.use, ...(c.ref && { ref: c.ref }) }])),
    groups: Object.fromEntries(Object.entries(ART_IN.colors).map(([g, set]) => [g, set.$use])),
    sets: artSets,
    setsMeta: Object.fromEntries(own(ART_IN.sets).map(([k, x]) => [k, x.$use ?? ""])),
  },
  font: pick("font", "value"),
  text: pick("text", "value"),
  radius: pick("radius", "value"),
  radiusMeta: pick("radius", "use"),
  textMeta: pick("text", "use"),
  icon: pick("icon", "value"),
  iconMeta: pick("icon", "use"),
  motion: pick("motion", "value"),
  motionMeta: pick("motion", "use"),
  layout: pick("layout", "value"),
  layoutMeta: pick("layout", "use"),
  contrast: { level: "AA", min: 4.5, checks: contrastChecks },
  themes: {
    list: TH.list,
    greys: Object.keys(TH.greys),
    accent: Object.fromEntries(TH.list.map((h) => [h, Object.fromEntries(THEMES.map((th) => [th, h === "tangi" ? colors.accent[th] : accentHex(h, th, "accent")]))])),
  },
};
const json = JSON.stringify(data, null, 2);
const tokensJs = `${banner.replace("/*", "//").replace(" */", "")}export const tokens = ${json};

/** Illustration colours by artwork, and the data drawings are built from (washes, folder and cover palettes, hearts). Drawings only, never UI. */
export const ART = ${JSON.stringify(ART, null, 2)};

/** CSS variable for a token, e.g. cssVar("accent") === "var(--tangi-accent)". Follows the active theme. */
export function cssVar(name) {
  return \`var(--tangi-\${name})\`;
}
`;
const typeOf = (v, pad = "") =>
  Array.isArray(v) ? `${Array.isArray(v[0]) ? typeOf(v[0], pad) : typeof v[0]}[]` : v && typeof v === "object" ? `{\n${Object.entries(v).map(([k, x]) => `${pad}  ${JSON.stringify(k)}: ${typeOf(x, pad + "  ")};`).join("\n")}\n${pad}}` : typeof v;
/** Exact types for ART, so art code gets the names and hexes (readonly tuples for the palettes). */
const literal = (v, pad = "") =>
  Array.isArray(v)
    ? `readonly [${v.map((x) => literal(x, pad)).join(", ")}]`
    : v && typeof v === "object"
      ? `{\n${Object.entries(v).map(([k, x]) => `${pad}  readonly ${JSON.stringify(k)}: ${literal(x, pad + "  ")};`).join("\n")}\n${pad}}`
      : JSON.stringify(v);
const tokensDts = `export declare const tokens: ${typeOf(data)};
export declare const ART: ${literal(ART)};
export type ArtColor = keyof typeof tokens.art.colors.light;
export type ColorToken = keyof typeof tokens.color.light;
export type BrandToken = keyof typeof tokens.brand;
export type PaletteHue = keyof typeof tokens.palette.hues;
export declare function cssVar(name: ColorToken | BrandToken | ArtColor | \`\${"font" | "text" | "radius" | "motion" | "shadow" | "layout"}-\${string}\`): string;
`;

// Overwrite in place rather than deleting dist/: linked projects' dev servers read these files while we build.
mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, "tokens.css"), tokensCss);
writeFileSync(join(dist, "themes.css"), themesCss);
writeFileSync(join(dist, "tailwind.css"), tailwindCss);
writeFileSync(join(dist, "tokens.js"), tokensJs);
writeFileSync(join(dist, "tokens.d.ts"), tokensDts);
writeFileSync(join(dist, "tokens.json"), json + "\n");
for (const f of ["fonts.css", "base.css", "components.css", "pieces.css", "icons.css"]) copyFileSync(join(root, "src/css", f), join(dist, f));
writeFileSync(join(dist, "styles.css"), `${banner}\n/* Plain CSS entry: tokens + base + components. No Tailwind needed. */\n@import "./tokens.css";\n@import "./themes.css";\n@import "./fonts.css";\n@import "./base.css";\n@import "./components.css";\n@import "./pieces.css";\n@import "./icons.css";\n`);

const n = (k) => Object.values(colors).filter((c) => c.kind === k).length;
console.log(`tokens → dist/ (${n("core")} core colours, ${n("alias")} aliases, ${n("palette")} palette, ${Object.keys(ramps).length} ramp, ${Object.keys(t.brand).length} brand, ${Object.keys(artColors).length} art, ${Object.keys(t.radius).length} radii, ${Object.keys(t.motion).length} motion)`);
if (process.argv.includes("--palette")) {
  for (const hue of Object.keys(hues))
    console.log(
      hue.padEnd(7),
      THEMES.map((th) => ["faint", "solid", "ink"].map((s) => colors[paletteName(hue, s)][th]).join(" ") + ` ink ${contrast(colors[paletteName(hue, "ink")][th], t.color.app[th]).toFixed(1)}:1`).join("  |  "),
    );
}
