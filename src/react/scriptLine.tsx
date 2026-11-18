import { type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { DragDropVerticalIcon, HourglassIcon, MoreHorizontalIcon, SmileIcon } from "@hugeicons/core-free-icons";
import { cx, Button } from "./components.js";
import { Menu, MenuItem, MenuSeparator, MenuSub } from "./overlay.js";
import { Tooltip } from "./tooltip.js";
import { ArrowDown, ArrowUp, Copy, Play, SaveAudio, Stop, Trash, icon } from "./icons.js";
import { FEELINGS, type Feeling } from "./pieces.js";

const Handle = icon(DragDropVerticalIcon, "DragDropVertical");
const More = icon(MoreHorizontalIcon, "More");
const Smile = icon(SmileIcon, "Smile");
const Hourglass = icon(HourglassIcon, "Hourglass");

/** The lines of a script, 8 px apart. Each child is a `ScriptLine`. */
export function ScriptLines({ className, ...rest }: HTMLAttributes<HTMLOListElement>) {
  return <ol className={cx("tg-script-lines", className)} {...rest} />;
}

/**
 * One line of a script you can reorder (Tangi Voice's project lines, the "One menu" look decided Nov 17): one tight
 * row with the voice, the text and Play. Everything else is in the ⋯ menu: Add a feeling and Add a pause (sub-menus),
 * Save this line, Duplicate, Move up / Move down (⌥↑ ⌥↓), Delete line. The drag handle sits outside the card, on the
 * left, and shows on hover or focus; ↑ ↓ on the focused handle and ⌥↑ ⌥↓ anywhere in the line move it.
 * Bring your own drag library: spread its drag props on the handle with `handleProps`.
 */
export function ScriptLine({
  voice,
  children,
  playing = false,
  onPlay,
  onFeeling,
  feelings = FEELINGS,
  pauses = [0.5, 1, 2],
  onPause,
  onSave,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onDelete,
  handleProps,
  className,
  ...rest
}: Omit<HTMLAttributes<HTMLLIElement>, "children"> & {
  /** The voice for this line, usually a small `Picker` with an avatar. */
  voice?: ReactNode;
  /** The line's text: an editable box with its `FeelingPill`s and `PausePill`s. */
  children: ReactNode;
  playing?: boolean;
  onPlay?: () => void;
  onFeeling?: (f: Feeling) => void;
  feelings?: Feeling[];
  /** Pause lengths in seconds, offered under Add a pause. */
  pauses?: number[];
  onPause?: (seconds: number) => void;
  /** Leave out to disable (an empty line can't be saved). */
  onSave?: () => void;
  onDuplicate?: () => void;
  /** Leave out on the first line. */
  onMoveUp?: () => void;
  /** Leave out on the last line. */
  onMoveDown?: () => void;
  onDelete?: () => void;
  /** Extra props for the handle, e.g. a drag library's pointer handlers. */
  handleProps?: HTMLAttributes<HTMLButtonElement>;
}) {
  const altMove = (e: KeyboardEvent) => {
    if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    const move = e.key === "ArrowUp" ? onMoveUp : onMoveDown;
    if (!move) return;
    e.preventDefault();
    move();
  };
  const handleKeys = (e: KeyboardEvent<HTMLButtonElement>) => {
    const move = e.key === "ArrowUp" ? onMoveUp : e.key === "ArrowDown" ? onMoveDown : undefined;
    if (!move) return;
    e.preventDefault();
    move();
  };
  return (
    <li className={cx("tg-script-line", className)} data-playing={playing || undefined} onKeyDown={altMove} {...rest}>
      <span className="tg-script-line__grip">
        <Tooltip label="Drag to move">
          <button type="button" className="tg-script-line__handle" aria-label="Move line" onKeyDown={handleKeys} {...handleProps}>
            <Handle />
          </button>
        </Tooltip>
      </span>
      {voice && <span className="tg-script-line__voice">{voice}</span>}
      <div className="tg-script-line__text">{children}</div>
      <span className="tg-script-line__actions">
        <Menu
          label="Line"
          align="end"
          width={240}
          trigger={
            <button type="button" className="tg-script-line__more" aria-label="More">
              <More />
            </button>
          }
        >
          {onFeeling && (
            <MenuSub icon={Smile} label="Add a feeling" width={200}>
              {feelings.map((f) => (
                <MenuItem key={f.id} onSelect={() => onFeeling(f)} icon={() => <span aria-hidden>{f.emoji}</span>}>
                  {f.name}
                </MenuItem>
              ))}
            </MenuSub>
          )}
          {onPause && (
            <MenuSub icon={Hourglass} label="Add a pause" width={180}>
              {pauses.map((s) => (
                <MenuItem key={s} onSelect={() => onPause(s)}>
                  {`${s} s`}
                </MenuItem>
              ))}
            </MenuSub>
          )}
          {(onFeeling || onPause) && <MenuSeparator />}
          <MenuItem icon={SaveAudio} onSelect={onSave} disabled={!onSave}>
            Save this line
          </MenuItem>
          {onDuplicate && (
            <MenuItem icon={Copy} onSelect={onDuplicate}>
              Duplicate
            </MenuItem>
          )}
          <MenuItem icon={ArrowUp} onSelect={onMoveUp} disabled={!onMoveUp} keys="⌥↑">
            Move up
          </MenuItem>
          <MenuItem icon={ArrowDown} onSelect={onMoveDown} disabled={!onMoveDown} keys="⌥↓">
            Move down
          </MenuItem>
          {onDelete && (
            <>
              <MenuSeparator />
              <MenuItem icon={Trash} danger onSelect={onDelete}>
                Delete line
              </MenuItem>
            </>
          )}
        </Menu>
        <Button size="icon-sm" variant={playing ? "primary" : "secondary"} aria-label={playing ? "Stop" : "Play"} onClick={onPlay}>
          {playing ? <Stop /> : <Play />}
        </Button>
      </span>
    </li>
  );
}
