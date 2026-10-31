// @ts-nocheck
// From shadcn/ui (new-york-v4/toggle), MIT. Showcase comparison only; colours/radii renamed to sc-*.
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../utils"
import { Toggle as TogglePrimitive } from "radix-ui"

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-sc-md text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none hover:bg-sc-muted hover:text-sc-muted-foreground focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-sc-destructive aria-invalid:ring-sc-destructive/20 data-[state=on]:bg-sc-accent data-[state=on]:text-sc-accent-foreground dark:aria-invalid:ring-sc-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-sc-input bg-transparent shadow-xs hover:bg-sc-accent hover:text-sc-accent-foreground",
      },
      size: {
        default: "h-9 min-w-9 px-2",
        sm: "h-8 min-w-8 px-1.5",
        lg: "h-10 min-w-10 px-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
