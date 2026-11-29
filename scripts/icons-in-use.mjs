// Finds which icons Tangi apps actually use and writes showcase/src/icons-in-use.json for the showcase's "In our apps" filter.
// Apps are listed in scripts/apps.json. Missing folders are skipped, so this is safe on any machine.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as Huge from "@hugeicons/core-free-icons";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const apps = JSON.parse(readFileSync(join(root, "scripts/apps.json"), "utf8"));
const out = join(root, "showcase/src/icons-in-use.json");

// The design system's named icons (Microphone → Mic02Icon), so <Microphone /> in an app counts as Mic02Icon.
const named = Object.fromEntries([...readFileSync(join(root, "src/react/icons.tsx"), "utf8").matchAll(/export const (\w+) = icon\((\w+Icon)\b/g)].map((m) => [m[1], m[2]]));
// The library exports each icon under several names; report the canonical "…Icon" one.
const canonical = new Map();
for (const [k, v] of Object.entries(Huge)) if (k.endsWith("Icon") && Array.isArray(v) && !canonical.has(v)) canonical.set(v, k);
const canon = (name) => (Huge[name] ? canonical.get(Huge[name]) : undefined);

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (["node_modules", "dist", "build", ".git", "src-tauri", "target"].includes(name) || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(tsx?|jsx?)$/.test(name)) yield p;
  }
}

const used = {};
const add = (icon, app) => icon && (used[icon] ??= []).includes(app) === false && used[icon].push(app);
for (const entry of apps) {
  const dir = entry.path.replace(/^~/, homedir());
  if (!existsSync(dir) || entry.check === false) continue;
  for (const f of files(join(dir, "src"))) {
    const text = readFileSync(f, "utf8");
    for (const m of text.matchAll(/\b([A-Z]\w*Icon)\b/g)) add(canon(m[1]), entry.name);
    if (/@tangi\/design\/react|from ["']@\/icons["']|from ["']\.\/icons/.test(text)) for (const m of text.matchAll(/<([A-Z]\w*)\b/g)) add(canon(named[m[1]]), entry.name);
  }
}

const sorted = Object.fromEntries(Object.entries(used).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(out, JSON.stringify(sorted, null, 2) + "\n");
console.log(`icons in use → ${basename(out)} (${Object.keys(sorted).length} icons across ${apps.filter((a) => existsSync(a.path.replace(/^~/, homedir()))).length} apps)`);
