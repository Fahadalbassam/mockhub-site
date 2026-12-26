"use client"

import Link from "next/link"
import { Check, ChevronLeft, ChevronRight } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount, type Account } from "@/lib/account"
import { exampleFor } from "@/lib/data/examples"
import { CHECKLISTS } from "@/lib/onboarding"
import { cn } from "@/lib/utils"

/**
 * An account that already has a lived-in workspace: an approved company or university
 * workspace, an investor (accounts are made only after MockHub verifies them), or a job
 * seeker with example history. Setup steps would contradict what the page shows.
 */
function established(a: Account) {
  if (a.role === "investor") return true
  if (a.role === "company" || a.role === "university" || a.role === "faculty") return a.workspace?.status === "approved"
  return !!exampleFor(a.email)
}

/** First-dashboard completion checklist for new accounts. Disappears once everything is done. */
export function WelcomeChecklist({ className }: { className?: string }) {
  const account = useAccount()
  const tr = useT()
  const lang = useLang()
  if (!account || established(account)) return null
  const items = CHECKLISTS[account.role]
  const done = items.filter((i) => account.checklist.includes(i.id)).length
  if (done === items.length) return null
  const Go = lang === "ar" ? ChevronLeft : ChevronRight
  const first = account.name.split(" ")[0]

  return (
    <section className={cn("rounded-3xl border bg-card p-5 md:p-6", className)} aria-labelledby="checklist-title">
      <div className="flex flex-col gap-1">
        <h2 id="checklist-title" className="text-lg font-semibold">
          {tr({ ar: `أهلاً ${first}، لنكمل البداية`, en: `Welcome, ${first}. Let's finish setting up` })}
        </h2>
        <p className="text-sm text-muted-foreground">
          {lang === "ar" ? `أنجزت ${done} من ${items.length}` : `${done} of ${items.length} done`}
        </p>
      </div>
      <Progress value={(done / items.length) * 100} className="my-4 h-1.5" aria-hidden />
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((i) => {
          const isDone = account.checklist.includes(i.id)
          return (
            <li key={i.id}>
              <Link
                href={i.href}
                onClick={() => updateAccount((a) => ({ checklist: [...new Set([...a.checklist, i.id])] }))}
                className={cn("flex min-h-12 items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm transition-colors hover:bg-muted", isDone && "text-muted-foreground")}
              >
                <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border", isDone && "border-transparent bg-primary text-primary-foreground")}>
                  {isDone && <Check className="size-3.5" />}
                </span>
                <span className={cn("flex-1", isDone && "line-through decoration-stone")}>{tr(i.title)}</span>
                {!isDone && <Go className="size-4 text-muted-foreground" />}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
