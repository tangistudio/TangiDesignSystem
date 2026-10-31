// @ts-nocheck
// From shadcn/ui (new-york-v4/checkbox), MIT. Showcase comparison only; colours/radii renamed to sc-*.
"use client"

import * as React from "react"
import { cn } from "../utils"
import { CheckIcon } from "lucide-react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer size-4 shrink-0 rounded-[4px] border border-sc-input shadow-xs transition-shadow outline-none focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-sc-destructive aria-invalid:ring-sc-destructive/20 data-[state=checked]:border-sc-primary data-[state=checked]:bg-sc-primary data-[state=checked]:text-sc-primary-foreground dark:bg-sc-input/30 dark:aria-invalid:ring-sc-destructive/40 dark:data-[state=checked]:bg-sc-primary",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
