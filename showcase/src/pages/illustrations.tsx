import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Button, BlankFlagArt, ClipJarArt, Dialog, DownloadSimple, FolderScriptArt, Segmented, Tangi, TipDoodle, Tooltip, TwoTangerinesMicArt, type TipDoodleName } from "@tangi/design/react";
import { ExampleCard } from "./docs";
import { Avatars } from "./mascot";
import { Page, Section } from "../ui";

// The tips' ink and colour halves and the empty-state SVGs only make sense put together, so they show as the doodles below.
const files = Object.fromEntries(
  Object.entries(import.meta.glob("../../../assets/illustrations/**/*.{png,webp,svg}", { eager: true, query: "?url", import: "default" }) as Record<string, string>).filter(([p]) => !/\/(tips|empty-states)\//.test(p)),
);

const TIP_NAMES: TipDoodleName[] = ["script", "quiet-door-stop", "friend", "soft", "time-30", "keep-going"];

type Style = "rendered" | "soft" | "drawing" | "flat";
/** Each group with its style; "how it works" are app screenshots, so they only show under All. */
const GROUPS: [string, string, string, Style | null][] = [
  ["The Tangis · 3D", "The pair in the soft 3D style, on a clear background.", "illustrations/tangi-pair", "rendered"],
  ["Tangi Voice · hero, Blender", "The approved pieces: tangerines, mic, bowl, laptop, desk and wall, each with its shadow.", "tangi-voice/hero-pastel/", "rendered"],
  ["Tangi Studio · site icon", "The peeled tangerine, soft flat.", "tangi-studio/icon/", "soft"],
  ["Flat · small tangerine and bag", "The small tangerine for any little tangerine that isn't Tangi (hover effects, hopping in a headline), and the paper bag.", "illustrations/flat/", "flat"],
  ["Tangi Studio · flat (old, to replace)", "Flat is only for the Tangis and their friends now. This footer tangerine gets a rendered or soft flat version.", "tangi-studio/flat/", null],
  ["Tangi Studio · the three of us", "The landing page's Tangis: Sepi (one leaf), Nima (two leaves) and the baby.", "tangi-studio/tangerines/", "rendered"],
  ["Tangi Studio · open source", "The open box with a tangerine inside, for \"Build on it\" (Sepi's 6K render, trimmed).", "tangi-studio/open-source/", "rendered"],
  ["Tangi Studio · on our desk", "Each seen from above and from the side.", "tangi-studio/desk/", "rendered"],
  ["Tangi Studio · the room, built from pieces", "Sharp separate pieces, laid out and blurred together on the page.", "tangi-studio/room/", "rendered"],
  ["Tangi Studio · desk surfaces", "The same desk in the same light: honey, a little less orange (also with a faint wood grain), pale.", "tangi-studio/surfaces/", "rendered"],
  ["Tangi Studio · clay scenes", "Whole backgrounds; the desks, kitchen and sofa each have a night version.", "tangi-studio/scenes/", "rendered"],
  ["Tangi Voice · landing header", "The desk scene, built from separate pieces.", "tangi-voice/hero/", "rendered"],
  ["Tangi Voice · faces", "", "tangi-voice/faces/", "rendered"],
  ["Tangi Voice · more", "", "tangi-voice/", "rendered"],
  ["Tangi Voice · sketches", "", "tangi-voice/sketches/", "drawing"],
  ["Tangi Voice · doodles", "", "tangi-voice/doodles/", "drawing"],
  ["Tangi Voice · how it works", "Screenshots of the app for the landing page.", "tangi-voice/how/", null],
];

const pic = (k: string) => Object.entries(files).find(([p]) => p.endsWith(k))?.[1];
const sample = (src?: string, cls = "") => src && <img src={src} alt="" className={`h-24 object-contain ${cls}`} />;

/** The picture styles (decided Nov 29), in the same card as Principles and Voice & words. */
const STYLES: { id: Style; title: string; lines: [string, string]; picture: () => React.ReactNode }[] = [
  { id: "rendered", title: "Rendered", lines: ["Illustrations, scenes and big pictures.", "Made in Blender. The default."], picture: () => sample(pic("hero-pastel/tangerine-a.webp")) },
  { id: "soft", title: "Soft flat", lines: ["Small pictures, app icons and logos.", "Matte, like clay."], picture: () => sample(pic("tangi-studio/icon/tangi-studio-peeled.png")) },
  { id: "drawing", title: "Doodles", lines: ["Empty states, errors and tips.", "Ink lines, one tangerine touch."], picture: () => <ClipJarArt height={80} /> },
  { id: "flat", title: "Flat", lines: ["Tangi, the fruit friends, the small tangerine and the bag.", "Flat colour, no outlines."], picture: () => <Tangi height={80} followPointer={false} /> },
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
  const [filter, setFilter] = useState<Style | "all">(() => {
    const asked = location.hash.split("/")[3] as Style | undefined;
    return asked && STYLES.some((st) => st.id === asked) ? asked : "all";
  });
  return (
    <Page title="Illustrations">
      <Section title="Style" intro="Two looks plus doodles, and flat only for the Tangis.">
        <div className="grid gap-3 sm:grid-cols-2">
          {STYLES.map((st) => (
            <ExampleCard key={st.id} title={st.title} lines={st.lines} picture={st.picture()} />
          ))}
        </div>
      </Section>
      <Section
        title="Library"
        intro="Every picture we have, by style."
        actions={
          <Segmented<Style | "all">
            label="Style"
            value={filter}
            onChange={setFilter}
            options={[{ value: "all", label: "All" }, ...STYLES.map((st) => ({ value: st.id, label: st.title }))]}
          />
        }
      >
        {null}
      </Section>
      {(filter === "all" || filter === "flat") && <Avatars />}
      {(filter === "all" || filter === "drawing") && (
        <Section title="Doodles" intro="Ink lines with one touch in the theme colour. ClipJarArt, TwoTangerinesMicArt, FolderScriptArt, BlankFlagArt and TipDoodle.">
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="ds-card__stage flex h-40 items-center justify-center"><ClipJarArt /></div>
            <div className="ds-card__stage flex h-40 items-center justify-center"><TwoTangerinesMicArt /></div>
            <div className="ds-card__stage flex h-40 items-center justify-center"><FolderScriptArt /></div>
            <div className="ds-card__stage flex h-40 items-center justify-center"><BlankFlagArt /></div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {TIP_NAMES.map((n) => (
              <div key={n} className="ds-card__stage flex h-28 items-center justify-center"><TipDoodle name={n} /></div>
            ))}
          </div>
        </Section>
      )}
      {GROUPS.map(([title, intro, key, style]) => {
        const list = Object.entries(files).filter(([p]) => {
          if (used.has(p)) return false;
          const hit = p.includes(key) && (key !== "tangi-voice/" || p.split("tangi-voice/")[1].indexOf("/") === -1);
          if (hit) used.add(p);
          return hit;
        });
        if (!list.length || (filter !== "all" && style !== filter)) return null;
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
