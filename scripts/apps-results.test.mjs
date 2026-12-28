import { test } from "node:test";
import assert from "node:assert/strict";
import { appsForShowcase } from "../showcase/src/apps-results.ts";

const finding = (file) => ({ rule: "test", file, line: 1, detail: file });
const result = () => ({ checked: "2026-01-01T00:00:00Z", apps: [
  { name: "Tangi Voice", path: "voice", icon: "Mic02Icon", findings: [finding("src/app/Voice.tsx"), finding("src/landing/Hero.tsx"), finding("src/landing-e/Hero.tsx"), finding("src/LandingERoot.tsx")] },
  { name: "Tangi Tweak", path: "tweak", icon: "BrowserIcon", notChecked: true },
  { name: "Tangi Flags", path: "flags", icon: "Flag02Icon", findings: [] },
  { name: "Tangi Studio (site)", path: "studio", icon: "Home01Icon", findings: [finding("src/main.jsx"), finding("src/tweak/Hero.jsx"), finding("src/tweak-b/Hero.jsx")] },
] });
const named = (rows, name) => rows.find((row) => row.name === name);
const files = (row) => row.findings?.map((item) => item.file);

test("app and landing findings are separated without changing the source", () => {
  const input = result();
  const rows = appsForShowcase(input).apps;
  assert.deepEqual(files(named(rows, "Tangi Voice")), ["src/app/Voice.tsx"]);
  assert.deepEqual(files(named(rows, "Tangi Voice (landing page)")), ["src/landing/Hero.tsx", "src/landing-e/Hero.tsx", "src/LandingERoot.tsx"]);
  assert.deepEqual(files(named(rows, "Tangi Tweak (landing page)")), ["src/tweak/Hero.jsx"]);
  assert.deepEqual(files(named(rows, "Tangi Studio (landing page)")), ["src/main.jsx"]);
  assert.equal(named(rows, "Tangi Flags (landing page)"), undefined);
  assert.equal(input.apps[0].findings.length, 4);
});

test("a stale snapshot does not report an unscanned landing page as clear", () => {
  const input = result();
  input.apps[3].findings = [finding("src/main.jsx")];
  let landing = named(appsForShowcase(input).apps, "Tangi Tweak (landing page)");
  assert.equal(landing.notChecked, true);
  assert.equal(landing.findings, undefined);
  input.apps[3].scannedScopes = ["tweak-landing"];
  landing = named(appsForShowcase(input).apps, "Tangi Tweak (landing page)");
  assert.deepEqual(landing.findings, []);
  assert.equal(landing.notChecked, undefined);
});

test("missing and unchecked projects stay unverified", () => {
  const input = result();
  input.apps[0] = { name: "Tangi Voice", path: "voice", icon: "Mic02Icon", missing: true };
  input.apps[3] = { name: "Tangi Studio (site)", path: "studio", icon: "Home01Icon", notChecked: true };
  const rows = appsForShowcase(input).apps;
  assert.equal(named(rows, "Tangi Voice (landing page)").missing, true);
  assert.equal(named(rows, "Tangi Tweak (landing page)").notChecked, true);
  assert.equal(named(rows, "Tangi Studio (landing page)").notChecked, true);
});

test("the existing hidden-app filter is applied before adding derived rows", () => {
  const input = result();
  input.apps.push({ name: "Tangi Cue", path: "cue", icon: "Mic01Icon", findings: [finding("src/cue.tsx")] });
  const rows = appsForShowcase(input, (name) => name !== "Tangi Cue").apps;
  assert.equal(named(rows, "Tangi Cue"), undefined);
});
