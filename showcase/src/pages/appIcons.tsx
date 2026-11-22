import { Page } from "../ui";

const ICONS = Object.entries(import.meta.glob("../../../assets/app-icons/*.png", { query: "?url", import: "default", eager: true }) as Record<string, string>).map(
  ([path, url]) => [path.split("/").pop()!.replace(".png", ""), url] as const,
);

const NAMES: Record<string, string> = { "tangi-voice": "Tangi Voice", "tangi-downloader": "Tangi Downloader", "tangi-planner": "Tangi Planner" };

/** Each app's own icon, as it ships (src-tauri/icons/icon.png, 512 px). */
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
    </Page>
  );
}
