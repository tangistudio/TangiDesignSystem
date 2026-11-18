import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { DragDropVerticalIcon, HourglassIcon, MoreHorizontalIcon, SmileIcon } from "@hugeicons/core-free-icons";
import { cx, Button } from "./components.js";
import { Menu, MenuItem, MenuSeparator, MenuSub } from "./overlay.js";
import { Tooltip } from "./tooltip.js";
import { ArrowDown, ArrowUp, Copy, Play, SaveAudio, Stop, Trash, icon } from "./icons.js";
import { FEELINGS } from "./pieces.js";
const Handle = icon(DragDropVerticalIcon, "DragDropVertical");
const More = icon(MoreHorizontalIcon, "More");
const Smile = icon(SmileIcon, "Smile");
const Hourglass = icon(HourglassIcon, "Hourglass");
/** The lines of a script, 8 px apart. Each child is a `ScriptLine`. */
export function ScriptLines({ className, ...rest }) {
    return _jsx("ol", { className: cx("tg-script-lines", className), ...rest });
}
/**
 * One line of a script you can reorder (Tangi Voice's project lines, the "One menu" look decided Nov 17): one tight
 * row with the voice, the text and Play. Everything else is in the ⋯ menu: Add a feeling and Add a pause (sub-menus),
 * Save this line, Duplicate, Move up / Move down (⌥↑ ⌥↓), Delete line. The drag handle sits outside the card, on the
 * left, and shows on hover or focus; ↑ ↓ on the focused handle and ⌥↑ ⌥↓ anywhere in the line move it.
 * Bring your own drag library: spread its drag props on the handle with `handleProps`.
 */
export function ScriptLine({ voice, children, playing = false, onPlay, onFeeling, feelings = FEELINGS, pauses = [0.5, 1, 2], onPause, onSave, onDuplicate, onMoveUp, onMoveDown, onDelete, handleProps, className, ...rest }) {
    const altMove = (e) => {
        if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown"))
            return;
        const move = e.key === "ArrowUp" ? onMoveUp : onMoveDown;
        if (!move)
            return;
        e.preventDefault();
        move();
    };
    const handleKeys = (e) => {
        const move = e.key === "ArrowUp" ? onMoveUp : e.key === "ArrowDown" ? onMoveDown : undefined;
        if (!move)
            return;
        e.preventDefault();
        move();
    };
    return (_jsxs("li", { className: cx("tg-script-line", className), "data-playing": playing || undefined, onKeyDown: altMove, ...rest, children: [_jsx("span", { className: "tg-script-line__grip", children: _jsx(Tooltip, { label: "Drag to move", children: _jsx("button", { type: "button", className: "tg-script-line__handle", "aria-label": "Move line", onKeyDown: handleKeys, ...handleProps, children: _jsx(Handle, {}) }) }) }), voice && _jsx("span", { className: "tg-script-line__voice", children: voice }), _jsx("div", { className: "tg-script-line__text", children: children }), _jsxs("span", { className: "tg-script-line__actions", children: [_jsxs(Menu, { label: "Line", align: "end", width: 240, trigger: _jsx("button", { type: "button", className: "tg-script-line__more", "aria-label": "More", children: _jsx(More, {}) }), children: [onFeeling && (_jsx(MenuSub, { icon: Smile, label: "Add a feeling", width: 200, children: feelings.map((f) => (_jsx(MenuItem, { onSelect: () => onFeeling(f), icon: () => _jsx("span", { "aria-hidden": true, children: f.emoji }), children: f.name }, f.id))) })), onPause && (_jsx(MenuSub, { icon: Hourglass, label: "Add a pause", width: 180, children: pauses.map((s) => (_jsx(MenuItem, { onSelect: () => onPause(s), children: `${s} s` }, s))) })), (onFeeling || onPause) && _jsx(MenuSeparator, {}), _jsx(MenuItem, { icon: SaveAudio, onSelect: onSave, disabled: !onSave, children: "Save this line" }), onDuplicate && (_jsx(MenuItem, { icon: Copy, onSelect: onDuplicate, children: "Duplicate" })), _jsx(MenuItem, { icon: ArrowUp, onSelect: onMoveUp, disabled: !onMoveUp, keys: "\u2325\u2191", children: "Move up" }), _jsx(MenuItem, { icon: ArrowDown, onSelect: onMoveDown, disabled: !onMoveDown, keys: "\u2325\u2193", children: "Move down" }), onDelete && (_jsxs(_Fragment, { children: [_jsx(MenuSeparator, {}), _jsx(MenuItem, { icon: Trash, danger: true, onSelect: onDelete, children: "Delete line" })] }))] }), _jsx(Button, { size: "icon-sm", variant: playing ? "primary" : "secondary", "aria-label": playing ? "Stop" : "Play", onClick: onPlay, children: playing ? _jsx(Stop, {}) : _jsx(Play, {}) })] })] }));
}
