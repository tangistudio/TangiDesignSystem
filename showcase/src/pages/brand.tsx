import type { ReactNode } from "react";
import { BlankFlagArt, Chip, ClipJarArt, SpeechBubble, Tangi } from "@tangi/design/react";
import { Page, Section } from "../ui";
import { BrandColour } from "./colour";

/** Decided Nov 24, after GitHub's brand toolkit: the tangerine on the outside, Tangi inside. GUIDELINES §7. */
function Place({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="ds-card text-center">
      <div className="ds-card__stage h-44 place-items-center">
        <div className="flex items-center justify-center gap-6">{children}</div>
      </div>
      <div className="ds-card__body text-sm font-medium">{title}</div>
      <p className="text-ink-dull text-xs">{note}</p>
    </div>
  );
}

/** The logo from Figma 3075:512: the letters follow the ink colour, so they work in light and dark. */
function Logo({ height }: { height: number }) {
  const letters = "url(/logo/tangi-logo-letters.svg) center / contain no-repeat";
  return (
    <div role="img" aria-label="Tangi" className="relative" style={{ height, aspectRatio: "1291.5 / 645" }}>
      <div className="absolute" style={{ left: 0, top: "17.83%", width: "95.78%", height: "58.45%", background: "var(--tangi-ink)", mask: letters, WebkitMask: letters }} />
      <img src="/logo/tangi-logo-tangerine.png" alt="" className="absolute" style={{ left: "50.06%", top: 0, width: "49.94%", height: "100%" }} />
    </div>
  );
}

export function Brand() {
  return (
    <Page title="Brand">
      <Section title="The mark">
        <div className="ds-card">
          <div className="ds-card__stage relative h-56 place-items-center">
            <Logo height={120} />
            <Chip className="absolute top-3 right-3">Temporary</Chip>
          </div>
        </div>
      </Section>
      <BrandColour />
      <Section title="Where Tangi lives">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Place title="Logo and app icons" note="Soft flat tangerine, no face.">
            <img src="/illustrations/tangi-studio/icon/tangi-studio-peeled.png" alt="" style={{ height: 96 }} />
          </Place>
          <Place title="Doodles" note="Empty states and little touches.">
            <span className="flex h-20 items-end gap-5 [&_svg]:h-full [&_svg]:w-auto">
              <ClipJarArt />
              <BlankFlagArt />
            </span>
          </Place>
          <Place title="Rendered" note="The main pictures, made in Blender.">
            <img src="/illustrations/tangi-voice/hero-pastel/tangerine-a.webp" alt="" style={{ height: 110 }} />
          </Place>
          <Place title="Tangi" note="Says hi and plays.">
            <div className="flex flex-col items-center gap-2">
              <SpeechBubble>Hi!</SpeechBubble>
              <Tangi />
            </div>
          </Place>
        </div>
      </Section>
    </Page>
  );
}
