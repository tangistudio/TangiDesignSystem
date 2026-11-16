/** Showcase-only design option: try a different accent and on-accent pair across the whole site. Not in the package. */
export type AccentTrial = "today" | "middle" | "deeper" | "burnt";

export const ACCENT_TRIALS: Record<AccentTrial, { label: string; note: string; vars?: Record<string, string> }> = {
  today: { label: "Today", note: "Soft orange, dark text." },
  middle: {
    label: "Middle",
    note: "Today's orange, a step deeper. White ticks and icons pass (3:1). Not for small words.",
    vars: { accent: "#de7a43", "accent-faint": "#d47139", "accent-deep": "#ca682e", "on-accent": "#ffffff" },
  },
  deeper: {
    label: "Deeper",
    note: "Light text passes only on big bold words (3.2:1).",
    vars: { accent: "#e0702f", "accent-faint": "#d4652a", "accent-deep": "#c75d25", "on-accent": "#ffffff" },
  },
  burnt: {
    label: "Burnt",
    note: "Light text passes on all text (4.6:1). Browner.",
    vars: { accent: "#bf571d", "accent-faint": "#b0501b", "accent-deep": "#a24918", "on-accent": "#ffffff" },
  },
};

const KEY = "tangi-showcase:accent";
export const readAccentTrial = (): AccentTrial => {
  const v = localStorage.getItem(KEY);
  return v === "middle" || v === "deeper" || v === "burnt" ? v : "today";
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
  el.textContent = vars ? `:root, .tangi-light, .tangi-dark { ${Object.entries(vars).map(([k, v]) => `--tangi-${k}: ${v} !important;`).join(" ")} }` : "";
}
