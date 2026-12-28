import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cx, type IconLike } from "./components.js";
import { Picked } from "./controls.js";
import { CaretRight } from "./icons.js";

/** Shared menu box. Opening, positioning and keyboard handling belong to its caller. */
export const MenuSurface = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function MenuSurface(props, ref) {
  return <div ref={ref} {...props} />;
});

/** The same focusable row shell for actions and choices. A row with its own button uses a div to avoid nested buttons. */
export const MenuRowSurface = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { asDiv?: boolean }>(function MenuRowSurface({ asDiv = false, ...rest }, ref) {
  if (asDiv) {
    const { type: _type, ...divRest } = rest;
    return <div ref={ref as unknown as Ref<HTMLDivElement>} {...(divRest as HTMLAttributes<HTMLDivElement>)} />;
  }
  return <button ref={ref} type="button" {...rest} />;
});

/** Shared contents of a row: the two public APIs choose the pieces appropriate to an action or a selection. */
export function MenuRowContent(props: { children: ReactNode } & (
  | { kind: "action"; icon?: IconLike; description?: ReactNode; keys?: ReactNode }
  | { kind: "choice"; media?: ReactNode; avatar?: boolean; meta?: ReactNode; about?: ReactNode; end?: ReactNode; action?: ReactNode; selected?: boolean; caret?: boolean }
)) {
  const { children } = props;
  const choice = props.kind === "choice" ? props : undefined;
  const action = props.kind === "action" ? props : undefined;
  const Icon = action?.icon;
  const lines = choice && (choice.meta != null || choice.about != null);
  return (
    <>
      {action ? (Icon ? <Icon /> : <span className="tg-menu__gap" />) : choice?.media != null && (
        <span aria-hidden className={cx("tg-menu__media", choice.avatar && "tg-menu__media--avatar")}>{choice.media}</span>
      )}
      {action?.description ? (
        <span className="tg-menu__label tg-menu__label--two">{children}<span className="tg-menu__description">{action.description}</span></span>
      ) : lines ? (
        <span className="tg-menu__lines">
          <span className="tg-menu__name">{children}</span>
          {choice.meta != null && <span className="tg-menu__meta">{choice.meta}</span>}
          {choice.about != null && <span className="tg-menu__about">{choice.about}</span>}
        </span>
      ) : <span className="tg-menu__label">{children}</span>}
      {action?.keys && <span className="tg-menu__keys">{action.keys}</span>}
      {choice && (choice.end || choice.action != null || choice.selected || choice.caret) && (
        <span className="tg-menu__end">
          {choice.end}
          {choice.action != null && <span className="tg-menu__action" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && e.stopPropagation()}>{choice.action}</span>}
          {choice.selected && <Picked />}
          {choice.caret && <CaretRight />}
        </span>
      )}
    </>
  );
}

/** Both public menu-heading names share this rendering, retaining their existing classes and semantics. */
export function MenuHeading({ children, kind }: { children: ReactNode; kind: "title" | "label" }) {
  return kind === "label"
    ? <div role="presentation" className="tg-menu__heading">{children}</div>
    : <div className="tg-menu__title">{children}</div>;
}
