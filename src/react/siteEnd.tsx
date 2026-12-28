// The end of a Tangi website: three big links over a big low picture (the footer tangerine) rising from the page's
// bottom edge. Used by Tangi Studio and Tangi Voice's landing pages so both end the same way.
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { cx } from "./components.js";
import { icon } from "./icons.js";

const ArrowUpRight = icon(ArrowUpRight01Icon, "ArrowUpRight");

export interface SiteEndLink {
  id: string;
  name: ReactNode;
  line: ReactNode;
  /** Opens in a new tab. Without it the link is a button. */
  href?: string;
  onClick?: () => void;
  /** Shown as "Coming soon" and not clickable. */
  disabled?: boolean;
}

// tangi-exception: Design option exploration, undecided (Footer words, Footer line).
/** Where the words sit in their columns: against the left of each column (the first flush with the page), each block
 *  in the middle of its column (still left-aligned), or the same left space in every column (the space the widest
 *  block gets when it's in the middle). */
export type SiteEndPlace = "edge" | "centred" | "even";
/** The line over the links: to the page's sides, or only across the three columns. */
export type SiteEndLine = "sides" | "columns";

export interface SiteEndProps {
  links: SiteEndLink[];
  /** The picture behind the links, e.g. `@tangi/design/assets/illustrations/tangi-studio/footer/footer-tangerine-15d.webp`. */
  art: string;
  label?: string;
  place?: SiteEndPlace;
  line?: SiteEndLine;
  id?: string;
  /** Extra class for the stage, e.g. the page's width wrapper. */
  stageClassName?: string;
  className?: string;
  children?: ReactNode;
}

export function SiteEnd({ links, art, label = "More from us", place = "edge", line = "sides", id, stageClassName, className, children }: SiteEndProps) {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || place !== "even") return;
    const measure = () => {
      const link = el.querySelector<HTMLElement>(".tg-site-end__link");
      const words = [...el.querySelectorAll<HTMLElement>(".tg-site-end__words")];
      if (!link || !words.length) return;
      const widest = Math.max(...words.map((w) => w.getBoundingClientRect().width));
      el.style.setProperty("--tg-site-end-pad", `${Math.max(0, (link.getBoundingClientRect().width - widest) / 2)}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    document.fonts?.ready.then(measure);
    return () => {
      watch.disconnect();
      el.style.removeProperty("--tg-site-end-pad");
    };
  }, [place, links]);

  return (
    <footer id={id} className={cx("tg-site-end", className)} data-place={place} data-line={line}>
      <div ref={stage} className={cx("tg-site-end__stage", stageClassName)}>
        <nav className="tg-site-end__links" aria-label={label}>
          {links.map((link) => {
            const words = (
              <span className="tg-site-end__words">
                <b>{link.name}<ArrowUpRight /></b>
                <span>{link.line}</span>
              </span>
            );
            return link.href && !link.disabled ? (
              <a key={link.id} id={link.id} className="tg-site-end__link" href={link.href} target="_blank" rel="noreferrer">{words}</a>
            ) : (
              <button key={link.id} id={link.id} type="button" className="tg-site-end__link" onClick={link.disabled ? undefined : link.onClick}
                aria-disabled={link.disabled || (!link.onClick && !link.href) || undefined} title={link.disabled ? "Coming soon" : undefined}>{words}</button>
            );
          })}
        </nav>
        <img className="tg-site-end__art" src={art} alt="" aria-hidden="true" loading="lazy" />
      </div>
      {children}
    </footer>
  );
}
