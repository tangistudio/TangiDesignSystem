// @ts-nocheck
// From shadcn/ui (new-york-v4/skeleton), MIT. Showcase comparison only; colours/radii renamed to sc-*.
import { cn } from "../utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-sc-md bg-sc-accent", className)}
      {...props}
    />
  )
}

export { Skeleton }
