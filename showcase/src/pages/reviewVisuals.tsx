import type { CSSProperties, ReactNode } from "react";
import {
  Chip,
  Count,
  FeelingPill,
  Keys,
  LevelTag,
  MenuPanel,
  MenuRow,
  PausePill,
  PersonalUse,
  TipKeys,
  Copy,
  Trash,
  FRIENDS,
  PickerTrigger,
  voiceCover,
} from "@tangi/design/react";

/** Live pictures for design-system review items, drawn with the real components in the current theme. */

const ring = (style: CSSProperties) => ({ display: "inline-flex", alignItems: "center", padding: "6px 14px", borderRadius: 12, background: "var(--tangi-app-box)", ...style });
const accent = (pct: number) => `color-mix(in srgb, var(--tangi-accent) ${pct}%, transparent)`;

function Labelled({ items }: { items: [string, ReactNode, string][] }) {
  return (
    <div className="grid w-full gap-4">
      {items.map(([name, show, where]) => (
        <div key={name} className="grid grid-cols-[180px_1fr] items-center gap-4">
          <div className="flex justify-center py-1">{show}</div>
          <div className="text-sm">
            <div className="font-medium">{name}</div>
            <div className="text-ink-dull text-xs">{where}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Face pills with a given left and right padding (large, then small), in light and dark. */
const FACE_OPTIONS: [string, string, [number, number], [number, number]][] = [
  ["A · Before", "12 px on both sides (10 on the small one).", [12, 12], [10, 10]],
  ["B · Now", "The face as far from the left as from the top; the right end as before.", [5, 12], [3, 10]],
  ["C · In between", "8 px on the left (6 on the small one); the right end as before.", [8, 12], [6, 10]],
  ["D · Snug both ends", "Even on the left, and the caret pulled in to match.", [5, 8], [3, 6]],
];
function FacePills() {
  const tangi = FRIENDS.find((f) => f.id === "tangi")!.url;
  const pill = (src: string, name: string, pad: [number, number], small?: boolean) => (
    <PickerTrigger size={small ? "sm" : "lg"} leading={<img className="tg-picker__avatar" src={src} alt="" style={small ? { width: 22, height: 22 } : undefined} />} value={name} style={{ paddingLeft: pad[0], paddingRight: pad[1] }} />
  );
  return (
    <div className="grid w-full gap-5">
      {FACE_OPTIONS.map(([name, about, big, small]) => (
        <div key={name} className="grid gap-2">
          <div className="text-sm">
            <span className="font-medium">{name}</span> <span className="text-ink-dull">· {about}</span>
          </div>
          {(["tangi-light", "tangi-dark"] as const).map((t) => (
            <div key={t} className={`${t} bg-app text-ink flex items-center gap-3 overflow-x-auto rounded-2xl p-3`}>
              {pill(tangi, "Tangi", big)}
              {pill(voiceCover("ryan", 0), "Ryan", big)}
              {pill(tangi, "Sara 2nd try", small, true)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export const REVIEW_VISUALS: Record<string, ReactNode> = {
  "face-pill-padding": <FacePills />,
  "focus-ring": (
    <Labelled
      items={[
        ["2 px ring, 2 px gap", <span style={ring({ outline: "2px solid var(--tangi-accent)", outlineOffset: 2 })}>Button</span>, "Most things: buttons, links, switches, checkboxes. The proposed one for everything."],
        ["2 px ring, no gap", <span style={ring({ boxShadow: "0 0 0 2px var(--tangi-accent)" })}>Tile</span>, "Theme and layout tiles, start pills, the rail, radio buttons."],
        ["2 px ring inside", <span style={ring({ boxShadow: "inset 0 0 0 2px var(--tangi-accent)" })}>Row</span>, "Tree rows and table rows (developer tools)."],
        ["3 px soft glow", <span style={ring({ boxShadow: `0 0 0 3px ${accent(20)}`, border: "1px solid var(--tangi-accent)" })}>Select</span>, "The plain select box."],
        ["2 px faint ring, 4 px gap", <span style={ring({ outline: `2px solid ${accent(40)}`, outlineOffset: 4 })}>Slider</span>, "Sliders."],
        ["Edge only", <span style={ring({ border: `1px solid color-mix(in srgb, var(--tangi-accent) 28%, var(--tangi-app-box))` })}>Text field</span>, "Text fields: the edge turns light orange, no ring."],
      ]}
    />
  ),
  keys: (
    <Labelled
      items={[
        ["Keys", <Keys combo="mod+shift+k" />, "Shortcuts lists and menus: its own soft box per combo."],
        [
          "TipKeys",
          <span className="tg-tip" style={{ position: "static", whiteSpace: "nowrap" }}>
            Add a pause <TipKeys combo="mod+shift+k" />
          </span>,
          "Inside tooltips: a smaller box per key. Proposed: one Keys with a small size for tooltips.",
        ],
      ]}
    />
  ),
  "menus-two-systems": (
    <div className="grid w-full gap-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="tg-label mb-2">Menu + MenuItem</div>
          <div className="tg-popover tg-menu" style={{ boxShadow: "none", border: "1px solid var(--tangi-app-line)" }}>
            <div className="tg-menu__item">
              <Copy />
              <span className="tg-menu__label">Duplicate</span>
            </div>
            <div className="tg-menu__item" data-danger="">
              <Trash />
              <span className="tg-menu__label">Delete</span>
            </div>
          </div>
        </div>
        <div>
          <div className="tg-label mb-2">MenuPanel + MenuRow</div>
          <MenuPanel width="100%" style={{ boxShadow: "none", border: "1px solid var(--tangi-app-line)" }}>
            <MenuRow role="menuitem" media={<Copy />}>Duplicate</MenuRow>
            <MenuRow role="menuitem" media={<Trash />}>Delete</MenuRow>
          </MenuPanel>
        </div>
      </div>
      <p className="text-ink-dull text-xs">
        They look the same. The difference is for whoever builds with them: Menu opens, closes and handles the arrow keys by itself; MenuPanel is only
        the look, so every app has to add that itself and the two can drift apart. People using the app don't see a difference.
      </p>
    </div>
  ),
  pills: (
    <Labelled
      items={[
        ["Tag", <Chip tone="green">Done</Chip>, "22 px, 13 px text, 6 px corners."],
        ["Count", <Count>0/7</Count>, "Now the same as a tag (was 20 px)."],
        ["Log tag", <LevelTag level="error" />, "Now the same as a tag (was 18 px, 11 px bold)."],
        ["Personal use", <PersonalUse />, "An info icon; the words are in its tooltip."],
        [
          "Pills in text",
          <span className="text-base">
            Hi <PausePill seconds={1} /> there <FeelingPill emoji="😂" word="laugh" />
          </span>,
          "Same corners and weight; their height follows the words around them, so they don't look shrunk inside a sentence.",
        ],
      ]}
    />
  ),
  "leaf-green": <LeafGreens />,
};

/** The green family at today's hue (145, a cooler green) and a warmer leaf green (131), beside Tangi's leaf. */
function LeafGreens() {
  const L = [0.91, 0.85, 0.78, 0.7, 0.61, 0.52];
  const C = [0.05, 0.08, 0.11, 0.13, 0.125, 0.11];
  const row = (h: number, name: string, note: string) => (
    <div className="flex items-center gap-4">
      <div className="w-28 shrink-0 text-sm">
        <div className="font-medium">{name}</div>
        <div className="text-ink-dull text-xs">{note}</div>
      </div>
      <div className="flex gap-1">
        {L.map((l, i) => (
          <span key={i} style={{ width: 28, height: 28, borderRadius: 8, background: `oklch(${l} ${C[i]} ${h})` }} />
        ))}
      </div>
      <span style={{ padding: "2px 10px", borderRadius: 999, fontSize: 13, fontWeight: 500, background: `oklch(0.93 0.04 ${h})`, color: `oklch(0.5 0.11 ${h})` }}>Done</span>
    </div>
  );
  return (
    <div className="grid w-full gap-4">
      <div className="flex items-center gap-3 text-sm">
        <span style={{ width: 28, height: 28, borderRadius: 8, background: "var(--tangi-leaf)" }} />
        <span className="text-ink-dull">Tangi's leaf, for comparison</span>
      </div>
      {row(145, "Today", "Hue 145, cooler")}
      {row(131, "Leaf", "Hue 131, warmer")}
    </div>
  );
}
