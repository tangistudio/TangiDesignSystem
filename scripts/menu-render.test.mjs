// Run after `pnpm build`: the public menu APIs retain their existing markup and accessibility semantics.
import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MenuItem, MenuLabel, MenuPanel, MenuRow, MenuTitle } from "../dist/react/index.js";

const h = React.createElement;
const render = (component, props, ...children) => renderToStaticMarkup(h(component, props, ...children));

test("both existing heading APIs keep their classes and semantics", () => {
  assert.equal(render(MenuTitle, null, "Voices"), '<div class="tg-menu__title">Voices</div>');
  assert.equal(render(MenuLabel, null, "Voices"), '<div role="presentation" class="tg-menu__heading">Voices</div>');
});

test("menu actions retain their role, disabled state, shortcut and description", () => {
  const plain = render(MenuItem, null, "No icon");
  assert.equal(plain, '<button type="button" role="menuitem" tabindex="-1" class="tg-menu__item"><span class="tg-menu__gap"></span><span class="tg-menu__label">No icon</span></button>');
  const rich = render(MenuItem, { description: "A second line", danger: true, disabled: true, keys: "⌘D" }, "Remove");
  for (const part of ['aria-disabled="true"', 'data-danger="true"', 'class="tg-menu__description"', 'class="tg-menu__keys"', "A second line", "⌘D"]) assert.ok(rich.includes(part), part);
});

test("positioned panels and selected rows retain their existing markup", () => {
  const panel = render(MenuPanel, { title: "Voices", width: 256, className: "extra" }, h(MenuRow, { role: "menuitem" }, "One"));
  assert.equal(panel, '<div role="menu" aria-label="Voices" class="tg-popover tg-menu extra" style="width:256px"><div class="tg-menu__title">Voices</div><button type="button" role="menuitem" class="tg-menu__item"><span class="tg-menu__label">One</span></button></div>');
  const choice = render(MenuRow, { role: "option", selected: true, media: h("span", null, "A"), avatar: true, meta: "English", about: "Warm" }, "Tangi");
  for (const part of ['role="option"', 'aria-selected="true"', 'tg-menu__media--avatar', 'tg-menu__meta', 'tg-menu__about', 'class="tg-picked"']) assert.ok(choice.includes(part), part);
});

test("a row containing an action remains a focusable non-button around the separate button", () => {
  const row = render(MenuRow, { selected: true, action: h("button", { type: "button", "aria-label": "Remove" }, "×") }, "1 second");
  assert.ok(row.startsWith('<div tabindex="0" role="menuitemradio" aria-checked="true"'));
  assert.ok(row.includes('<button type="button" aria-label="Remove">×</button>'));
});
