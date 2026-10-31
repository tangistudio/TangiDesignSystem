import { useMemo, useState } from "react";
import { Segmented, Switch } from "@tangi/design/react";
import { Page, Section } from "../ui";

// Exploration: the polished Figma fruit friends (showcase/src/cast) with lighter colours, legs and different heights,
// in the spirit of Headspace's cast. Nothing here ships in @tangi/design yet.
const RAW = import.meta.glob("../cast/*.svg", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const SVG = Object.fromEntries(Object.entries(RAW).map(([p, s]) => [p.split("/").pop()!.replace(".svg", ""), s]));

// Face colours stay as drawn so eyes and mouths stay crisp when the fruit goes lighter.
const KEEP = new Set(["#722F00", "#FFF9F5", "#4D2A00", "#FFFFFF"]);
const CREAM = [255, 248, 238];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (h: string, to: number[], k: number) =>
  "#" + hex(h).map((v, i) => Math.round(v + (to[i] - v) * k).toString(16).padStart(2, "0")).join("").toUpperCase();
// Soft: lighter and a little greyer, like Headspace's chalky pastels.
const soften = (h: string, k: number) => {
  const [r, g, b] = hex(h);
  const grey = (r + g + b) / 3;
  const muted = [r, g, b].map((v) => v + (grey - v) * 0.25);
  return mix("#" + muted.map((v) => Math.round(v).toString(16).padStart(2, "0")).join(""), CREAM, k);
};

type Palette = "original" | "lighter" | "soft";
const recolour = (svg: string, p: Palette) =>
  p === "original"
    ? svg
    : svg.replace(/(fill|stroke)="(#[0-9A-Fa-f]{6})"/g, (m, attr, c) =>
        KEEP.has(c.toUpperCase()) ? m : `${attr}="${p === "lighter" ? mix(c, CREAM, 0.28) : soften(c, 0.38)}"`,
      );
const url = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// Legs and feet: chalky pastels from around the Tangi palette, charcoal feet.
const LEG = { mint: "#B9DEC3", sky: "#93C5EC", butter: "#FFE0A3", apricot: "#F7C29C", lilac: "#C8B8EE", oat: "#E9D8C4", rose: "#F3B3B8" };
const FOOT = "#5E5660";

type Who = { name: string; legs: number; leg: keyof typeof LEG; size: number; arms?: boolean; stretch?: number };
// Heights vary like a family photo: some on stilts, some stubby, one nearly legless.
const CAST: Who[] = [
  { name: "broccoli", legs: 52, leg: "oat", size: 1.05, stretch: 1.25 },
  { name: "blueberry", legs: 34, leg: "sky", size: 1, arms: true },
  { name: "carrot", legs: 46, leg: "mint", size: 0.95, stretch: 1.3 },
  { name: "lemon", legs: 22, leg: "butter", size: 1 },
  { name: "tangerine", legs: 30, leg: "apricot", size: 1.05, arms: true },
  { name: "avocado", legs: 40, leg: "mint", size: 0.9, stretch: 1.2 },
  { name: "peach", legs: 12, leg: "rose", size: 0.9 },
  { name: "pomegranate", legs: 26, leg: "lilac", size: 0.95, arms: true },
  { name: "strawberry", legs: 18, leg: "rose", size: 0.85 },
  { name: "pumpkin", legs: 6, leg: "oat", size: 1 },
  { name: "tomato", legs: 14, leg: "sky", size: 0.85, arms: true },
  { name: "watermelon", legs: 8, leg: "mint", size: 0.95 },
];

type Look = { palette: Palette; legs: "none" | "even" | "mixed"; stretch: boolean; arms: boolean };

/** One character: the fruit as the body, two straight legs with charcoal feet, optional noodle arms, a soft shadow. */
function Figure({ who, look, unit = 1 }: { who: Who; look: Look; unit?: number }) {
  const legs = look.legs === "none" ? 0 : look.legs === "even" ? 22 : who.legs;
  const tall = look.stretch ? (who.stretch ?? 1) : 1;
  const head = 64 * tall;
  const top = 6;
  const H = top + head - 6 + legs + 6;
  const legTop = top + head - 10;
  const legC = look.palette === "original" ? mix(LEG[who.leg], [0, 0, 0], 0.08) : LEG[who.leg];
  const img = useMemo(() => url(recolour(SVG[who.name] ?? "", look.palette)), [who.name, look.palette]);
  const w = 88 * who.size * unit;
  return (
    <svg viewBox={`-12 0 88 ${H}`} width={w} height={(w * H) / 88} style={{ overflow: "visible", display: "block" }} aria-label={who.name}>
      <ellipse cx="32" cy={H - 2} rx="22" ry="3.2" fill="#3C2414" opacity="0.10" />
      {legs > 0 && (
        <g>
          <rect x="21" y={legTop} width="8" height={legs + 6} rx="3" fill={legC} />
          <rect x="35" y={legTop} width="8" height={legs + 6} rx="3" fill={legC} />
          <rect x="15" y={H - 7.5} width="14" height="6" rx="3" fill={FOOT} />
          <rect x="35" y={H - 7.5} width="14" height="6" rx="3" fill={FOOT} />
        </g>
      )}
      {look.arms && who.arms && (
        <g fill="none" stroke={legC} strokeWidth="6" strokeLinecap="round">
          <path d={`M8 ${top + head * 0.62} q-9 6 -8 18`} />
          <path d={`M56 ${top + head * 0.62} q9 -8 8 -20`} />
        </g>
      )}
      <image href={img} x="0" y={top} width="64" height={head} preserveAspectRatio="none" />
    </svg>
  );
}

// Back row taller, front row small and stubby, overlapping like a group photo.
const BACK = ["broccoli", "carrot", "blueberry", "avocado", "tangerine", "pomegranate", "lemon"];
const FRONT = ["strawberry", "pumpkin", "peach", "watermelon", "tomato"];
const by = (n: string) => CAST.find((c) => c.name === n)!;

function Lineup({ look }: { look: Look }) {
  return (
    <div className="flex flex-col items-center" style={{ paddingTop: 12 }}>
      <div className="flex items-end" style={{ gap: 0 }}>
        {BACK.map((n, i) => (
          <div key={n} style={{ marginLeft: i ? -40 : 0, zIndex: i % 2 ? 2 : 1 }}>
            <Figure who={by(n)} look={look} unit={1.75} />
          </div>
        ))}
      </div>
      <div className="flex items-end" style={{ marginTop: -70, zIndex: 3, gap: 8 }}>
        {FRONT.map((n) => (
          <Figure key={n} who={by(n)} look={look} unit={1.55} />
        ))}
      </div>
    </div>
  );
}

export function Cast() {
  const [palette, setPalette] = useState<Palette>("soft");
  const [legs, setLegs] = useState<Look["legs"]>("mixed");
  const [stretch, setStretch] = useState(true);
  const [arms, setArms] = useState(true);
  const look: Look = { palette, legs, stretch, arms };
  return (
    <Page title="Cast" intro="Exploring the fruit friends as a cast: lighter colours, legs and different heights. Not in the package yet.">
      <div className="bg-app/90 sticky top-0 z-10 -mx-2 mb-6 flex flex-wrap items-center gap-4 px-2 py-2 backdrop-blur">
        <Segmented
          label="Colour"
          value={palette}
          onChange={setPalette}
          options={[
            { value: "original", label: "As drawn" },
            { value: "lighter", label: "Lighter" },
            { value: "soft", label: "Soft" },
          ]}
        />
        <Segmented
          label="Legs"
          value={legs}
          onChange={setLegs}
          options={[
            { value: "none", label: "No legs" },
            { value: "even", label: "Same legs" },
            { value: "mixed", label: "Mixed heights" },
          ]}
        />
        <label className="text-ink-dull flex items-center gap-2 text-sm">
          <Switch checked={stretch} onChange={(e) => setStretch(e.target.checked)} /> Taller bodies
        </label>
        <label className="text-ink-dull flex items-center gap-2 text-sm">
          <Switch checked={arms} onChange={(e) => setArms(e.target.checked)} /> Arms
        </label>
      </div>

      <Section title="Together">
        <div className="bg-app-box rounded-card overflow-hidden px-6 pt-4 pb-8">
          <Lineup look={look} />
        </div>
      </Section>

      <Section title="One by one">
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {CAST.map((w) => (
            <figure key={w.name} className="bg-app-box rounded-card m-0 flex flex-col items-center justify-end gap-2 px-2 pt-4 pb-3" style={{ minHeight: 280 }}>
              <Figure who={w} look={look} unit={1.3} />
              <figcaption className="text-ink-dull text-xs capitalize">{w.name}</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section title="Before and after">
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ["As drawn", { palette: "original", legs: "none", stretch: false, arms: false }],
              ["Lighter, legs", { palette: "lighter", legs: "mixed", stretch: false, arms: true }],
              ["Soft, legs, taller", { palette: "soft", legs: "mixed", stretch: true, arms: true }],
            ] as [string, Look][]
          ).map(([t, l]) => (
            <figure key={t} className="bg-app-box rounded-card m-0 flex flex-col items-center gap-2 p-4">
              <div className="flex items-end gap-1" style={{ minHeight: 260 }}>
                {["carrot", "tangerine", "pumpkin"].map((n) => (
                  <Figure key={n} who={by(n)} look={l} unit={1.05} />
                ))}
              </div>
              <figcaption className="text-ink-dull text-xs">{t}</figcaption>
            </figure>
          ))}
        </div>
      </Section>
    </Page>
  );
}
