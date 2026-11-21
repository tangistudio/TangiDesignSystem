import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Button, Dialog, DownloadSimple, Tooltip } from "@tangi/design/react";
import { Page, Section } from "../ui";

const files = import.meta.glob("../../../assets/illustrations/**/*.{png,webp,svg}", { eager: true, query: "?url", import: "default" }) as Record<string, string>;

const GROUPS: [string, string, string][] = [
  ["The tangerines · 3D", "The pair in the soft 3D style, on a clear background.", "illustrations/tangi-pair"],
  ["Tangi Studio · the three of us", "The landing page's tangerines: Sepi (one leaf), Nima (two leaves) and the baby.", "tangi-studio/tangerines/"],
  ["Tangi Studio · on our desk", "Each seen from above and from the side.", "tangi-studio/desk/"],
  ["Tangi Studio · the room, built from pieces", "Sharp separate pieces, laid out and blurred together on the page.", "tangi-studio/room/"],
  ["Tangi Studio · desk surfaces", "The same desk in the same light: honey, a little less orange (also with a faint wood grain), pale.", "tangi-studio/surfaces/"],
  ["Tangi Studio · clay scenes", "Whole backgrounds; the desks, kitchen and sofa each have a night version.", "tangi-studio/scenes/"],
  ["Tangi Voice · landing header", "The desk scene, built from separate pieces.", "tangi-voice/hero/"],
  ["Tangi Voice · how it works", "", "tangi-voice/how/"],
  ["Tangi Voice · faces", "", "tangi-voice/faces/"],
  ["Tangi Voice · sketches", "", "tangi-voice/sketches/"],
  ["Tangi Voice · doodles", "", "tangi-voice/doodles/"],
  ["Tangi Voice · more", "", "tangi-voice/"],
];

/** The three picture styles (Nov 21). */
const STYLES: [string, string, string][] = [
  ["Flat", "The tangerines, their friends and the icons.", "Flat colour, no outlines, round and simple."],
  ["Soft 3D, like clay", "Illustrations and scenes.", "Fine peel texture, gentle light. Clear background, no ground shadow. PNG or WebP, as large as you have."],
  ["Drawings", "Here and there: empty pages, little touches on landing pages.", "Sketchy doodle outlines that go along with the rest, never the star."],
];

const name = (p: string) => p.slice(p.lastIndexOf("/") + 1).replace(/\.\w+$/, "");
const fileName = (p: string) => p.slice(p.lastIndexOf("/") + 1);

type Item = [path: string, url: string];

/** A bigger look at one picture, in the system's Dialog: back and next (or ← →), and Download in the top right. */
function Viewer({ items, at, onMove, onClose }: { items: Item[]; at: number; onMove: (i: number) => void; onClose: () => void }) {
  const [p, url] = items[at];
  const go = (by: number) => onMove((at + by + items.length) % items.length);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const many = items.length > 1;
  return (
    <Dialog open onClose={onClose} title={name(p)} eyebrow={many ? `${at + 1} of ${items.length}` : undefined} width={960}>
      <div className="ds-card__stage ds-checker relative flex h-[62vh] items-center justify-center p-6">
        {/* Absolutely placed so it always fits the stage (the stage is a grid, where a % max-height has nothing to measure). */}
        <img src={url} alt={name(p)} className="absolute inset-6 h-[calc(100%-3rem)] w-[calc(100%-3rem)] object-contain" />
        <Tooltip label="Download" className="absolute top-3 right-3">
          <a href={url} download={fileName(p)} aria-label="Download" className="tg-button tg-button--outline tg-button--icon bg-app-box">
            <DownloadSimple />
          </a>
        </Tooltip>
        {many && (
          <>
            <Button size="icon" variant="outline" aria-label="Back" className="bg-app-box absolute top-1/2 left-3 -translate-y-1/2" onClick={() => go(-1)}>
              <ArrowLeft />
            </Button>
            <Button size="icon" variant="outline" aria-label="Next" className="bg-app-box absolute top-1/2 right-3 -translate-y-1/2" onClick={() => go(1)}>
              <ArrowRight />
            </Button>
          </>
        )}
      </div>
    </Dialog>
  );
}

export function Illustrations() {
  const used = new Set<string>();
  const [view, setView] = useState<{ items: Item[]; at: number }>();
  return (
    <Page title="Illustrations">
      <Section title="Style" intro="Three styles, each with its job.">
        <div className="grid gap-3 sm:grid-cols-3">
          {STYLES.map(([n, use, how]) => (
            <div key={n} className="ds-card">
              <div className="ds-card__body">
                <div className="text-sm font-medium">{n}</div>
                <p className="text-ink-dull mt-1 text-sm">{use}</p>
                <p className="text-ink-faint mt-1 text-xs">{how}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>
      {GROUPS.map(([title, intro, key]) => {
        const list = Object.entries(files).filter(([p]) => {
          if (used.has(p)) return false;
          const hit = p.includes(key) && (key !== "tangi-voice/" || p.split("tangi-voice/")[1].indexOf("/") === -1);
          if (hit) used.add(p);
          return hit;
        });
        if (!list.length) return null;
        return (
          <Section key={title} title={title} intro={intro || undefined}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {list.map(([p, url], i) => (
                <button key={p} type="button" onClick={() => setView({ items: list, at: i })} className="ds-card ds-card--open text-left" aria-label={`Look at ${name(p)}`}>
                  <div className="ds-card__stage ds-checker h-36 p-2">
                    <img src={url} alt={name(p)} className="h-full w-full object-contain" loading="lazy" />
                  </div>
                  <div className="ds-card__body text-ink-dull truncate text-xs">{name(p)}</div>
                </button>
              ))}
            </div>
          </Section>
        );
      })}
      {view && <Viewer items={view.items} at={view.at} onMove={(at) => setView({ ...view, at })} onClose={() => setView(undefined)} />}
    </Page>
  );
}
