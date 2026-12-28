import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { appsForShowcase } from "../showcase/src/apps-results.ts";
import { appsWithReviews, proposalApp, sameReviewApp } from "../showcase/src/review-apps.ts";

const app = (name, source) => proposalApp({ app: name, source });

test("maps project names and landing sources to the correct app row", () => {
  assert.equal(app("dada", "src/app/screens/Voices.tsx:10"), "Tangi Voice");
  assert.equal(app("Tangi Voice", "src/landing-e/LandingHero.tsx:10"), "Tangi Voice (landing page)");
  assert.equal(app("dada", "src/LandingRoot.tsx:1"), "Tangi Voice (landing page)");
  assert.equal(app("tangitweak", "src/ui/popup/Popup.tsx:10"), "Tangi Tweak");
  assert.equal(app("tangi-studio", "src/tweak/main.jsx:TweakSetupPanel"), "Tangi Tweak (landing page)");
  assert.equal(app("tangi-studio", "src/main.jsx:10"), "Tangi Studio (landing page)");
  assert.equal(app("Tangi Flags", "index.html:1"), "Tangi Flags");
  assert.equal(app("tangi-voice-landing-page", "src/main.tsx"), "Tangi Voice (landing page)");
  assert.equal(app("tangi-tweak-landing-page", "src/main.tsx"), "Tangi Tweak (landing page)");
  assert.equal(app("A new project", "src/thing.tsx"), "A new project");
  assert.ok(sameReviewApp("A new project", "a-new-project"));
});

test("each current pending proposal belongs to one selectable row", () => {
  const snapshot = JSON.parse(readFileSync(new URL("../showcase/src/apps-check.json", import.meta.url), "utf8"));
  const base = appsForShowcase(snapshot, (name) => !["Tangi Cue", "Tangi Downloader", "Tangi Planner", "Moosh Planner"].includes(name)).apps;
  const root = new URL("../proposals/", import.meta.url);
  const pending = [];
  for (const dir of readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
    for (const name of readdirSync(new URL(`${dir.name}/`, root))) {
      if (!name.endsWith(".json") || name.endsWith(".shots.json")) continue;
      const p = JSON.parse(readFileSync(new URL(`${dir.name}/${name}`, root), "utf8"));
      if (!p.decision) pending.push(p);
    }
  }
  const rows = appsWithReviews(base, pending);
  assert.ok(pending.length > 0);
  for (const proposal of pending) {
    const matches = rows.filter((row) => sameReviewApp(row.name, proposalApp(proposal)));
    assert.equal(matches.length, 1, `${proposal.app}/${proposal.id}`);
  }
});

test("unknown apps remain accessible and do not duplicate known rows", () => {
  const rows = [{ name: "Tangi Voice", path: "voice", icon: "Mic02Icon" }];
  const proposals = [{ app: "dada" }, { app: "A New App" }, { app: "a-new-app" }];
  const withReviews = appsWithReviews(rows, proposals);
  assert.deepEqual(withReviews.map((row) => row.name), ["Tangi Voice", "A New App"]);
  assert.equal(withReviews[1].notConfigured, true);
  assert.equal(rows.length, 1);
});
