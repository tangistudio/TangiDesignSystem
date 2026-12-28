export type Finding = { rule: string; file: string; line: number; detail: string };
export type AppResult = {
  name: string; path: string; icon: string;
  missing?: boolean; notChecked?: boolean; notConfigured?: boolean; error?: string;
  installed?: string | null; newest?: string | null; synced?: string | null;
  behind?: boolean; files?: number; findings?: Finding[]; scannedScopes?: string[]; scopeNote?: string;
};
export type Results = { checked: string; apps: AppResult[] };

// The scanner checks each project once. Split its findings by source path so app and landing rows never
// repeat one another's findings. Shared files stay with their project; this is not a runtime audit.
const voiceLanding = (file: string) => /^src\/(?:landing(?:-[bcde])?\/|Landing(?:[BCDE])?Root\.tsx$)/.test(file);
const tweakLanding = (file: string) => /^src\/tweak\//.test(file);
const tweakExploration = (file: string) => /^src\/tweak-b\//.test(file);

function scoped(app: AppResult, name: string, take: (file: string) => boolean, scopeNote: string): AppResult {
  return { ...app, name, findings: app.findings?.filter((finding) => take(finding.file)), scopeNote };
}

/** Present the source scans as app and landing-page rows, preserving unchecked and missing states. */
export function appsForShowcase(results: Results, isShown: (name: string) => boolean = () => true): Results {
  const studio = results.apps.find((app) => app.name === "Tangi Studio (site)");
  const apps: AppResult[] = [];
  for (const app of results.apps) {
    if (!isShown(app.name)) continue;
    if (app.name === "Tangi Voice") {
      apps.push(scoped(app, "Tangi Voice", (file) => !voiceLanding(file), "App files. Landing-page folders are shown separately."));
      const landing = scoped(app, "Tangi Voice (landing page)", voiceLanding, "Landing-page source files from the Tangi Voice project, including its landing explorations.");
      // A finding itself proves an older snapshot covered this scope; otherwise wait for a fresh scan.
      if (app.findings && !landing.findings?.length && !app.scannedScopes?.includes("voice-landing")) apps.push({ ...landing, findings: undefined, notChecked: true });
      else apps.push(landing);
    } else if (app.name === "Tangi Tweak") {
      apps.push(app);
      if (studio) {
        const landing = scoped(studio, "Tangi Tweak (landing page)", tweakLanding, "Tangi Tweak landing-page source in the Tangi Studio project (src/tweak).");
        if (studio.findings && !landing.findings?.length && !studio.scannedScopes?.includes("tweak-landing")) apps.push({ ...landing, findings: undefined, notChecked: true });
        else apps.push(landing);
      } else apps.push({ name: "Tangi Tweak (landing page)", path: "", icon: "BrowserIcon", notConfigured: true });
    } else if (app.name === "Tangi Flags") {
      apps.push(app);
    } else if (app.name === "Tangi Studio (site)") {
      apps.push(scoped(app, "Tangi Studio (landing page)", (file) => !tweakLanding(file) && !tweakExploration(file), "Tangi Studio project files, including its landing explorations but excluding the separate Tweak landing pages."));
    } else apps.push(app);
  }
  return { ...results, apps };
}
