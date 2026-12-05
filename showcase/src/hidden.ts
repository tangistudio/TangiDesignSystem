/** Apps on hold (Dec 4): still checked and synced, but left out of the showcase until they're brought back. */
const HIDDEN = new Set(["Tangi Cue", "Tangi Downloader", "Tangi Planner", "Moosh Planner"]);

export const shown = (app: string) => !HIDDEN.has(app);
