import { Code, Page, Section } from "../ui";
import skill from "../../../skills/tangi-app-icons/SKILL.md?raw";

/** The icon skill without its front matter, so the page always shows what agents read. */
const RULES = skill.replace(/^---[\s\S]*?---\s*/, "");

const ICONS = Object.entries(import.meta.glob("../../../assets/app-icons/*.png", { query: "?url", import: "default", eager: true }) as Record<string, string>).map(
  ([path, url]) => [path.split("/").pop()!.replace(".png", ""), url] as const,
);

const NAMES: Record<string, string> = {
  "tangi-voice-dock": "Tangi Voice · Dock",
  "tangi-voice-finder": "Tangi Voice · Finder and loading",
  "tangi-tweak": "Tangi Tweak",
  "tangi-downloader": "Tangi Downloader",
  "tangi-planner": "Tangi Planner",
};
const ORDER = Object.keys(NAMES);
ICONS.sort(([a], [b]) => ORDER.indexOf(a) - ORDER.indexOf(b));

/** Each app's own icon, as it ships (1024 px PNG, transparent). */
export function AppIcons() {
  return (
    <Page title="App icons">
      <div className="grid gap-4 sm:grid-cols-3">
          {ICONS.map(([id, url]) => (
            <figure key={id} className="ds-card m-0 text-center">
              <div className="ds-card__stage flex h-40 items-center justify-center">
                <img src={url} alt={NAMES[id] ?? id} width={112} height={112} />
              </div>
              <figcaption className="ds-card__body text-sm font-medium">{NAMES[id] ?? id}</figcaption>
            </figure>
          ))}
      </div>
      <Section title="Making a new icon" intro="Agents read this before any icon work. It ships as skills/tangi-app-icons in @tangi/design.">
        <Code wrap>{RULES}</Code>
      </Section>
    </Page>
  );
}
