// @ts-nocheck
// From shadcn/ui (new-york-v4/input), MIT. Showcase comparison only; colours/radii renamed to sc-*.
import * as React from "react"
import { cn } from "../utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-sc-md border border-sc-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-sc-primary selection:text-sc-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-sc-foreground placeholder:text-sc-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-sc-input/30",
        "focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50",
        "aria-invalid:border-sc-destructive aria-invalid:ring-sc-destructive/20 dark:aria-invalid:ring-sc-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
