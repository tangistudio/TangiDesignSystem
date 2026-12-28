// Runs `tangi-design check` in every app listed in scripts/apps.json and writes showcase/src/apps-check.json for the showcase's Apps page.
// `--stdout` prints the results instead (the showcase's dev server uses that for "Check again"). Missing folders are listed as not on this computer.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const apps = JSON.parse(readFileSync(join(root, "scripts/apps.json"), "utf8"));
const cli = join(root, "bin/tangi-design.mjs");

function checkApp(app) {
  const dir = app.path.replace(/^~/, homedir());
  if (!existsSync(dir)) return { ...app, missing: true };
  // Not checked yet (e.g. Tweak, until its owner says yes): listed, but check isn't run in its folder.
  if (app.check === false) return { ...app, notChecked: true };
  let out;
  try {
    out = execFileSync(process.execPath, [cli, "check", "--json"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 64 * 1024 * 1024 });
  } catch (e) {
    // check exits 1 when it finds drift; the JSON is still on stdout.
    out = e.stdout;
    if (!out?.trim().startsWith("{")) return { ...app, error: String(e.stderr || e.message).trim().split("\n")[0] };
  }
  const { installed, newest, synced, behind, files, findings } = JSON.parse(out);
  // Record which landing-page folders existed during this scan. An older snapshot without this
  // evidence must not report a newly added landing page as having no drift.
  const scannedScopes = [
    ...(app.name === "Tangi Voice" && existsSync(join(dir, "src/landing")) ? ["voice-landing"] : []),
    ...(app.name === "Tangi Studio (site)" && existsSync(join(dir, "src/tweak")) ? ["tweak-landing"] : []),
  ];
  return { ...app, installed, newest, synced, behind, files, findings, scannedScopes };
}

const result = { checked: new Date().toISOString(), apps: apps.map(checkApp) };

if (process.argv.includes("--stdout")) process.stdout.write(JSON.stringify(result));
else {
  writeFileSync(join(root, "showcase/src/apps-check.json"), JSON.stringify(result, null, 2) + "\n");
  const drift = result.apps.filter((a) => a.findings?.length);
  console.log(`apps check → apps-check.json (${result.apps.length} apps, ${drift.length} with drift)`);
}
