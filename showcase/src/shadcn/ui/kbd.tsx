// @ts-nocheck
// From shadcn/ui (new-york-v4/kbd), MIT. Showcase comparison only; colours/radii renamed to sc-*.
import { cn } from "../utils"

function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-5 w-fit min-w-5 items-center justify-center gap-1 rounded-sc-sm bg-sc-muted px-1 font-sans text-xs font-medium text-sc-muted-foreground select-none",
        "[&_svg:not([class*='size-'])]:size-3",
        "[[data-slot=tooltip-content]_&]:bg-sc-background/20 [[data-slot=tooltip-content]_&]:text-sc-background dark:[[data-slot=tooltip-content]_&]:bg-sc-background/10",
        className
      )}
      {...props}
    />
  )
}

function KbdGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

export { Kbd, KbdGroup }
