#!/usr/bin/env node
// tangi-design: keeps a project in step with the Tangi design system.
//   tangi-design sync     write/refresh the managed Tangi block in AGENTS.md (+ Copilot/Claude instruction files if present)
//   tangi-design update   install the newest released version, sync, and print the changes since the project last synced
//   tangi-design check    report version status, pending changes and drift (hard-coded colours, other icon libraries, …)
//   tangi-design info     show the installed version and where the guidelines are
// Works from a project's node_modules (`npx tangi-design …`) or straight from the design system repo
// (`node "/path/to/Tangi Design System/bin/tangi-design.mjs" check` inside a project that isn't connected yet).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { formatFindings, scan } from "./check.mjs";

const PKG_NAME = "@tangi/design";
const START = "<!-- tangi-design:start";
const END = "<!-- tangi-design:end -->";
const here = join(dirname(fileURLToPath(import.meta.url)), "..");
const cwd = process.cwd();
const args = process.argv.slice(3);

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const installedPath = () => join(cwd, "node_modules", PKG_NAME);
const installedPkg = () => (existsSync(join(installedPath(), "package.json")) ? readJson(join(installedPath(), "package.json")) : null);
const projectPkg = () => {
  const p = join(cwd, "package.json");
  if (!existsSync(p)) fail(`No package.json in ${cwd}. Run this from the project root.`);
  return readJson(p);
};
const depSpec = (pkg) => pkg.dependencies?.[PKG_NAME] ?? pkg.devDependencies?.[PKG_NAME];

function fail(msg) {
  console.error(`tangi-design: ${msg}`);
  process.exit(1);
}

function packageManager() {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  if (existsSync(join(cwd, "bun.lockb")) || existsSync(join(cwd, "bun.lock"))) return "bun";
  return "npm";
}

/** "github:owner/repo#v0.1.0" → { base, ref, remote } */
function parseGitSpec(spec) {
  if (!spec) return null;
  const [base, ref = ""] = spec.split("#");
  if (base.startsWith("github:")) return { base, ref, remote: `https://github.com/${base.slice(7)}.git` };
  if (/^[\w.-]+\/[\w.-]+$/.test(base)) return { base: `github:${base}`, ref, remote: `https://github.com/${base}.git` };
  if (base.startsWith("git+")) return { base, ref, remote: decodeURI(base.slice(4)) };
  if (base.startsWith("git@") || base.endsWith(".git")) return { base, ref, remote: base };
  return null;
}

/** link:/path or file:/path → absolute path of the design system checkout. */
function localSource(spec) {
  const m = spec?.match(/^(?:link|file):(.+)$/);
  if (!m) return null;
  const p = decodeURI(m[1]);
  return isAbsolute(p) ? p : resolve(cwd, p);
}

const semver = (v) => v.replace(/^v/, "").split(".").map(Number);
const newer = (a, b) => {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};

