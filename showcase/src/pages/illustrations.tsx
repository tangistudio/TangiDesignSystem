import { Page, Section } from "../ui";

const files = import.meta.glob(["../../../assets/illustrations/**/*.{png,webp,svg}", "../../../assets/avatars/*.svg", "../../../assets/*.svg", "../cast/*.svg"], { eager: true, query: "?url", import: "default" }) as Record<string, string>;

const GROUPS: [string, string, string][] = [
  ["The tangerines · 3D", "The pair in the soft 3D style, on a clear background.", "illustrations/tangi-pair"],
  ["The tangerines · painted", "The hand-painted pair on the showcase home page.", "illustrations/tangi-painted"],
  ["The tangerines · logo", "The flat drawing the apps use as their logo.", "assets/logo"],
  ["The tangerines · small logo", "", "assets/tangi-small"],
  ["Fruit friends", "Voice avatars, in the tangerines' flat style.", "assets/avatars/"],
  ["Cast (exploring)", "Fruit friends with legs, from the character builder.", "/cast/"],
  ["Tangi Studio · the three of us", "The landing page's tangerines: Sepi (one leaf), Nima (two leaves) and the baby.", "tangi-studio/tangerines/"],
  ["Tangi Studio · on our desk", "Each seen from above and from the side.", "tangi-studio/desk/"],
  ["Tangi Studio · the room, built from pieces", "Sharp separate pieces, laid out and blurred together on the page.", "tangi-studio/room/"],
  ["Tangi Studio · desk surfaces", "The same desk in the same light: honey, a little less orange, pale.", "tangi-studio/surfaces/"],
  ["Tangi Studio · clay scenes", "Whole backgrounds; the desks, kitchen and sofa each have a night version.", "tangi-studio/scenes/"],
  ["Tangi Voice · landing header", "The desk scene, built from separate pieces.", "tangi-voice/hero/"],
  ["Tangi Voice · how it works", "", "tangi-voice/how/"],
  ["Tangi Voice · faces", "", "tangi-voice/faces/"],
  ["Tangi Voice · sketches", "", "tangi-voice/sketches/"],
  ["Tangi Voice · doodles", "", "tangi-voice/doodles/"],
  ["Tangi Voice · more", "", "tangi-voice/"],
];

const name = (p: string) => p.slice(p.lastIndexOf("/") + 1).replace(/\.\w+$/, "");

export function Illustrations() {
  const used = new Set<string>();
  return (
    <Page title="Illustrations" intro="Every picture the apps use, in one place.">
      <Section title="Style">
        <ul className="text-ink-dull list-disc space-y-1 pl-5 text-sm">
          <li>Soft 3D, like clay: fine peel texture and gentle light.</li>
          <li>Clear background and no ground shadow, so it sits on any page.</li>
          <li>PNG or WebP at the largest size you have.</li>
          <li>Warm and simple. The tangerines are the stars.</li>
        </ul>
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
              {list.map(([p, url]) => (
                <a key={p} href={url} target="_blank" rel="noreferrer" className="ds-card">
                  <div className="ds-card__stage ds-checker h-36 p-2">
                    <img src={url} alt={name(p)} className="h-full w-full object-contain" loading="lazy" />
                  </div>
                  <div className="ds-card__body text-ink-dull truncate text-xs">{name(p)}</div>
                </a>
              ))}
            </div>
          </Section>
        );
      })}
    </Page>
  );
}
