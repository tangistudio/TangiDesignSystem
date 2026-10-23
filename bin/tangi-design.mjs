#!/usr/bin/env node
// tangi-design: keeps a project in step with the Tangi design system.
//   tangi-design sync     write/refresh the managed Tangi block in AGENTS.md (+ Copilot/Claude instruction files if present)
//   tangi-design update   install the newest released version, sync, and print the changelog since the old version
//   tangi-design info     show the installed version and where the guidelines are
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const PKG_NAME = "@tangi/design";
const START = "<!-- tangi-design:start";
const END = "<!-- tangi-design:end -->";
const here = join(dirname(fileURLToPath(import.meta.url)), "..");
const cwd = process.cwd();

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const installedPkg = () => {
  const p = join(cwd, "node_modules", PKG_NAME, "package.json");
  return existsSync(p) ? readJson(p) : readJson(join(here, "package.json"));
};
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

/** "github:owner/repo#v0.1.0" → { base: "github:owner/repo", ref: "v0.1.0", remote: "https://github.com/owner/repo.git" } */
function parseGitSpec(spec) {
  if (!spec) return null;
  const [base, ref = ""] = spec.split("#");
  if (base.startsWith("github:")) return { base, ref, remote: `https://github.com/${base.slice(7)}.git` };
  if (/^[\w.-]+\/[\w.-]+$/.test(base)) return { base: `github:${base}`, ref, remote: `https://github.com/${base}.git` };
  if (base.startsWith("git+")) return { base, ref, remote: decodeURI(base.slice(4)) };
  if (base.startsWith("git@") || base.endsWith(".git")) return { base, ref, remote: base };
  return null;
}

const semver = (v) => v.replace(/^v/, "").split(".").map(Number);
const newer = (a, b) => {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};

function latestTag(remote) {
  const out = execFileSync("git", ["ls-remote", "--tags", "--refs", remote], { encoding: "utf8" });
  const tags = out.split("\n").map((l) => l.split("refs/tags/")[1]).filter((t) => t && /^v\d+\.\d+\.\d+$/.test(t));
  return tags.sort((a, b) => (newer(a, b) ? -1 : 1))[0];
}

function sync() {
  const version = installedPkg().version;
  const spec = depSpec(projectPkg()) ?? "not installed yet";
  const block = readFileSync(join(here, "templates/AGENTS.project.md"), "utf8")
    .replaceAll("{{version}}", version)
    .replaceAll("{{source}}", `installed from \`${spec}\``)
    .trim();

  const targets = [join(cwd, "AGENTS.md")];
  for (const extra of [".github/copilot-instructions.md", "CLAUDE.md"]) if (existsSync(join(cwd, extra))) targets.push(join(cwd, extra));

  for (const file of targets) {
    const before = existsSync(file) ? readFileSync(file, "utf8") : "";
    const s = before.indexOf(START);
    const e = before.indexOf(END);
    const after =
      s !== -1 && e !== -1
        ? before.slice(0, s) + block + before.slice(e + END.length)
        : (before.trimEnd() ? before.trimEnd() + "\n\n" : "") + block + "\n";
    if (after !== before) {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, after);
      console.log(`✓ ${relative(cwd, file)}: Tangi design system block ${s === -1 ? "added" : "refreshed"} (v${version})`);
    } else console.log(`✓ ${relative(cwd, file)}: already up to date (v${version})`);
  }
}

function changelogSince(oldVersion) {
  const p = join(cwd, "node_modules", PKG_NAME, "CHANGELOG.md");
  if (!existsSync(p)) return "";
  const sections = readFileSync(p, "utf8").split(/^(?=## )/m);
  return sections
    .filter((s) => {
      const m = s.match(/^## v?(\d+\.\d+\.\d+)/);
      return m && (!oldVersion || newer(m[1], oldVersion));
    })
    .join("")
    .trim();
}

function update() {
  const pkg = projectPkg();
  const spec = depSpec(pkg);
  const pm = packageManager();
  const oldVersion = existsSync(join(cwd, "node_modules", PKG_NAME, "package.json")) ? installedPkg().version : null;
  const git = parseGitSpec(spec);

  if (spec?.startsWith("link:")) {
    console.log(`${PKG_NAME} is linked (${spec}), so it is always the live design system. Nothing to download.`);
  } else if (git) {
    const tag = latestTag(git.remote);
    if (!tag) fail(`No release tags (vX.Y.Z) found on ${git.remote}.`);
    if (git.ref === tag) console.log(`Already on the newest release (${tag}).`);
    else {
      console.log(`Updating ${PKG_NAME}: ${git.ref || "untagged"} → ${tag} with ${pm}…`);
      const args = pm === "npm" ? ["install", `${git.base}#${tag}`] : ["add", `${git.base}#${tag}`];
      execFileSync(pm, args, { stdio: "inherit" });
    }
  } else if (spec) {
    console.log(`Updating ${PKG_NAME} (${spec}) with ${pm}…`);
    execFileSync(pm, ["update", PKG_NAME], { stdio: "inherit" });
  } else fail(`${PKG_NAME} is not a dependency of this project. See the design system README for how to add it.`);

  sync();
  const newVersion = installedPkg().version;
  const notes = changelogSince(oldVersion);
  console.log(`\n${PKG_NAME} ${oldVersion ?? "?"} → ${newVersion}`);
  if (notes) console.log(`\nChanges since ${oldVersion ?? "the start"} (apply every Migration note):\n\n${notes}\n`);
  else console.log("No changelog entries to apply.");
}

function info() {
  const v = installedPkg().version;
  console.log(`${PKG_NAME} v${v}\nspec: ${depSpec(projectPkg()) ?? "(not a dependency here)"}\nguidelines: node_modules/${PKG_NAME}/GUIDELINES.md\nchangelog: node_modules/${PKG_NAME}/CHANGELOG.md`);
}

const cmd = process.argv[2];
if (cmd === "sync" || cmd === "init") sync();
else if (cmd === "update" || cmd === "pull") update();
else if (cmd === "info") info();
else {
  console.log("Usage: tangi-design <sync|update|info>\n  sync    add/refresh the Tangi block in AGENTS.md\n  update  install the newest release, sync, print the changelog since your version\n  info    show the installed version");
  process.exit(cmd ? 1 : 0);
}
