import { useState } from "react";
import { ArrowDataTransferHorizontalIcon, Icon } from "@tangi/design/icons";
import { Button, Tooltip } from "@tangi/design/react";
import { Code, Page, Section } from "../ui";
import { shown } from "../hidden";
import skill from "../../../skills/tangi-app-icons/SKILL.md?raw";

/** The icon skill without its front matter, so the page always shows what agents read. */
const RULES = skill.replace(/^---[\s\S]*?---\s*/, "");

const FILES = Object.fromEntries(
  Object.entries(import.meta.glob("../../../assets/app-icons/*.png", { query: "?url", import: "default", eager: true }) as Record<string, string>).map(
    ([path, url]) => [path.split("/").pop()!.replace(".png", ""), url],
  ),
);

/** One card per app. Apps with more than one version list them all; the card's switch steps through them. */
const APPS: { name: string; versions: { file: string; label?: string; size?: number }[] }[] = [
  { name: "Tangi Voice", versions: [{ file: "tangi-voice-finder", label: "Finder and loading" }, { file: "tangi-voice-dock", label: "Dock" }] },
  // The app PNG includes a 100 px inset on its 1024 px canvas; the extension is full-bleed.
  // 90 px keeps the extension's window the same visible size as the app's 112 px preview.
  { name: "Tangi Tweak", versions: [{ file: "tangi-tweak", label: "App" }, { file: "tangi-tweak-extension", label: "Extension", size: 90 }] },
  { name: "Tangi Design System", versions: [{ file: "tangi-design-system" }] },
  { name: "Tangi Downloader", versions: [{ file: "tangi-downloader" }] },
  { name: "Tangi Planner", versions: [{ file: "tangi-planner" }] },
].filter((a) => shown(a.name));

function AppIconCard({ name, versions }: (typeof APPS)[number]) {
  const [i, setI] = useState(0);
  const v = versions[i];
  const next = versions[(i + 1) % versions.length];
  return (
    <figure className="ds-card m-0 text-center">
      <div className="ds-card__stage relative flex h-40 items-center justify-center">
        <img src={FILES[v.file]} alt={`${name}${v.label ? `, ${v.label}` : ""}`} width={v.size ?? 112} height={v.size ?? 112} />
        {versions.length > 1 && (
          <Tooltip label={`Show ${next.label}`} className="absolute top-2 right-2">
            <Button variant="ghost" size="icon-sm" aria-label={`Show ${next.label}`} onClick={() => setI((i + 1) % versions.length)}>
              <Icon icon={ArrowDataTransferHorizontalIcon} size={16} />
            </Button>
          </Tooltip>
        )}
      </div>
      <figcaption className="ds-card__body text-sm font-medium">
        {name}
        {v.label && <span className="text-ink-dull block text-xs font-normal">{v.label}</span>}
      </figcaption>
    </figure>
  );
}

/** Each app's own icon, as it ships (1024 px PNG, transparent). */
export function AppIcons() {
  return (
    <Page title="App icons">
      <div className="grid gap-4 sm:grid-cols-3">
          {APPS.map((a) => (
            <AppIconCard key={a.name} {...a} />
          ))}
      </div>
      <Section title="Making a new icon" intro="Agents read this before any icon work. It ships as skills/tangi-app-icons in @tangi/design.">
        <Code wrap>{RULES}</Code>
      </Section>
    </Page>
  );
}
