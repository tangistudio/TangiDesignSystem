// Showcase only: copies shadcn/ui components into showcase/src/shadcn so the Compare page can show them next to ours.
// Nothing here ships in @tangi/design. Colour and radius classes are renamed to an `sc-` set (showcase/src/shadcn/theme.css)
// so they can't clash with Tangi's own names (shadcn's `accent` is a hover grey; ours is tangerine).
//   node scripts/shadcn-compare.mjs            fetch + write
//   node scripts/shadcn-compare.mjs --deps     print the npm packages they need
import { mkdirSync, writeFileSync } from "node:fs";

const STYLE = "new-york-v4";
const WANT = [
  "button", "button-group", "dialog", "sheet", "drawer", "alert-dialog", "select", "native-select", "combobox", "popover",
  "command", "checkbox", "switch", "radio-group", "tooltip", "hover-card", "sonner", "tabs", "toggle", "toggle-group",
  "field", "input", "textarea", "label", "input-group", "card", "empty", "badge", "avatar", "kbd", "item", "progress",
  "spinner", "skeleton", "calendar", "bubble", "message", "separator",
];
const OUT = new URL("../showcase/src/shadcn/ui/", import.meta.url);

const COLORS = [
  "background", "foreground", "card-foreground", "card", "popover-foreground", "popover", "primary-foreground", "primary",
  "secondary-foreground", "secondary", "muted-foreground", "muted", "accent-foreground", "accent", "destructive-foreground",
  "destructive", "border", "input", "ring", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
];
const UTIL = "bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|shadow|decoration|caret|inset-ring|accent";
const colorRe = new RegExp(`(?<=^|[\\s"'\`:!\\[(])(${UTIL})-(${COLORS.join("|")})(?=$|[\\s"'\`/\\]):])`, "g");
const radiusRe = /(?<=^|[\s"'`:!])(rounded(?:-[trblxyse]{1,2})?)-(xs|sm|md|lg|xl|2xl|3xl|4xl)(?=$|[\s"'`\]:])/g;
const varRe = new RegExp(`var\\(--(${COLORS.join("|")}|radius)\\)`, "g");

const rename = (src) => src.replace(colorRe, "$1-sc-$2").replace(radiusRe, "$1-sc-$2").replace(varRe, "var(--sc-$1)");
const fixImports = (src) =>
  src
    .replace(/from "cn"/g, 'from "../utils"')
    .replace(/from "@\/lib\/utils"/g, 'from "../utils"')
    .replace(/from "@\/(?:registry\/[^/]+\/ui|components\/ui)\/([^"]+)"/g, 'from "./$1"')
    .replace(/from "@\/(?:registry\/[^/]+\/hooks|hooks)\/([^"]+)"/g, 'from "../hooks/$1"');

const seen = new Map();
async function get(name) {
  if (seen.has(name)) return;
  seen.set(name, null);
  const res = await fetch(`https://ui.shadcn.com/r/styles/${STYLE}/${name}.json`);
  if (!res.ok) return console.warn(`skip ${name} (${res.status})`);
  const item = await res.json();
  seen.set(name, item);
  for (const dep of item.registryDependencies ?? []) if (!dep.startsWith("http")) await get(dep.replace(/^@shadcn\//, ""));
}
for (const n of WANT) await get(n);

const npm = new Set();
for (const item of seen.values()) {
  if (!item) continue;
  for (const d of item.dependencies ?? []) if (d !== "cn") npm.add(d);
  if (process.argv.includes("--deps")) continue;
  for (const f of item.files ?? []) {
    if (!f.content || !/\.(tsx?|css)$/.test(f.path)) continue;
    const dir = f.type === "registry:hook" ? "../hooks/" : f.type === "registry:lib" ? "../" : "";
    const file = new URL(dir + f.path.split("/").pop(), OUT);
    mkdirSync(new URL(".", file), { recursive: true });
    writeFileSync(file, `// @ts-nocheck\n// From shadcn/ui (${STYLE}/${item.name}), MIT. Showcase comparison only; colours/radii renamed to sc-*.\n` + rename(fixImports(f.content)));
  }
}
console.log([...seen.keys()].filter((k) => seen.get(k)).join(", "));
console.log("npm:", [...npm].sort().join(" "));
