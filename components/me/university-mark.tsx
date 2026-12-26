import type { University } from "@/lib/data"
import { cn } from "@/lib/utils"

/**
 * The university's mark. We don't hold official logos, so it's a calm tile
 * with the university's Latin initials (e.g. IAU), never an invented emblem.
 */
export function UniversityMark({ uni, className }: { uni: Pick<University, "short" | "name">; className?: string }) {
  const latin = /^[A-Z]{2,6}$/.test(uni.short.en) ? uni.short.en : uni.name.en.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join("").slice(0, 4)
  return (
    <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-2xl border bg-secondary text-sm font-semibold text-secondary-foreground", className)} aria-hidden dir="ltr">
      {latin}
    </span>
  )
}
