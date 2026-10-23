// Builds everything in dist/ that comes from tokens/tokens.json, and copies the hand-written CSS next to it.
// Run with `pnpm build` (which also compiles the React components).
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const t = JSON.parse(readFileSync(join(root, "tokens/tokens.json"), "utf8"));

const THEMED = ["color", "shadow"];
const STATIC = { brand: "", font: "font-", text: "text-", radius: "radius-", motion: "motion-" };
const THEMES = ["light", "dark"];

for (const group of THEMED) {
  for (const [name, tok] of Object.entries(t[group])) {
    for (const theme of THEMES) if (typeof tok[theme] !== "string") throw new Error(`${group}.${name} is missing a "${theme}" value`);
  }
}
for (const group of Object.keys(STATIC)) {
  for (const [name, tok] of Object.entries(t[group])) if (typeof tok.value !== "string") throw new Error(`${group}.${name} is missing "value"`);
}

const v = (group, name) => `--tangi-${group === "color" || group === "brand" ? "" : group === "shadow" ? "shadow-" : STATIC[group]}${name}`;
const banner = `/* @tangi/design ${pkg.version}. Generated from tokens/tokens.json. Do not edit by hand. */\n`;

const themeBlock = (theme) =>
  THEMED.flatMap((g) => Object.entries(t[g]).map(([n, tok]) => `  ${v(g, n)}: ${tok[theme]};`)).join("\n");
const staticBlock = Object.keys(STATIC)
  .flatMap((g) => Object.entries(t[g]).map(([n, tok]) => `  ${v(g, n)}: ${tok.value};`))
  .join("\n");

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

// Tailwind v4: `inline` makes utilities read --tangi-* directly, so switching the theme class on any subtree works.
const tw = (prefix, group) => Object.keys(t[group]).map((n) => `  --${prefix}${n}: var(${v(group, n)});`).join("\n");
const tailwindCss = `${banner}
/* Use after \`@import "tailwindcss";\`. Gives bg-app, text-ink, bg-accent, rounded-card, font-note, ... plus the Tangi base and component styles. */
@import "./styles.css";

@custom-variant dark (&:where(.tangi-dark, .tangi-dark *, [data-theme="dark"], [data-theme="dark"] *));

@theme inline {
${tw("color-", "color")}
${tw("color-", "brand")}
${tw("font-", "font")}
${tw("text-", "text")}
${tw("radius-", "radius")}
  --shadow-card: var(--tangi-shadow-card);
  --shadow-dialog: var(--tangi-shadow-dialog);
  --ease-tangi: var(--tangi-motion-ease);
}

${readFileSync(join(root, "src/css/tailwind-extras.css"), "utf8")}`;

const pick = (group, key) => Object.fromEntries(Object.entries(t[group]).map(([n, tok]) => [n, tok[key]]));
const data = {
  version: pkg.version,
  color: { light: pick("color", "light"), dark: pick("color", "dark") },
  shadow: { light: pick("shadow", "light"), dark: pick("shadow", "dark") },
  brand: pick("brand", "value"),
  font: pick("font", "value"),
  text: pick("text", "value"),
  radius: pick("radius", "value"),
  motion: pick("motion", "value"),
};
const json = JSON.stringify(data, null, 2);
const tokensJs = `${banner.replace("/*", "//").replace(" */", "")}export const tokens = ${json};

/** CSS variable for a token, e.g. cssVar("accent") === "var(--tangi-accent)". Follows the active theme. */
export function cssVar(name) {
  return \`var(--tangi-\${name})\`;
}
`;
const tokensDts = `export declare const tokens: ${json};
export type ColorToken = keyof typeof tokens.color.light;
export type BrandToken = keyof typeof tokens.brand;
export declare function cssVar(name: ColorToken | BrandToken | \`\${"font" | "text" | "radius" | "motion" | "shadow"}-\${string}\`): string;
`;

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
writeFileSync(join(dist, "tokens.css"), tokensCss);
writeFileSync(join(dist, "tailwind.css"), tailwindCss);
writeFileSync(join(dist, "tokens.js"), tokensJs);
writeFileSync(join(dist, "tokens.d.ts"), tokensDts);
writeFileSync(join(dist, "tokens.json"), json + "\n");
for (const f of ["base.css", "components.css"]) copyFileSync(join(root, "src/css", f), join(dist, f));
writeFileSync(join(dist, "styles.css"), `${banner}\n/* Plain CSS entry: tokens + base + components. No Tailwind needed. */\n@import "./tokens.css";\n@import "./base.css";\n@import "./components.css";\n`);

const counts = [...THEMED, ...Object.keys(STATIC)].map((g) => `${Object.keys(t[g]).length} ${g}`).join(", ");
console.log(`tokens → dist/ (${counts})`);
