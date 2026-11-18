import { Chip, useTheme } from "@tangi/design/react";
import { REVIEW_VISUALS } from "./reviewVisuals";

/** A piece an app built that the design system doesn't have yet, sent with `npx tangi-design propose`. */
type Proposal = {
  id: string;
  app: string;
  name: string;
  what: string;
  source?: string;
  whenToUse?: string;
  whenNotToUse?: string;
  similar?: string;
  notes?: string;
  proposed?: string;
  decision?: string;
};

const files = import.meta.glob("../../../proposals/*/*.json", { eager: true, import: "default" }) as Record<string, Proposal>;
const pictures = import.meta.glob("../../../proposals/*/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
/** Real screenshots of where something shows up: proposals/<app>/<id>.shots.json lists { file, caption } in shots/. */
const shotLists = import.meta.glob("../../../proposals/*/*.shots.json", { eager: true, import: "default" }) as Record<string, { file: string; caption: string }[]>;
const shotFiles = import.meta.glob("../../../proposals/*/shots/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

export const PROPOSALS = Object.entries(files)
  .map(([path, p]) => ({ ...p, dir: path.slice(0, path.lastIndexOf("/") + 1) }))
  .sort((a, b) => (b.proposed ?? "").localeCompare(a.proposed ?? ""));
/** Waiting for a decision: these show the Review tab. */
export const PENDING = PROPOSALS.filter((p) => !p.decision).length;

export function Review() {
  const { theme } = useTheme();
  const apps = [...new Set(PROPOSALS.map((p) => p.app))];
  return (
    <div className="mx-auto max-w-5xl px-6 pt-10 pb-20">
      <h1 className="tg-page-title">Review</h1>
      <p className="tg-page-subtitle mt-2">New pieces the apps made that the design system doesn't have yet.</p>
      {!PROPOSALS.length && <p className="text-ink-dull mt-10">Nothing to review.</p>}
      {apps.map((app) => (
        <section key={app} className="mt-10">
          <h2 className="tg-section-title">{app}</h2>
          <div className="mt-4 space-y-4">
            {PROPOSALS.filter((p) => p.app === app).map((p) => {
              const pic = (theme === "dark" && pictures[`${p.dir}${p.id}-dark.png`]) || pictures[`${p.dir}${p.id}.png`];
              return (
                <article key={p.id} className="bg-app-box rounded-card grid gap-5 p-6 md:grid-cols-[1fr_1.2fr]">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      {p.decision ? <Chip tone="green">Decided</Chip> : <Chip variant="accent">New</Chip>}
                    </div>
                    <p className="text-ink-dull mt-1 text-sm">{p.what}</p>
                    <dl className="ds-review__use mt-4">
                      {p.whenToUse && (
                        <>
                          <dt>When to use</dt>
                          <dd>{p.whenToUse}</dd>
                        </>
                      )}
                      {p.whenNotToUse && (
                        <>
                          <dt>When not to use</dt>
                          <dd>{p.whenNotToUse}</dd>
                        </>
                      )}
                      {p.similar && (
                        <>
                          <dt>Close to</dt>
                          <dd>{p.similar}</dd>
                        </>
                      )}
                      {p.notes && (
                        <>
                          <dt>Notes</dt>
                          <dd>{p.notes}</dd>
                        </>
                      )}
                      {p.decision && (
                        <>
                          <dt>Decided</dt>
                          <dd>{p.decision}</dd>
                        </>
                      )}
                    </dl>
                    {(p.source || p.proposed) && <code className="text-ink-faint mt-4 block text-xs">{[p.source, p.proposed].filter(Boolean).join(" · ")}</code>}
                  </div>
                  <div className="ds-review__stage">
                    {REVIEW_VISUALS[p.id] ? (
                      REVIEW_VISUALS[p.id]
                    ) : pic ? (
                      <img src={pic} alt={`${p.name} in ${p.app}`} className="max-w-full rounded-xl" onLoad={(e) => (e.currentTarget.style.width = `${Math.min(e.currentTarget.naturalWidth / 2, 520)}px`)} />
                    ) : (
                      <span className="text-ink-faint text-sm">No picture sent.</span>
                    )}
                  </div>
                  {shotLists[`${p.dir}${p.id}.shots.json`] && (
                    <div className="grid gap-3 md:col-span-2 md:grid-cols-2">
                      {shotLists[`${p.dir}${p.id}.shots.json`].map((x) => (
                        <figure key={x.file} className="ds-card m-0">
                          <div className="ds-card__stage flex items-center justify-center p-3">
                            <img src={shotFiles[`${p.dir}shots/${x.file}`]} alt="" className="max-h-72 max-w-full rounded-lg" onLoad={(e) => (e.currentTarget.style.width = `${e.currentTarget.naturalWidth / 2}px`)} />
                          </div>
                          <figcaption className="ds-card__body text-ink-dull text-xs">{x.caption}</figcaption>
                        </figure>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
