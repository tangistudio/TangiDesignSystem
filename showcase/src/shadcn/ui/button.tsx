// @ts-nocheck
// From shadcn/ui (new-york-v4/button), MIT. Showcase comparison only; colours/radii renamed to sc-*.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-sc-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-sc-destructive aria-invalid:ring-sc-destructive/20 dark:aria-invalid:ring-sc-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-sc-primary text-sc-primary-foreground hover:bg-sc-primary/90",
        destructive:
          "bg-sc-destructive text-white hover:bg-sc-destructive/90 focus-visible:ring-sc-destructive/20 dark:bg-sc-destructive/60 dark:focus-visible:ring-sc-destructive/40",
        outline:
          "border bg-sc-background shadow-xs hover:bg-sc-accent hover:text-sc-accent-foreground dark:border-sc-input dark:bg-sc-input/30 dark:hover:bg-sc-input/50",
        secondary:
          "bg-sc-secondary text-sc-secondary-foreground hover:bg-sc-secondary/80",
        ghost:
          "hover:bg-sc-accent hover:text-sc-accent-foreground dark:hover:bg-sc-accent/50",
        link: "text-sc-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-sc-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-sc-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-sc-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-sc-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
