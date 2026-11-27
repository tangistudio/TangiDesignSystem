// One Esc for every layer: menus, popovers, confirms and dialogs push themselves here while open, and Esc closes only the
// newest one. It listens on window in the bubble phase, so a field that already used Esc (a search box clearing its
// text, preventDefault) keeps it.
type Layer = { close: () => void };
const layers: Layer[] = [];
let listening = false;

function onKey(e: KeyboardEvent) {
  if (e.key !== "Escape" || e.defaultPrevented || !layers.length) return;
  e.preventDefault();
  layers[layers.length - 1].close();
}

/** Puts a layer on the Esc stack; returns the function that takes it off. Call it when the layer opens. */
export function pushEscape(close: () => void): () => void {
  const layer = { close };
  layers.push(layer);
  if (!listening && typeof window !== "undefined") (window.addEventListener("keydown", onKey), (listening = true));
  return () => {
    const i = layers.indexOf(layer);
    if (i >= 0) layers.splice(i, 1);
    if (!layers.length && listening) (window.removeEventListener("keydown", onKey), (listening = false));
  };
}
