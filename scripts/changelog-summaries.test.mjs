import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RELEASE_SUMMARIES, parseChangelogSummaries } from "../showcase/src/changelog-summaries.ts";

test("every version in CHANGELOG.md has a curated plain-language summary", () => {
  const md = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8");
  const versions = parseChangelogSummaries(md);
  assert.ok(versions.length >= 25);
  for (const version of versions) {
    assert.ok(Object.hasOwn(RELEASE_SUMMARIES, version.name), `missing summary for ${version.name}`);
    assert.ok(version.points.length > 0, `empty summary for ${version.name}`);
    for (const point of version.points) {
      assert.ok(!/^migration\b/i.test(point), `migration line leaked in ${version.name}`);
      assert.ok(!point.includes("—"), `em dash in ${version.name}: ${point}`);
    }
  }
});

test("unknown future releases fall back to clean non-migration bullets", () => {
  const sample = `## 2.0.0 · 2027-01-01

- **New voice cards:** Cleaner card layout. Extra details here.
- **Migration:** run update and remove old imports.
- Added \`NewButton\` for toolbars.
`;
  const [release] = parseChangelogSummaries(sample);
  assert.equal(release.name, "2.0.0");
  assert.equal(release.date, "2027-01-01");
  assert.deepEqual(release.points, [
    "New voice cards: Cleaner card layout.",
    "Added NewButton for toolbars.",
  ]);
});
