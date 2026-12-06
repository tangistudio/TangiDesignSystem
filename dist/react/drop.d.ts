/** Dropping a file anywhere in the window (decided Dec 5, from Tangi Voice). While a file that `fits` (by its MIME type)
 *  is dragged over the window, it returns true: show `DropOverlay`. Dropping it calls `onFile`. A file that doesn't fit
 *  gets the "not allowed" cursor and no cover. Turn it off with `enabled={false}`, e.g. while a dialog is open. */
export declare function useFileDrop({ fits, onFile, enabled }: {
    fits: (type: string) => boolean;
    onFile: (f: File) => void;
    enabled?: boolean;
}): boolean;
/** The whole window as a drop zone while a file is dragged over it: a soft blurred cover, a dashed theme-colour frame
 *  16 px inside the window, an upload icon, "Drop it here" and what it takes (`what`). On top of everything, and not a
 *  drop target itself (the window handles the drop). Fades in and out; still with reduced motion. */
export declare function DropOverlay({ show, what, title }: {
    show: boolean;
    what?: string;
    title?: string;
}): import("react").ReactPortal | null;