function latestTag(remote) {
  const out = execFileSync("git", ["ls-remote", "--tags", "--refs", remote], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const tags = out.split("\n").map((l) => l.split("refs/tags/")[1]).filter((t) => t && /^v\d+\.\d+\.\d+$/.test(t));
  return tags.sort((a, b) => (newer(a, b) ? -1 : 1))[0];
}

/** Where the newest design system lives and which version it is. */
function latest(spec) {
  const local = localSource(spec);
  if (local && existsSync(join(local, "package.json"))) return { version: readJson(join(local, "package.json")).version, dir: local };
  const git = parseGitSpec(spec);
  if (git) {
    try {
      const tag = latestTag(git.remote);
      if (tag) return { version: tag.slice(1), tag };
    } catch {
      return { version: null, error: `couldn't reach ${git.remote}` };
    }
  }
  // Not connected (or a registry spec): this script's own checkout is the best answer we have.
  return { version: readJson(join(here, "package.json")).version, dir: here };
}

/** The version this project last synced to (and applied the changes of), as written in its AGENTS.md block. */
function syncedVersion() {
  const p = join(cwd, "AGENTS.md");
  if (!existsSync(p)) return null;
  const text = readFileSync(p, "utf8");
  const s = text.indexOf(START);
  if (s === -1) return null;
  return text.slice(s).match(/`@tangi\/design` v(\d+\.\d+\.\d+)/)?.[1] ?? null;
}

function changelogBetween(dir, from, to) {
  const p = join(dir, "CHANGELOG.md");
  if (!existsSync(p)) return "";
  return readFileSync(p, "utf8")
    .split(/^(?=## )/m)
    .filter((s) => {
      const m = s.match(/^## v?(\d+\.\d+\.\d+)/);
      return m && (!from || newer(m[1], from)) && (!to || !newer(m[1], to));
    })
    .join("")
    .trim();
}

function sync({ quiet = false } = {}) {
  const pkg = installedPkg();
  if (!pkg) fail(`${PKG_NAME} isn't installed in this project yet. See "Use it in a project" in the design system README.`);
  const spec = depSpec(projectPkg()) ?? "unknown";
  const block = readFileSync(join(installedPath(), "templates/AGENTS.project.md"), "utf8")
    .replaceAll("{{version}}", pkg.version)
    .replaceAll("{{source}}", `installed from \`${spec}\``)
    .trim();

  const targets = [join(cwd, "AGENTS.md")];
  for (const extra of [".github/copilot-instructions.md", "CLAUDE.md"]) if (existsSync(join(cwd, extra))) targets.push(join(cwd, extra));

  for (const file of targets) {
    const before = existsSync(file) ? readFileSync(file, "utf8") : "";
    const s = before.indexOf(START);
    const e = before.indexOf(END);
    const after =
      s !== -1 && e !== -1 ? before.slice(0, s) + block + before.slice(e + END.length) : (before.trimEnd() ? before.trimEnd() + "\n\n" : "") + block + "\n";
    if (after !== before) {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, after);
      if (!quiet) console.log(`✓ ${relative(cwd, file)}: Tangi design system block ${s === -1 ? "added" : "refreshed"} (v${pkg.version})`);
    } else if (!quiet) console.log(`✓ ${relative(cwd, file)}: already up to date (v${pkg.version})`);
  }
}

function update() {
  const spec = depSpec(projectPkg());
  if (!spec) fail(`${PKG_NAME} is not a dependency of this project. See "Use it in a project" in the design system README.`);
  const pm = packageManager();
  const before = syncedVersion() ?? installedPkg()?.version ?? null;
  const git = parseGitSpec(spec);

  if (localSource(spec)) {
    console.log(`${PKG_NAME} is linked to ${localSource(spec)}, so its files are always current. Nothing to download.`);
  } else if (git) {
    const tag = latestTag(git.remote);
    if (!tag) fail(`No release tags (vX.Y.Z) found on ${git.remote}.`);
    if (git.ref === tag) console.log(`Already on the newest release (${tag}).`);
    else {
      console.log(`Updating ${PKG_NAME}: ${git.ref || "untagged"} → ${tag} with ${pm}…`);
      execFileSync(pm, pm === "npm" ? ["install", `${git.base}#${tag}`] : ["add", `${git.base}#${tag}`], { stdio: "inherit" });
    }
  } else {
    console.log(`Updating ${PKG_NAME} (${spec}) with ${pm}…`);
    execFileSync(pm, ["update", PKG_NAME], { stdio: "inherit" });
  }

  const now = installedPkg().version;
  const notes = changelogBetween(installedPath(), before, now);
  sync();
  console.log(`\n${PKG_NAME} ${before ?? "?"} → ${now}`);
  if (notes) console.log(`\nChanges since ${before ?? "the start"}. Apply every Migration note:\n\n${notes}\n`);
  else console.log("No changes to apply.");
}

function check() {
  const json = args.includes("--json");
  const pkg = projectPkg();
  const spec = depSpec(pkg);
  const installed = installedPkg();
  const newest = latest(spec);
  const synced = syncedVersion();
  const tokensPath = [join(installedPath(), "dist/tokens.json"), join(newest.dir ?? here, "dist/tokens.json"), join(here, "dist/tokens.json")].find(existsSync);
  const result = scan(cwd, { tokens: tokensPath ? readJson(tokensPath) : null, ignore: pkg.tangiDesign?.ignore ?? [] });

  const status = [];
  let behind = false;
  if (!spec || !installed) {
    status.push(`✗ Not connected: ${PKG_NAME} isn't installed here. Newest design system: v${newest.version}.`);
    status.push(`  To connect, follow "Use it in a project" in ${join(newest.dir ?? here, "README.md")}.`);
    behind = true;
  } else {
    status.push(`${PKG_NAME} v${installed.version} (${spec})${newest.version ? `, newest v${newest.version}` : ` (${newest.error})`}`);
    if (newest.version && newer(newest.version, installed.version)) {
      status.push(`✗ Behind: run \`npx tangi-design update\`.`);
      behind = true;
    }
    if (!synced) {
      status.push("✗ AGENTS.md has no Tangi design system block: run `npx tangi-design sync`.");
      behind = true;
    } else if (newest.version && newer(newest.version, synced)) {
      const notes = changelogBetween(newest.dir ?? installedPath(), synced, newest.version);
      status.push(`✗ Changes since this project last synced (v${synced}) haven't been applied: run \`npx tangi-design update\` and apply them.`);
      if (notes) status.push(notes.replace(/^/gm, "    "));
      behind = true;
    } else status.push(`✓ Synced to v${synced}.`);
  }

  if (json) console.log(JSON.stringify({ installed: installed?.version ?? null, newest: newest.version, synced, behind, ...result }, null, 2));
  else console.log(`${status.join("\n")}\n\n${formatFindings(result)}`);
  process.exit(behind || result.findings.length ? 1 : 0);
}

function info() {
  const v = installedPkg()?.version;
  console.log(
    `${PKG_NAME} ${v ? `v${v}` : "(not installed)"}\nspec: ${depSpec(projectPkg()) ?? "(not a dependency here)"}\nsynced: ${syncedVersion() ? `v${syncedVersion()}` : "(no AGENTS.md block)"}\nguidelines: node_modules/${PKG_NAME}/GUIDELINES.md\nchangelog: node_modules/${PKG_NAME}/CHANGELOG.md`,
  );
}

const cmd = process.argv[2];
if (cmd === "sync" || cmd === "init") sync();
else if (cmd === "update" || cmd === "pull") update();
else if (cmd === "check" || cmd === "doctor") check();
else if (cmd === "info") info();
else {
  console.log(
    "Usage: tangi-design <sync|update|check|info>\n  sync    add/refresh the Tangi block in AGENTS.md\n  update  install the newest release, sync, print the changes to apply\n  check   version status, pending changes and drift (exits 1 if anything is off; --json for machines)\n  info    show the installed version",
  );
  process.exit(cmd ? 1 : 0);
}
