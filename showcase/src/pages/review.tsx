import { useEffect, useState } from "react";
import { Chip, EmptyState, ReviewTrayArt } from "@tangi/design/react";
import { REVIEW_VISUALS } from "./reviewVisuals";
import { proposalApp, sameReviewApp } from "../review-apps";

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

const files = import.meta.glob(["../../../proposals/*/*.json", "!../../../proposals/*/*.shots.json"], { eager: true, import: "default" }) as Record<string, Proposal>;
const pictures = import.meta.glob("../../../proposals/*/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
/** Real screenshots of where something shows up: proposals/<app>/<id>.shots.json lists { file, caption } in shots/. */
const shotLists = import.meta.glob("../../../proposals/*/*.shots.json", { eager: true, import: "default" }) as Record<string, { file: string; caption: string }[]>;
const shotFiles = import.meta.glob("../../../proposals/*/shots/*.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

export const PROPOSALS = Object.entries(files)
  .map(([path, p]) => ({ ...p, dir: path.slice(0, path.lastIndexOf("/") + 1) }))
  .sort((a, b) => (b.proposed ?? "").localeCompare(a.proposed ?? ""));
/** Decisions stay in the proposal files; only pending items appear in Apps. */
export const WAITING = PROPOSALS.filter((p) => !p.decision);
export const PENDING = WAITING.length;
export const reviewsForApp = (app: string) => WAITING.filter((proposal) => sameReviewApp(proposalApp(proposal), app));

export function ReviewSection({ app }: { app: string }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(document.documentElement.dataset.theme === "dark"));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);
  const pending = reviewsForApp(app);
  return (
    <section id="app-review" className="mt-10" aria-label={`Review for ${app}`}>
      {!pending.length ? (
        <EmptyState inline art={<ReviewTrayArt />} title="Nothing to review">
          No new pieces from {app} right now.
        </EmptyState>
      ) : (
        <>
          <h2 className="tg-section-title flex items-center gap-2">Review <Chip>{pending.length}</Chip></h2>
          <p className="text-ink-dull mt-1 text-sm">New pieces from {app} waiting for a decision.</p>
          <div className="mt-4 space-y-4">
            {pending.map((p) => {
              const light = pictures[`${p.dir}${p.id}.png`];
              const darkPicture = pictures[`${p.dir}${p.id}-dark.png`];
              const shots = (shotLists[`${p.dir}${p.id}.shots.json`] ?? []).filter((x) => shotFiles[`${p.dir}shots/${x.file}`]);
              const fallback = shots[0] && shotFiles[`${p.dir}shots/${shots[0].file}`];
              const pic = (dark ? darkPicture || light : light || darkPicture) || fallback;
              const extraShots = !light && !darkPicture && !REVIEW_VISUALS[p.id] && fallback ? shots.slice(1) : shots;
              return (
                <article key={`${p.dir}${p.id}`} className="bg-app-box rounded-card grid gap-5 p-6 md:grid-cols-[1fr_1.2fr]">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold">{p.name}</h3>
                      <Chip variant="accent">New</Chip>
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
                  {extraShots.length > 0 && (
                    <div className="grid gap-3 md:col-span-2 md:grid-cols-2">
                      {extraShots.map((x) => (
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
        </>
      )}
    </section>
  );
}
