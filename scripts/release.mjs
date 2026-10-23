// Release a new version: `pnpm release patch|minor|major`.
// Moves the CHANGELOG's "Unreleased" notes under the new version, bumps package.json, rebuilds dist/,
// commits, tags vX.Y.Z and pushes if there is a remote. Projects then pick it up with `npx tangi-design update`.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: root, encoding: "utf8", ...opts });
const fail = (m) => (console.error(`release: ${m}`), process.exit(1));

const bump = process.argv[2];
if (!["patch", "minor", "major"].includes(bump)) fail("usage: pnpm release patch|minor|major");
if (run("git", ["status", "--porcelain"]).trim()) fail("commit or stash your changes first (the release commit should only contain the release).");

const changelogPath = join(root, "CHANGELOG.md");
const changelog = readFileSync(changelogPath, "utf8");
const m = changelog.match(/^## Unreleased\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m);
if (!m || !m[1].trim()) fail('add what changed under "## Unreleased" in CHANGELOG.md first.');

const pkgPath = join(root, "package.json");
const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
const [maj, min, pat] = pkg.version.split(".").map(Number);
const version = bump === "major" ? `${maj + 1}.0.0` : bump === "minor" ? `${maj}.${min + 1}.0` : `${maj}.${min}.${pat + 1}`;
const now = new Date();
const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

pkg.version = version;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
writeFileSync(changelogPath, changelog.replace(/^## Unreleased\s*\n/m, `## Unreleased\n\n## ${version} · ${date}\n\n`));

run("pnpm", ["build"], { stdio: "inherit" });
run("git", ["add", "-A"]);
run("git", ["commit", "-m", `Release v${version}`]);
run("git", ["tag", "-a", `v${version}`, "-m", `v${version}`]);
console.log(`Released v${version}.`);

if (run("git", ["remote"]).trim()) {
  run("git", ["push", "--follow-tags"], { stdio: "inherit" });
  console.log("Pushed. Projects can now run `npx tangi-design update`.");
} else console.log("No git remote yet, so nothing was pushed.");
