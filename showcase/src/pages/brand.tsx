import type { ReactNode } from "react";
import { Chip, ClipJarArt, Tangi } from "@tangi/design/react";
import { Page, Section } from "../ui";
import { BrandColour } from "./colour";

/** Decided Nov 24, after GitHub's brand toolkit: the tangerine on the outside, Tangi inside. GUIDELINES §7. */
function Place({ title, note, href, children }: { title: string; note: string; href: string; children: ReactNode }) {
  return (
    <a href={href} className="ds-card ds-card--open text-center no-underline" style={{ color: "inherit" }}>
      <div className="ds-card__stage h-44 place-items-center">
        <div className="flex items-center justify-center gap-6">{children}</div>
      </div>
      <div className="ds-card__body text-sm font-medium">{title}</div>
      <p className="text-ink-dull text-xs">{note}</p>
    </a>
  );
}

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

/** The logo from Figma 3075:512: the letters follow the ink colour, so they work in light and dark. */
function Logo({ height }: { height: number }) {
  const letters = `url(${asset("logo/tangi-logo-letters.svg")}) center / contain no-repeat`;
  return (
    <div role="img" aria-label="Tangi" className="relative" style={{ height, aspectRatio: "1291.5 / 645" }}>
      <div className="absolute" style={{ left: 0, top: "17.83%", width: "95.78%", height: "58.45%", background: "var(--tangi-ink)", mask: letters, WebkitMask: letters }} />
      <img src={asset("logo/tangi-logo-tangerine.png")} alt="" className="absolute" style={{ left: "50.06%", top: 0, width: "49.94%", height: "100%" }} />
    </div>
  );
}

/** How tall each picture looks, so the four sit level (Tangi is always 120 and fills nearly all of it). */
const ART = 118;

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
          <Place title="Tangi" note="Greetings and playful moments." href="#/illustrations/cast">
            <Tangi followPointer={false} />
          </Place>
          <Place title="Logo and app icons" note="Soft flat tangerine, no face." href="#/icons/app-icons">
            <img src={asset("illustrations/tangi-studio/icon/tangi-studio-peeled.png")} alt="" style={{ height: ART / 0.94 }} />
          </Place>
          <Place title="Doodles" note="Empty states and little touches." href="#/illustrations/illustrations/drawing">
            <ClipJarArt height={ART} />
          </Place>
          <Place title="Rendered" note="Big pictures, made in Blender." href="#/illustrations/illustrations/rendered">
            <img src={asset("illustrations/tangi-voice/hero-pastel/tangerine-a.webp")} alt="" style={{ height: ART }} />
          </Place>
        </div>
      </Section>
    </Page>
  );
}
