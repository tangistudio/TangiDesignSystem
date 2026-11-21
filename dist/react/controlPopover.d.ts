import { type ReactElement, type ReactNode } from "react";
/** The one action at the bottom of a small popover or menu (New voice, Make it again, Record in Persian): after a
 *  full-width line, an optional one-line `note` over one full-width large button, secondary or `primary`, with an icon. */
export declare function PopoverFooter({ note, label, icon, primary, onClick, className }: {
    note?: ReactNode;
    label: ReactNode;
    icon?: ReactNode;
    primary?: boolean;
    onClick: () => void;
    className?: string;
}): import("react").JSX.Element;
export type PopoverFooterProps = {
    note?: ReactNode;
    label: ReactNode;
    icon?: ReactNode;
    primary?: boolean;
    onClick: () => void;
};
type TriggerProps = {
    onClick?: (e: React.MouseEvent) => void;
    "aria-expanded"?: boolean;
    "aria-haspopup"?: string;
};
/**
 * One setting behind a pill (Speed, Pitch): the pill opens a small popover with the setting's name on the left and its
 * value on the right, any control under it (a slider, steps), and an optional footer action. Opens 8 px under the pill
 * (over it when there's no room), kept in the window; Esc or a click outside closes it. The footer's button closes it
 * after it runs.
 */
export declare function ControlPopover({ trigger, label, value, footer, width, align, open: openProp, onOpenChange, className, children, }: {
    /** The pill. It gets onClick and aria-expanded; pass a function to draw it differently while open. */
    trigger: ReactElement<TriggerProps> | ((state: {
        open: boolean;
    }) => ReactElement<TriggerProps>);
    /** The setting's name ("Speed"), the popover's title. */
    label: string;
    /** Its current value on the right of the title ("1.25×"). */
    value?: ReactNode;
    footer?: PopoverFooterProps;
    width?: number;
    align?: "start" | "end";
    /** Keep it open or closed yourself. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    className?: string;
    /** The control, or a function that gets `close`. */
    children: ReactNode | ((close: () => void) => ReactNode);
}): import("react").JSX.Element;
export {};
