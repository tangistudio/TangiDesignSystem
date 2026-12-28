// `tangi-design check`: finds where a project has drifted from the Tangi design system.
// Mechanical checks only (colours, palettes, icon libraries, fonts, punctuation); the rest of wording and layout is left to the agent and GUIDELINES.md.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";

const SCAN_EXT = new Set([".css", ".scss", ".sass", ".less", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".vue", ".svelte", ".html", ".astro"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "out", ".git", ".next", ".nuxt", ".svelte-kit", ".turbo", ".vite", "coverage", "target", "src-tauri", "public", "vendor"]);
const MAX_BYTES = 400_000;

const OTHER_ICON_LIBS = ["lucide-react", "lucide", "@phosphor-icons/react", "phosphor-react", "react-icons", "@heroicons/react", "@fortawesome", "@mui/icons-material", "@tabler/icons-react", "@radix-ui/react-icons", "react-feather", "@iconify/react"];
const TW_PALETTE = "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const TW_PREFIX = "bg|text|border|border-[trblxyse]|ring|ring-offset|fill|stroke|from|via|to|outline|divide|placeholder|accent|caret|decoration|shadow";

const RULES = {
  "icon-library": "Another icon library. Use the Tangi set: named icons from @tangi/design/react, or <Icon icon={…Icon} /> from @tangi/design/icons.",
  "direct-hugeicons": "Hugeicons imported directly. Import the icon data from @tangi/design/icons and render it with its <Icon>, so size, stroke and the filled variant match.",
  "hex-colour": "Hard-coded colour. Use a Tangi token (Tailwind bg-app, text-ink-dull…; CSS var(--tangi-…)), or the Tangi palette for tags and charts (bg-green-faint, var(--tangi-blue)). In drawings only, an art-* illustration colour (var(--tangi-art-…), ART from @tangi/design/tokens).",
  "tailwind-palette": "Colour outside the Tangi palette. Use Tangi colour classes (bg-app-box, text-ink-dull, bg-accent), the interface tones (bg-green-faint, text-red-ink) or a Tangi ramp (bg-blue-300; hues red…stone, steps 100–900).",
  "web-font": "Web font or custom font-family. Tangi uses system fonts via var(--tangi-font-sans|mono|note|hand|display).",
  "font-size": "Font size outside the Tangi type scale. Use a text token (Tailwind text-xs|sm|md|base|lg|xl…; CSS var(--tangi-text-…)). Relative sizes (em, %) are fine.",
  shadow: "A shadow that isn't Tangi's. Things on the page get a line, no shadow; everything that floats uses var(--tangi-shadow-float) (Tailwind shadow-float); a bar always over content (a dock) uses shadow-bar.",
  "tooltip-length": "A tooltip longer than one short line. Keep it to a few words on one line (32 characters at most), and don't repeat the button's own words.",
  wording: "Words people read break the Tangi punctuation rules: no em dashes (use a full stop or a comma) and no comma before \"and\", \"or\" or \"but\".",
  "tg-copy": "A tg-* style defined in this project. Those classes belong to the package: load its CSS (@tangi/design/styles.css) and delete the local copy. To change one, run npx tangi-design propose.",
  "component-copy": "A component with the same name as one in @tangi/design, defined in this project. Import the package one and delete the copy; if it's missing something, run npx tangi-design propose instead of keeping a local version.",
  "window-size": "The app's first window isn't Tangi's size. Every Tangi desktop app opens at 1080 × 770 (windows[0] in src-tauri/tauri.conf.json) and remembers each person's size with tauri-plugin-window-state.",
  "segmented-stretch": "A Segmented control stretched to fill its space. It's always as wide as its options: delete the width (w-full, width: 100%) and the flex-1 on its options.",
  "theme-default": "The app starts in light or dark. Everyone starts on System (light or dark like their computer) until they pick one, which is remembered: useTheme() with no argument, and themeScript's fallback \"system\".",
  spinner: "Spinning wait indicator. Use BusyRing or a busy Button: its ring fills instead of spinning, with real progress when known and words saying what's happening.",
  "tangi-copy": "A Tangi value set in this project. Don't copy or override --tangi-* values (or bridge them to local ones); delete it and use the package's value. If it doesn't fit, run npx tangi-design propose.",
};

function globToRegExp(glob) {
  const g = glob.replace(/\\/g, "/").replace(/^\.\//, "");
  let re = "";
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === "*" && g[i + 1] === "*") (re += ".*", i++, g[i + 1] === "/" && i++);
    else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else re += /[.+^${}()|[\]\\]/.test(c) ? `\\${c}` : c;
  }
  return new RegExp(`^${re}(/.*)?$`);
}

