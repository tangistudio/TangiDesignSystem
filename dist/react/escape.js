const layers = [];
let listening = false;
function onKey(e) {
    if (e.key !== "Escape" || e.defaultPrevented || !layers.length)
        return;
    e.preventDefault();
    layers[layers.length - 1].close();
}
/** Puts a layer on the Esc stack; returns the function that takes it off. Call it when the layer opens. */
export function pushEscape(close) {
    const layer = { close };
    layers.push(layer);
    if (!listening && typeof window !== "undefined")
        (window.addEventListener("keydown", onKey), (listening = true));
    return () => {
        const i = layers.indexOf(layer);
        if (i >= 0)
            layers.splice(i, 1);
        if (!layers.length && listening)
            (window.removeEventListener("keydown", onKey), (listening = false));
    };
}
