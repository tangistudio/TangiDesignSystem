/** The computer an app runs on, and the words that change with it. Tangi apps run on macOS, Windows and Linux, so
 *  messages name the right things ("your Mac" or "your PC", Finder or File Explorer). Use these instead of typing them. */
export type OS = "mac" | "windows" | "linux";

const ua = typeof navigator === "undefined" ? "" : `${navigator.platform || ""} ${navigator.userAgent || ""}`;
/** The computer this app is running on. */
export const OS: OS = /Mac|iPhone|iPad/.test(ua) ? "mac" : /Win/.test(ua) ? "windows" : "linux";

/** Every word that changes with the computer, per OS. Add new ones here so every app says them the same way. */
export const COMPUTER_WORDS = {
  /** "this Mac", "your PC", "your computer". */
  computer: { mac: "Mac", windows: "PC", linux: "computer" },
  /** "Show in Finder". */
  fileManager: { mac: "Finder", windows: "File Explorer", linux: "Files" },
  /** Where people allow the microphone. */
  micSettings: {
    mac: "System Settings → Privacy & Security → Microphone",
    windows: "Settings → Privacy & security → Microphone",
    linux: "your system's sound or privacy settings",
  },
} as const satisfies Record<string, Record<OS, string>>;

/** The words for one computer: wordsFor("windows").computer === "PC". */
export const wordsFor = (os: OS) => Object.fromEntries(Object.entries(COMPUTER_WORDS).map(([k, v]) => [k, v[os]])) as { [K in keyof typeof COMPUTER_WORDS]: string };

const here = wordsFor(OS);
/** "Mac" / "PC" / "computer" on this computer. */
export const computer = here.computer;
/** "Finder" / "File Explorer" / "Files" on this computer. */
export const fileManager = here.fileManager;
/** Where to allow the mic on this computer. */
export const micSettings = here.micSettings;
