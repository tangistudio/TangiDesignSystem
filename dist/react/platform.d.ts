/** The computer an app runs on, and the words that change with it. Tangi apps run on macOS, Windows and Linux, so
 *  messages name the right things ("your Mac" or "your PC", Finder or File Explorer). Use these instead of typing them. */
export type OS = "mac" | "windows" | "linux";
/** The computer this app is running on. */
export declare const OS: OS;
/** Every word that changes with the computer, per OS. Add new ones here so every app says them the same way. */
export declare const COMPUTER_WORDS: {
    /** "this Mac", "your PC", "your computer". */
    readonly computer: {
        readonly mac: "Mac";
        readonly windows: "PC";
        readonly linux: "computer";
    };
    /** "Show in Finder". */
    readonly fileManager: {
        readonly mac: "Finder";
        readonly windows: "File Explorer";
        readonly linux: "Files";
    };
    /** Where people allow the microphone. */
    readonly micSettings: {
        readonly mac: "System Settings → Privacy & Security → Microphone";
        readonly windows: "Settings → Privacy & security → Microphone";
        readonly linux: "your system's sound or privacy settings";
    };
};
/** The words for one computer: wordsFor("windows").computer === "PC". */
export declare const wordsFor: (os: OS) => { [K in keyof typeof COMPUTER_WORDS]: string; };
/** "Mac" / "PC" / "computer" on this computer. */
export declare const computer: string;
/** "Finder" / "File Explorer" / "Files" on this computer. */
export declare const fileManager: string;
/** Where to allow the mic on this computer. */
export declare const micSettings: string;
