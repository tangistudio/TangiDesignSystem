import { test } from "node:test";
import assert from "node:assert/strict";
import { hasUnshownStyles, styleClasses, unshownComponents } from "../showcase/src/where-used.ts";

test("collects component names from selectors, not declarations", () => {
  const css = `.tg-menu__item:hover, .tg-menu--wide { color: var(--tangi-ink); }
    .tg-code-box > .tg-code { color: var(--tangi-app); }
    :where(.tg-field-box, .tg-on-page) { --tg-control: 1; }`;
  assert.deepEqual(styleClasses(css), ["code", "code-box", "field-box", "menu", "on-page"]);
});

test("unknown components remain in the audit, while documented exclusions don't", () => {
  assert.deepEqual(unshownComponents(["code", "helper", "new-component"], ["code"], ["helper"]), ["new-component"]);
});

test("the dialog can report styles missing from showcase examples", () => {
  assert.equal(hasUnshownStyles(["tg-code", "tg-helper"], ["code", "helper"], ["code"]), true);
  assert.equal(hasUnshownStyles(["tg-code", "tk-keyword"], ["code", "helper"], ["code"]), false);
  assert.equal(hasUnshownStyles(["tg-not-in-stylesheets"], ["code"], ["code"]), false);
});
