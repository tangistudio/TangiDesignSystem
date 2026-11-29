import type { ReactNode } from "react";
import { BlankFlagArt, ClipJarArt, SpeechBubble, TangiPair } from "@tangi/design/react";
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

export function Brand() {
  return (
    <Page title="Brand" intro="The tangerine on the outside, Tangi inside.">
      <Section title="The mark">
        <div className="ds-card">
          <div className="ds-card__stage h-56 place-items-center">
            <div className="flex items-center gap-4">
            <img src="/tangi-mark.svg" alt="" style={{ height: 72 }} />
            <span style={{ fontSize: 52, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1 }}>Tangi</span>
            </div>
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
              <TangiPair height={72} />
            </div>
          </Place>
        </div>
      </Section>
    </Page>
  );
}
