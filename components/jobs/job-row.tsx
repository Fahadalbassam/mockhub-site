import Link from "next/link"
import { MapPin } from "lucide-react"
import { SaveButton } from "@/components/jobs/save-button"
import { StateBadge } from "@/components/portal/state-badge"
import { ago, CITIES, companyById, LEVELS, WORK_TYPES, type Job } from "@/lib/data"
import { sarRange, tx, type Lang } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export function CompanyMark({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-sm font-semibold text-secondary-foreground", className)} aria-hidden>
      {name.replace(/^(ال)/, "").slice(0, 2)}
    </span>
  )
}

/** One job in a list. Becomes a compact row on phones. */
export function JobRow({ job, lang, href, match, tag, className }: { job: Job; lang: Lang; href: string; match?: number; tag?: React.ReactNode; className?: string }) {
  const c = companyById(job.company)
  return (
    <Link href={href} className={cn("group flex gap-4 rounded-3xl border bg-card p-4 transition-colors hover:border-stone focus-visible:border-stone md:p-5", className)}>
      <CompanyMark name={tx(lang, c.name)} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-semibold group-hover:underline group-hover:underline-offset-4">{tx(lang, job.title)}</span>
            <span className="truncate text-sm text-muted-foreground">{tx(lang, c.name)}</span>
          </div>
          <div className="-mt-1 -me-2 flex shrink-0 items-center gap-1">
            <span className="text-xs text-muted-foreground">{tx(lang, ago(job.days))}</span>
            <SaveButton job={job.id} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{tx(lang, CITIES[job.city])}</span>
          <span aria-hidden className="text-border">·</span>
          <span>{tx(lang, WORK_TYPES[job.type])}</span>
          <span aria-hidden className="text-border">·</span>
          <span>{tx(lang, LEVELS[job.level])}</span>
          {match !== undefined && <StateBadge tone="sand">{lang === "ar" ? `تطابق ${match}%` : `${match}% match`}</StateBadge>}
          {tag}
          <span className="ms-auto font-medium text-foreground tabular">{sarRange(lang, job.salary[0], job.salary[1])}</span>
        </div>
      </div>
    </Link>
  )
}

/** Rough fit between a job and a field answer, for "matches your value". */
export function matchFor(job: Job, field?: string) {
  const map: Record<string, string[]> = {
    software: ["j101", "j106", "j111", "j113"], data: ["j102", "j110"], security: ["j103"], engineering: ["j104", "j108", "j112"],
    finance: ["j114", "j102"], hr: ["j105"], marketing: ["j109"], health: ["j110"],
  }
  const hit = field && map[field]?.includes(job.id)
  return hit ? 84 + (job.id.charCodeAt(3) % 12) : 58 + (job.id.charCodeAt(3) % 20)
}