function walk(dir, root, ignore, out) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") && name !== ".storybook") continue;
    const full = join(dir, name);
    const rel = relative(root, full).split(sep).join("/");
    if (ignore.some((r) => r.test(rel))) continue;
    const st = statSync(full);
    if (st.isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(full, root, ignore, out);
    } else if (SCAN_EXT.has(extname(name)) && st.size <= MAX_BYTES && !/\.(test|spec|stories|d)\.[cm]?[jt]sx?$/.test(name)) out.push(rel);
  }
  return out;
}

/** hex value → token names, so findings can say which token a colour probably is. */
function tokenIndex(tokens) {
  const idx = new Map();
  const add = (hex, name) => {
    const k = hex.toLowerCase();
    if (!idx.has(k)) idx.set(k, new Set());
    idx.get(k).add(name);
  };
  for (const theme of ["light", "dark"]) for (const [n, v] of Object.entries(tokens.color?.[theme] ?? {})) add(v, n);
  for (const [n, v] of Object.entries(tokens.brand ?? {})) add(v, n);
  for (const theme of ["light", "dark"]) for (const [n, v] of Object.entries(tokens.art?.colors?.[theme] ?? {})) add(v, n);
  return idx;
}

const expandHex = (h) => (h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h.slice(0, 7)).toLowerCase();

