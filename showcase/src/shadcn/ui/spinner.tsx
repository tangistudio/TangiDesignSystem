// @ts-nocheck
// From shadcn/ui (new-york-v4/spinner), MIT. Showcase comparison only; colours/radii renamed to sc-*.
import { cn } from "../utils"
import { Loader2Icon } from "lucide-react"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
