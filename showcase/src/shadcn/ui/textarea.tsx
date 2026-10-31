// @ts-nocheck
// From shadcn/ui (new-york-v4/textarea), MIT. Showcase comparison only; colours/radii renamed to sc-*.
import * as React from "react"
import { cn } from "../utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-sc-md border border-sc-input bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-sc-muted-foreground focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-sc-destructive aria-invalid:ring-sc-destructive/20 md:text-sm dark:bg-sc-input/30 dark:aria-invalid:ring-sc-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