export function scan(cwd, { tokens, exports = [], ignore = [] } = {}) {
  const ignoreRe = ignore.map(globToRegExp);
  const roots = ["src", "app", "pages", "components", "lib", "styles"].filter((d) => existsSync(join(cwd, d)));
  const files = roots.length ? roots.flatMap((d) => walk(join(cwd, d), cwd, ignoreRe, [])) : walk(cwd, cwd, ignoreRe, []);
  for (const f of ["index.html"]) if (existsSync(join(cwd, f)) && !files.includes(f)) files.push(f);

  const byToken = tokens ? tokenIndex(tokens) : new Map();
  // Tangi has its own 100–900 ramps for these hues, so e.g. bg-blue-300 is on-system.
  const tangiHues = new Set(Object.keys(tokens?.palette?.hues ?? {}));
  const rampSteps = new Set(tokens?.palette?.rampSteps ?? []);
  const findings = [];
  // px → nearest text token, so findings can suggest one.
  const sizes = Object.entries(tokens?.text ?? {}).map(([n, v]) => {
    const raw = String(v?.value ?? v);
    return [n, parseFloat(raw) * (raw.endsWith("rem") ? 16 : 1)];
  });
  const nearestText = (px) => sizes.reduce((best, s) => (!best || Math.abs(s[1] - px) < Math.abs(best[1] - px) ? s : best), null)?.[0];
  const sizeHint = (raw, px) => (nearestText(px) ? `${raw} → text-${nearestText(px)}` : raw);
  const twPalette = new RegExp(`(?<![\\w-])(?:[a-z-]+:)*(?:${TW_PREFIX})-(?:${TW_PALETTE})-(?:50|[1-9]00|950)(?:\\/\\d+)?(?![\\w-])`, "g");
  const iconImport = new RegExp(`(?:from\\s+|import\\s+|require\\()\\s*["'](${OTHER_ICON_LIBS.map((l) => l.replace(/[/@-]/g, (m) => `\\${m}`)).join("|")})(?:/[^"']*)?["']`);
  const hugeImport = /from\s+["']@hugeicons\/(?:react|core-free-icons)["']/;
  // Components the package exports, so a local function or const with the same name is a copy.
  const names = exports.filter((n) => /^[A-Z][A-Za-z0-9]{2,}$/.test(n));
  const componentDef = names.length ? new RegExp(`^\\s*(?:export\\s+)?(?:default\\s+)?(?:function\\s+(${names.join("|")})\\b|const\\s+(${names.join("|")})\\s*(?::[^=]+)?=\\s*(?:forwardRef|memo|\\(|function))`) : null;

  for (const file of files) {
    const text = readFileSync(join(cwd, file), "utf8");
    const lines = text.split("\n");
    // A wrapper that imports the package component under another name (LanguagePicker as Picker) isn't a copy.
    const wraps = new Set([...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']@tangi\/design[^"']*["']/g)].flatMap((m) => [...m[1].matchAll(/\b([A-Z]\w*)\s+as\b/g)].map((x) => x[1])));
    const isStyle = /\.(css|scss|sass|less)$/.test(file);
    // CSS inside a page's <style> counts as style too (Flags kept its own copy of the package's CSS there).
    const hasStyleTags = /\.(html|astro|vue|svelte)$/.test(file);
    let inStyleTag = false;
    let inTangiBlock = false;
    let inBlockComment = false;
    lines.forEach((line, i) => {
      if (/tangi-exception:/.test(line) || /tangi-exception:/.test(lines[i - 1] ?? "")) return;
      if (/tangi-design-ignore-start/.test(line)) inTangiBlock = true;
      if (/tangi-design-ignore-end/.test(line)) inTangiBlock = false;
      if (inTangiBlock) return;
      if (hasStyleTags && /<style\b/i.test(line)) inStyleTag = true;
      const css = isStyle || inStyleTag;
      if (hasStyleTags && /<\/style>/i.test(line)) inStyleTag = false;
      const at = { file, line: i + 1 };
      const wasInComment = inBlockComment;
      const opens = line.lastIndexOf("/*"), closes = line.lastIndexOf("*/");
      if (opens > closes) inBlockComment = true;
      else if (closes > -1) inBlockComment = false;
      const trimmed = line.trim();
      const comment = trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*");

      const icon = line.match(iconImport);
      if (icon) findings.push({ rule: "icon-library", ...at, detail: icon[1] });
      else if (hugeImport.test(line)) findings.push({ rule: "direct-hugeicons", ...at, detail: "@hugeicons" });

      if (!comment) {
        for (const m of line.matchAll(/#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-zA-Z_-])/g)) {
          const before = line.slice(0, m.index);
          if (/(?:url\(|href=|id=|["']#[\w-]*$)/.test(before.slice(-6)) || /&$/.test(before)) continue;
          if (isStyle || /(?:color|colour|fill|stroke|background|border|shadow|stop|#)/i.test(line) || /["'`]#[0-9a-fA-F]{3,8}["'`]/.test(line)) {
            const tok = byToken.get(expandHex(m[0]));
            findings.push({ rule: "hex-colour", ...at, detail: tok ? `${m[0]} → ${[...tok].join(" / ")}` : m[0] });
          }
        }
        for (const m of line.matchAll(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+|hsla?\(\s*\d+/g)) findings.push({ rule: "hex-colour", ...at, detail: m[0] + "…)" });
        for (const m of line.matchAll(twPalette)) {
          const [, hue, step] = m[0].match(new RegExp(`-(${TW_PALETTE})-(\\d+)`)) ?? [];
          if (tangiHues.has(hue) && rampSteps.has(Number(step))) continue;
          findings.push({ rule: "tailwind-palette", ...at, detail: m[0] });
        }
        for (const m of line.matchAll(/(?<![\w-])(--tangi-[\w-]+)(["'`]?)\s*:(?!:)|setProperty\(\s*["'`](--tangi-[\w-]+)/g)) {
          if (m[3] || css || m[2]) findings.push({ rule: "tangi-copy", ...at, detail: m[1] ?? m[3] });
        }
        if (css) for (const m of line.matchAll(/(?:^|[\s,}>+~])\.(tg-[\w-]+)[^{};]*\{/g)) findings.push({ rule: "tg-copy", ...at, detail: "." + m[1] });
        if (componentDef && /\.(tsx|jsx|ts|js)$/.test(file)) {
          const c = line.match(componentDef);
          if (c && !wraps.has(c[1] ?? c[2])) findings.push({ rule: "component-copy", ...at, detail: c[1] ?? c[2] });
        }
        const px = (n, unit) => +n * (unit === "rem" ? 16 : 1);
        for (const m of line.matchAll(/font-size\s*:\s*(\d*\.?\d+)(px|rem)\b/gi)) findings.push({ rule: "font-size", ...at, detail: sizeHint(m[0], px(m[1], m[2])) });
        for (const m of line.matchAll(/fontSize\s*:\s*(?:(\d*\.?\d+)(?=\s*[,}])|["'`](\d*\.?\d+)(px|rem)["'`])/g)) findings.push({ rule: "font-size", ...at, detail: sizeHint(m[0], px(m[1] ?? m[2], m[3])) });
        for (const m of line.matchAll(/(?<![\w-])text-\[(\d*\.?\d+)(px|rem)\]/g)) findings.push({ rule: "font-size", ...at, detail: sizeHint(m[0], px(m[1], m[2])) });
        for (const m of line.matchAll(/(?<![\w-])(?:[a-z-]+:)*shadow-(?:sm|md|lg|xl|2xl|inner|\[[^\]]+\])(?![\w-])/g)) findings.push({ rule: "shadow", ...at, detail: m[0] });
        // A value on the next lines (box-shadow:\n  0 1px …) counts too.
        const bs = (line.match(/box-?[sS]hadow\s*:\s*$/) ? [line.trim(), (lines[i + 1] ?? "").trim()] : line.match(/box-?[sS]hadow\s*:\s*["'`]?([^;"'`}]*)/));
        if (bs && bs[1].trim() && !/^(none|inherit|initial|unset|var\(--tangi-shadow-(?:float|bar)\)|inset\b|0 0 0 \d)/.test(bs[1].trim())) findings.push({ rule: "shadow", ...at, detail: bs[0].trim().slice(0, 60) });
        if (!isStyle && !wasInComment) {
          for (const m of line.matchAll(/(?:<Tooltip[^>]*?\slabel|<[a-z][\w-]*\b[^>]*?\stitle|\s(?:tooltip|disabledReason))=(?:"([^"]{33,})"|\{["'`]([^"'`]{33,})["'`]\})/g)) findings.push({ rule: "tooltip-length", ...at, detail: (m[1] ?? m[2]).slice(0, 60) });
        }
        if (!isStyle && !wasInComment) {
          const words = line.replace(/\s\/\/\s.*$|\/\*.*?(\*\/|$)/g, "");
          for (const m of words.matchAll(/[\p{L}\p{N}.!?”"')]\s*—\s*[\p{L}\p{N}“"']|[\p{L}\p{N})”"'],\s+(?:and|or|but)\s+[\p{L}\p{N}“"']/gu)) findings.push({ rule: "wording", ...at, detail: "…" + words.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).trim() + "…" });
        }
        if (!wasInComment && /<Spinner\b|\banimate-spin\b|\btg-spinner\b|\banimation(?:-name)?\s*:\s*[^;}]*(?:\b|-)spin\b/.test(line)) findings.push({ rule: "spinner", ...at, detail: trimmed.slice(0, 90) });
        if (/tg-segmented(?:__option)?\]?:(?:w-full|flex-1|flex)\b|tg-segmented(?:__option)?\b[^{}]*\{[^}]*(?:width\s*:\s*100%|flex\s*:\s*1\b)/.test(line)) findings.push({ rule: "segmented-stretch", ...at, detail: trimmed.slice(0, 70) });
        if (/useTheme\(\s*["']light["']|useTheme\(\s*["']dark["']|getItem\(\s*["']tangi-theme["']\s*\)\s*\|\|\s*["'](?:light|dark)["']/.test(line)) findings.push({ rule: "theme-default", ...at, detail: trimmed.slice(0, 70) });
        if (/fonts\.googleapis|fonts\.gstatic|use\.typekit|@font-face/.test(line)) findings.push({ rule: "web-font", ...at, detail: trimmed.slice(0, 60) });
        else {
          const ff = line.match(/font-family\s*:\s*([^;]+)/i) ?? line.match(/fontFamily\s*:\s*["'`]([^"'`]+)/);
          if (ff && !/var\(--tangi-font|inherit|initial|unset|var\(--font-/.test(ff[1])) findings.push({ rule: "web-font", ...at, detail: ff[1].trim().slice(0, 50) });
        }
      }
    });
  }
  // The first window's size (src-tauri is skipped above, so its config is read on its own).
  const tauriConf = join(cwd, "src-tauri", "tauri.conf.json");
  if (existsSync(tauriConf)) {
    try {
      const conf = JSON.parse(readFileSync(tauriConf, "utf8"));
      const win = (conf.app?.windows ?? conf.tauri?.windows ?? [])[0];
      if (win && (win.width !== 1080 || win.height !== 770)) {
        const text = readFileSync(tauriConf, "utf8").split("\n");
        const line = text.findIndex((l) => /"(width|height)"\s*:/.test(l)) + 1 || 1;
        findings.push({ rule: "window-size", file: "src-tauri/tauri.conf.json", line, detail: `${win.width ?? "?"} × ${win.height ?? "?"} → 1080 × 770` });
      }
    } catch {}
  }
  return { files: files.length, findings };
}

export function formatFindings({ files, findings }, { limit = 8 } = {}) {
  if (!findings.length) return `✓ Scanned ${files} files: no drift found.`;
  const out = [`Scanned ${files} files: ${findings.length} place${findings.length === 1 ? "" : "s"} off the design system.`];
  for (const rule of Object.keys(RULES)) {
    const list = findings.filter((f) => f.rule === rule);
    if (!list.length) continue;
    const perFile = new Map();
    for (const f of list) perFile.set(f.file, (perFile.get(f.file) ?? 0) + 1);
    out.push(`\n✗ ${rule} (${list.length} in ${perFile.size} file${perFile.size === 1 ? "" : "s"}): ${RULES[rule]}`);
    for (const f of list.slice(0, limit)) out.push(`    ${f.file}:${f.line}  ${f.detail}`);
    if (list.length > limit) {
      const top = [...perFile].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([file, n]) => `${file} (${n})`).join(", ");
      out.push(`    … ${list.length - limit} more. Most in: ${top}`);
    }
  }
  out.push(`\nSilence a deliberate exception with a \`tangi-exception: why\` comment on (or above) the line, or list paths under "tangiDesign": { "ignore": [...] } in package.json.`);
  return out.join("\n");
}
