export type VersionSummary = { name: string; date?: string; points: string[] };

/** Plain-language summaries of what each version published. CHANGELOG.md keeps the detailed agent notes for `tangi-design update`. */
export const RELEASE_SUMMARIES: Record<string, string[]> = {
  Unreleased: [
    "One-tangerine Tangi mascot, redrawn twelve fruit friends and animated empty-state doodles.",
    "New app frame, first-run walkthrough, project folders, leaf progress, website footer and filling busy ring.",
    "Outline-only secondary buttons, softer table lines, 28 px menu faces, 24 px menu icons and consistent 10% ink small-button hover.",
    "Landing fonts switched to Manrope and Poppins; unused components and old explorations removed.",
    "Showcase updated with Motion & sound, Apps with Review, icon motion previews and the Tangi Design System icon.",
  ],
  "1.0.0": [
    "Ten colour themes and four grey tones, with theme-tinted hover and picked icons.",
    "Round corners on controls, flat cards and clearer dark-mode shadows for floating menus and dialogs.",
    "Two-line picker and menu rows, a unified table style and Shabnam Farsi font support across every font stack.",
    "Numbers and shortcuts stay left to right inside right-to-left text.",
  ],
  "0.19.0": [
    "Sixteen new shared components including menus, popovers, settings rows, tables and code blocks, plus Tangi Voice's script lines, walkthrough, tiles and pills.",
    "Ink-coloured primary buttons, soft dividers, lighter dark mode and enforced contrast checks.",
    "Tangerine added to the palette as brand and accent colours, alongside Tangi Studio clay illustrations and landing fonts.",
    "Added `tangi-design propose` so apps can send new pieces to the design system.",
  ],
  "0.18.0": [
    "Linen light background with white cards, softer tangerine accent and soft red danger buttons.",
    "Medium default button size and a shared subtle control fill across secondary buttons, pickers and switches.",
    "Updated toasts with heads-up alerts, action pills and spring motion, plus Copy field, Slider and Waiting dots.",
  ],
  "0.17.0": [
    "Secondary buttons and pickers became fill-only, clearly separating them from outline buttons.",
    "Automatic soft background fill for secondary controls sitting on white cards.",
  ],
  "0.16.0": [
    "Softer border colour for outline buttons and pickers.",
    "Added an outline picker variant and fixed picker menu alignment and medium button text size.",
  ],
  "0.15.0": [
    "Added outline and link buttons, extra compact button sizes and joined button groups.",
  ],
  "0.14.0": [
    "Added bottom-centre toasts, a toast stack that spreads on hover and a shared message catalog pattern.",
  ],
  "0.13.0": [
    "Standardized icons to 18 px across buttons, menus and rows, with dedicated sizes for navigation, tiny glyphs and tiles.",
  ],
  "0.12.0": [
    "Added card-style option checks for dialogs and panels, plus an optional extra slot inside confirm dialogs.",
  ],
  "0.11.0": [
    "Added the custom Picker pill and popover menu to replace native dropdowns, including optional footer actions.",
  ],
  "0.10.1": [
    "Standardized the Voice icon and plain “Use again” wording for reusing a voice or clip.",
  ],
  "0.10.0": [
    "Roomier Cosy tooltip look, 18 px default button icons and the Avatar component for photos, covers and fruit friends.",
  ],
  "0.9.1": [
    "Centred the tooltip and its pointer over the hovered control.",
  ],
  "0.9.0": [
    "Added the shared Tooltip component and automatic tooltips for icon buttons, including keyboard shortcut keycaps.",
  ],
  "0.8.0": [
    "Added the confirm dialog for destructive actions with a blurred backdrop and soft peach “Keep it” button.",
  ],
  "0.7.2": [
    "Kept the History icon line-only so it stays crisp on hover.",
  ],
  "0.7.1": [
    "Kept the zip folder icon line-only and refined the Trash icon's filled state so only its body fills.",
  ],
  "0.7.0": [
    "Expanded named icons to match Tangi Voice, updated Export to a file icon and kept New project line-only.",
  ],
  "0.6.0": [
    "Hand-picked filled icon states with hover fills on more icons, plus distinct hover and selected states for choice rows.",
  ],
  "0.5.0": [
    "Added 100–900 colour ramps for every hue and restricted Tailwind to Tangi colours only.",
  ],
  "0.4.2": [
    "Added Hugeicons attribution and third-party notices.",
  ],
  "0.4.1": [
    "Improved filled icon cutouts and turned the showcase Icons page into a searchable library with an “In our apps” filter.",
  ],
  "0.4.0": [
    "Consolidated surface colours, added the ten-hue palette and brought in the full Hugeicons library.",
    "Added form controls, dialogs, progress bars, day pickers and a new sidebar showcase.",
  ],
  "0.3.0": [
    "Added the drift checker (`tangi-design check`) and improved update notes between versions.",
  ],
  "0.2.0": [
    "Added the warning text colour and the House icon.",
  ],
  "0.1.0": [
    "First release of the Tangi design system, extracted from Tangi Voice.",
    "Core colour, type and motion tokens, starter React components, the tangerine mascot, fruit avatars and update CLI.",
  ],
};

function cleanFallbackPoint(raw: string): string | null {
  const plain = raw.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").trim();
  if (/^migration\b/i.test(plain)) return null;
  const first = plain.split(/(?<=[.!?])\s/)[0] ?? plain;
  return first.replace(/:\s*$/, ".");
}

/** Reads version headers from CHANGELOG.md and pairs each one with its plain-language summary. */
export function parseChangelogSummaries(md: string): VersionSummary[] {
  const out: { name: string; date?: string; bullets: string[] }[] = [];
  let cur: { name: string; date?: string; bullets: string[] } | null = null;
  for (const line of md.split("\n")) {
    const h = /^## (.+?)(?: · (.+))?$/.exec(line);
    if (h) {
      cur = { name: h[1].trim(), date: h[2]?.trim(), bullets: [] };
      out.push(cur);
      continue;
    }
    const b = /^- (.+)$/.exec(line);
    if (cur && b) cur.bullets.push(b[1]);
  }
  return out
    .filter((v) => v.bullets.length > 0)
    .map((v) => {
      const custom = Object.hasOwn(RELEASE_SUMMARIES, v.name) ? RELEASE_SUMMARIES[v.name] : undefined;
      const points = custom ?? v.bullets.map(cleanFallbackPoint).filter((p): p is string => !!p).slice(0, 5);
      return { name: v.name, date: v.date, points };
    });
}
