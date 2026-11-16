/** Showcase-only design option: try a different accent and on-accent pair across the whole site. Not in the package. */
export type AccentTrial = "today" | "soft" | "deeper" | "bright" | "pumpkin";

/** Each option passes 3:1 for white ticks and against the page and cards (today doesn't). */
export const ACCENT_TRIALS: Record<AccentTrial, { label: string; note: string; vars?: Record<string, string> }> = {
  today: { label: "Today", note: "#F28C55. White ticks 2.4:1, too faint." },
  soft: {
    label: "Soft",
    note: "#D9753D. Today's orange, a step deeper. Ticks 3.2:1.",
    vars: { accent: "#d9753d", "accent-faint": "#cf6b33", "accent-deep": "#c4622b", "on-pick": "#ffffff" },
  },
  deeper: {
    label: "Deeper",
    note: "#E0702F. A little redder. Ticks 3.2:1.",
    vars: { accent: "#e0702f", "accent-faint": "#d4652a", "accent-deep": "#c75d25", "on-pick": "#ffffff" },
  },
  bright: {
    label: "Bright",
    note: "#E56D20. More vivid, like the mascot. Ticks 3.2:1.",
    vars: { accent: "#e56d20", "accent-faint": "#d9641b", "accent-deep": "#cc5b16", "on-pick": "#ffffff" },
  },
  pumpkin: {
    label: "Pumpkin",
    note: "#E07100. Yellower. Ticks 3.2:1.",
    vars: { accent: "#e07100", "accent-faint": "#d46a00", "accent-deep": "#c76300", "on-pick": "#ffffff" },
  },
};

const KEY = "tangi-showcase:accent";
export const readAccentTrial = (): AccentTrial => {
  const v = localStorage.getItem(KEY);
  return v === "soft" || v === "deeper" || v === "bright" || v === "pumpkin" ? v : "today";
};

export function applyAccentTrial(t: AccentTrial) {
  localStorage.setItem(KEY, t);
  let el = document.getElementById("tangi-accent-trial");
  if (!el) {
    el = document.createElement("style");
    el.id = "tangi-accent-trial";
    document.head.append(el);
  }
  const vars = ACCENT_TRIALS[t].vars;
  el.textContent = vars ? `:root:not(.tangi-dark), .tangi-light { ${Object.entries(vars).map(([k, v]) => `--tangi-${k}: ${v} !important;`).join(" ")} }` : "";
}
