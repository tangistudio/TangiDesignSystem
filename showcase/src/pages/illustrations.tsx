import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, AsleepArt, BlankFlagArt, ReviewTrayArt, Button, ClipJarArt, Dialog, DownloadSimple, FolderScriptArt, FRIENDS, SearchField, Segmented, Tangi, Tooltip, TwoTangerinesMicArt, WandPageArt } from "@tangi/design/react";
import { ExampleCard } from "./docs";
import { Page, Section } from "../ui";

// The tips' ink and colour halves and the empty-state SVGs only make sense put together, so they show as the doodles below.
const files = Object.fromEntries(
  Object.entries(import.meta.glob("../../../assets/illustrations/**/*.{png,webp,svg}", { eager: true, query: "?url", import: "default" }) as Record<string, string>).filter(([p]) => !/\/(tips|empty-states)\//.test(p)),
);

/** The app icons, shown with the soft flat pictures; they live on Icons → App icons. */
const APP_ICONS = Object.values(import.meta.glob("../../../assets/app-icons/{tangi-voice-finder,tangi-tweak}.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>);

type Style = "rendered" | "soft" | "drawing" | "flat";
/** Where each picture comes from and its kind: a picture style, or screenshots of the apps. */
type Kind = Style | "screens";
const SOURCES: [key: string, kind: Kind][] = [
  ["tangi-voice/hero-pastel/", "rendered"],
  ["tangi-studio/open-source/", "rendered"],
  ["tangi-studio/footer/", "rendered"],
  ["tangi-studio/icon/", "soft"],
  ["tangi-voice/doodles/", "drawing"],
  ["illustrations/flat/", "flat"],
];
/** Names that read better than the file name, and a short note where one helps. */
const RETIRED_DOODLES = new Set([
  "broadcast-bot", "crt-bot", "deadpan-bot", "dome-bot", "headphones-bot",
  "pod-bot", "smart-speaker", "synth-voice-bot", "tin-wind-up-bot", "voice-waveform",
]);
const NAMES: Record<string, [string, string?]> = {
  "tangerine": ["Small tangerine", "Any tangerine that isn't Tangi."],
  "paper-bag": ["Support bag"],
  "tangi-studio-peeled": ["Tangi Studio icon"],
  "footer-tangerine-15d": ["Footer tangerine"],
};

type Entry = { id: string; name: string; note?: string; style: Kind; url?: string; darkUrl?: string; art?: React.ReactNode; href?: string };
const pretty = (s: string) => (s.charAt(0).toUpperCase() + s.slice(1)).replace(/-/g, " ");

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

const KINDS: Kind[] = ["rendered", "soft", "drawing", "flat", "screens"];
const HEADS: Record<Kind, [string, string]> = {
  rendered: ["Rendered", "Built in Blender."],
  soft: ["Soft flat", "Matte, like clay."],
  drawing: ["Doodles", "Ink lines, one tangerine touch."],
  flat: ["Flat", "Tangi, the fruit friends, the small tangerine and the bag."],
  screens: ["App screenshots", "Used on the landing pages."],
};

const ENTRIES: Entry[] = [
  ...SOURCES.flatMap(([key, style]) =>
    Object.entries(files)
      // A doodle's `-dark` file (cream ink) is the same picture for dark mode, not one of its own.
      .filter(([p]) => p.includes(key) && !/-dark\.\w+$/.test(p) && !(style === "drawing" && RETIRED_DOODLES.has(name(p))))
      .map(([p, url]): Entry => {
        const [nm, note] = NAMES[name(p)] ?? [pretty(name(p))];
        return { id: p, name: nm, note, style, url, darkUrl: files[p.replace(/(\.\w+)$/, "-dark$1")] };
      }),
  ),
  { id: "app-icons", name: "App icons", style: "soft", href: "#/icons/app-icons", art: <div className="flex items-center gap-3">{APP_ICONS.map((u) => <img key={u} src={u} alt="" className="h-20 w-20 object-contain" />)}</div> },
  { id: "clip-jar", name: "Clip jar", style: "drawing", art: <ClipJarArt height={112} /> },
  { id: "two-tangerines-mic", name: "Two tangerines and a mic", style: "drawing", art: <TwoTangerinesMicArt height={96} /> },
  { id: "folder-script", name: "Folder and script", style: "drawing", art: <FolderScriptArt height={112} /> },
  { id: "wand-on-a-page", name: "Wand on a page", style: "drawing", art: <WandPageArt /> },
  { id: "just-asleep", name: "Just asleep", style: "drawing", art: <AsleepArt /> },
  { id: "blank-flag", name: "Blank flag", style: "drawing", art: <BlankFlagArt /> },
  { id: "nothing-to-review", name: "Nothing to review", style: "drawing", art: <ReviewTrayArt /> },
  ...FRIENDS.map((f): Entry => ({ id: f.id, name: f.name, style: "flat", url: f.url })),
];

/** True while the page is dark (the showcase's own theme, not the computer's). */
function useDark() {
  const read = () => document.documentElement.dataset.theme === "dark";
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const mo = new MutationObserver(() => setDark(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

/** One card for every picture: the picture on its stage, the name centred under it (like App icons). */
function EntryCard({ e, onOpen }: { e: Entry; onOpen?: () => void }) {
  const dark = useDark();
  const inner = (
    <>
      <div className="ds-card__stage ds-checker relative h-36 place-items-center">
        {/* Absolutely placed so the whole picture fits (in the stage's grid a % height has nothing to measure). */}
        {e.url ? (
          <img src={dark && e.darkUrl ? e.darkUrl : e.url} alt="" className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] object-contain" loading="lazy" />
        ) : (
          e.art
        )}
      </div>
      <div className="ds-card__body truncate text-sm font-medium">{e.name}</div>
      {e.note && <p className="text-ink-dull text-xs">{e.note}</p>}
    </>
  );
  if (e.href)
    return (
      <a href={e.href} className="ds-card ds-card--open text-center no-underline" style={{ color: "inherit" }}>
        {inner}
      </a>
    );
  if (onOpen)
    return (
      <button type="button" onClick={onOpen} className="ds-card ds-card--open text-center" aria-label={`Look at ${e.name}`}>
        {inner}
      </button>
    );
  return <div className="ds-card text-center">{inner}</div>;
}

export function Illustrations() {
  const [view, setView] = useState<{ items: Item[]; at: number }>();
  const [filter, setFilter] = useState<Kind | "all">(() => {
    const asked = location.hash.split("/")[3] as Kind | undefined;
    return asked && KINDS.includes(asked) ? asked : "all";
  });
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = ENTRIES.filter((e) => (filter === "all" || e.style === filter) && [e.name, e.note, e.style, ...HEADS[e.style]].some((text) => text?.toLowerCase().includes(query)));
  const viewable: Item[] = KINDS.flatMap((k) => shown.filter((e) => e.style === k && e.url)).map((e) => [e.id, e.url!]);
  return (
    <Page title="Illustrations">
      <Section title="Style" intro="Two looks plus doodles, and flat only for the Tangis.">
        <div className="grid gap-3 sm:grid-cols-2">
          {STYLES.map((st) => (
            <ExampleCard key={st.id} title={st.title} lines={st.lines} picture={st.picture()} />
          ))}
        </div>
      </Section>
      <div className="mt-10 mb-6 flex flex-wrap items-center justify-between gap-3">
        <SearchField className="w-64" placeholder="Search pictures" aria-label="Search pictures" value={q} onChange={(ev) => setQ(ev.target.value)} onClear={() => setQ("")} />
        <Segmented<Kind | "all">
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[{ value: "all", label: "All" }, ...STYLES.map((st) => ({ value: st.id, label: st.title })), { value: "screens", label: "Screenshots" }]}
        />
      </div>
      {/* One group per kind, each with its own heading. */}
      <div className="flex flex-col gap-10">
        {KINDS.map((k) => {
          const list = shown.filter((e) => e.style === k);
          const showEmptyCategory = k === "screens" && !query && (filter === "all" || filter === "screens");
          if (!list.length && !showEmptyCategory) return null;
          return (
            <div key={k}>
              <h3 className="tg-section-title">{HEADS[k][0]}</h3>
              <p className="text-ink-dull mt-1 mb-4 text-sm">{HEADS[k][1]}</p>
              {list.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {list.map((e) => (
                    <EntryCard key={e.id} e={e} onOpen={e.url ? () => setView({ items: viewable, at: viewable.findIndex(([p]) => p === e.id) }) : undefined} />
                  ))}
                </div>
              ) : (
                <p className="text-ink-faint text-sm">No final screenshots yet.</p>
              )}
            </div>
          );
        })}
      </div>
      {!shown.length && query && <p className="text-ink-dull py-10 text-center text-sm">No pictures found for “{q}”.</p>}
      {view && <Viewer items={view.items} at={view.at} onMove={(at) => setView({ ...view, at })} onClose={() => setView(undefined)} />}
    </Page>
  );
}
