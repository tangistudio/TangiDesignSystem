// @ts-nocheck
// From shadcn/ui (new-york-v4/badge), MIT. Showcase comparison only; colours/radii renamed to sc-*.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../utils"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 aria-invalid:border-sc-destructive aria-invalid:ring-sc-destructive/20 dark:aria-invalid:ring-sc-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-sc-primary text-sc-primary-foreground [a&]:hover:bg-sc-primary/90",
        secondary:
          "bg-sc-secondary text-sc-secondary-foreground [a&]:hover:bg-sc-secondary/90",
        destructive:
          "bg-sc-destructive text-white focus-visible:ring-sc-destructive/20 dark:bg-sc-destructive/60 dark:focus-visible:ring-sc-destructive/40 [a&]:hover:bg-sc-destructive/90",
        outline:
          "border-sc-border text-sc-foreground [a&]:hover:bg-sc-accent [a&]:hover:text-sc-accent-foreground",
        ghost: "[a&]:hover:bg-sc-accent [a&]:hover:text-sc-accent-foreground",
        link: "text-sc-primary underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
