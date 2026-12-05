import { type InputHTMLAttributes, type ReactNode } from "react";
/** A soft pill that hugs its words, with a warning icon: a standing heads-up in place (amber) or a problem (red).
 *  @deprecated Dec 5: no app uses it; say it with a toast (`toast(…, { kind: "heads-up" | "error" })`). */
export declare function Notice({ tone, className, children }: {
    tone?: "amber" | "red";
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
/** A value you can copy (a path, a key, a link): read-only text with a Copy button. Shows "Text copied" when copied;
 *  pass `onCopied` to say it your own way (e.g. through your app's notify). */
export declare function CopyField({ value, label, onCopied, className }: {
    value: string;
    label?: string;
    onCopied?: () => void;
    className?: string;
}): import("react").JSX.Element;
/** A round dot slider: a thin track with a knob in the theme colour; the part before the knob is filled. */
export declare function Slider({ value, min, max, className, style, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> & {
    value: number;
    min?: number;
    max?: number;
}): import("react").JSX.Element;
/** Bobbing "…" dots after a waiting word ("Making your voice"). */
export declare function WaveDots({ className }: {
    className?: string;
}): import("react").JSX.Element;
