import type { AppResult } from "./apps-results";

/** Fields needed to place a proposal under its app without changing its stored file. */
export type ProposalOrigin = { app: string; source?: string };
const normalized = (name: string) => name.toLowerCase().replace(/^@[^/]+\//, "").replace(/[^a-z0-9]/g, "");

/** Project names are sometimes package names (for example, Tangi Voice's older `dada`). */
export function proposalApp({ app, source = "" }: ProposalOrigin): string {
  const key = normalized(app);
  const path = source.replace(/\\/g, "/");
  const landingPages: Record<string, string> = {
    tangivoicelanding: "Tangi Voice (landing page)", tangivoicelandingpage: "Tangi Voice (landing page)",
    tangitweaklanding: "Tangi Tweak (landing page)", tangitweaklandingpage: "Tangi Tweak (landing page)",
    tangiflagslanding: "Tangi Flags", tangiflagslandingpage: "Tangi Flags",
    tangistudiolanding: "Tangi Studio (landing page)", tangistudiolandingpage: "Tangi Studio (landing page)",
  };
  if (landingPages[key]) return landingPages[key];
  if (["dada", "voice", "tangivoice"].includes(key)) {
    return /(?:^|\/)src\/(?:landing(?:-[bcde])?\/|Landing(?:[BCDE])?Root\.tsx)/i.test(path)
      ? "Tangi Voice (landing page)" : "Tangi Voice";
  }
  if (["tangitweak", "tweak"].includes(key)) return "Tangi Tweak";
  if (["tangiflags", "flags"].includes(key)) return "Tangi Flags";
  if (["tangistudio", "tangistudiosite", "studio"].includes(key)) {
    return /(?:^|\/)src\/tweak(?:-b)?\//i.test(path) ? "Tangi Tweak (landing page)" : "Tangi Studio (landing page)";
  }
  return app;
}

/** Match names case-insensitively and across punctuation without changing their display labels. */
export const sameReviewApp = (a: string, b: string) => normalized(a) === normalized(b);

/** Unknown project names get their own selectable row, so no pending proposal disappears. */
export function appsWithReviews<T extends ProposalOrigin>(apps: AppResult[], proposals: T[]): AppResult[] {
  const result = [...apps];
  const existing = new Set(apps.map((app) => normalized(app.name)));
  for (const proposal of proposals) {
    const name = proposalApp(proposal);
    const key = normalized(name);
    if (!existing.has(key)) {
      result.push({ name, path: "", icon: "", notConfigured: true });
      existing.add(key);
    }
  }
  return result;
}
