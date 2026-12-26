"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { JobRow, matchFor } from "@/components/jobs/job-row"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { jobById } from "@/lib/data"
import { cn } from "@/lib/utils"

/** One saved job is closed, so the list shows how that reads. */
const CLOSED = new Set(["j110"])

export function SavedJobs() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  if (!account) return null
  const jobs = account.saved.map((id) => jobById(id)).filter(Boolean) as NonNullable<ReturnType<typeof jobById>>[]
  const field = account.answers.field as string | undefined

  if (jobs.length === 0) {
    return (
      <Empty className="rounded-3xl border border-dashed py-16">
        <EmptyHeader>
          <EmptyTitle>{tr({ ar: "لا وظائف محفوظة", en: "No saved jobs" })}</EmptyTitle>
          <EmptyDescription>{tr({ ar: "احفظ أي وظيفة بعلامة الحفظ لتعود إليها هنا.", en: "Save any job with the bookmark to come back to it here." })}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent><Button render={<Link href="/me/jobs" />} className="rounded-full">{tr({ ar: "استكشف الوظائف", en: "Explore jobs" })}</Button></EmptyContent>
      </Empty>
    )
  }

  return (
    <ul className="flex flex-col gap-3">
      {jobs.map((j) => (
        <li key={j.id} className="overflow-hidden rounded-3xl border bg-card transition-colors hover:border-stone">
          <JobRow job={j} lang={lang} href={`/me/jobs/${j.id}`} match={matchFor(j, field)} className={cn("rounded-none border-0 bg-transparent", CLOSED.has(j.id) && "opacity-70")} />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 md:px-5">
            {CLOSED.has(j.id) ? (
              <span className="text-sm text-muted-foreground">{tr({ ar: "أُغلقت هذه الوظيفة ولم تعد تستقبل طلبات.", en: "This job has closed and no longer takes applications." })}</span>
            ) : (
              <span className="text-sm text-muted-foreground">{tr({ ar: "ما زالت تستقبل الطلبات", en: "Still taking applications" })}</span>
            )}
            <div className="flex items-center gap-1">
              <Button variant="ghost" className="h-10 rounded-full px-4 text-muted-foreground" onClick={() => updateAccount((a) => ({ saved: a.saved.filter((x) => x !== j.id) }))}>
                {tr({ ar: "إزالة", en: "Remove" })}
              </Button>
              {!CLOSED.has(j.id) && <Button render={<Link href={`/me/jobs/${j.id}`} />} className="h-10 rounded-full px-5">{tr({ ar: "قدّم الآن", en: "Apply now" })}</Button>}
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
