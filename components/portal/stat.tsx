import { cn } from "@/lib/utils"

/** A headline figure with the plain-language line under it. At most four per dashboard. */
export function Stat({
  label,
  value,
  line,
  source,
  className,
}: {
  label: React.ReactNode
  value: React.ReactNode
  line: React.ReactNode
  source?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-3xl border bg-card p-4 sm:p-5", className)}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-[1.375rem] font-semibold leading-none tabular sm:text-[1.75rem]">{value}</span>
      <span className="text-[0.8125rem] leading-snug text-muted-foreground sm:text-sm">{line}</span>
      {source && <span className="mt-auto pt-1 text-xs text-muted-foreground/80">{source}</span>}
    </div>
  )
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">{children}</div>
}
