"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { BucketEmpty, LifecycleTabs, type Bucket } from "@/components/portal/lifecycle-tabs"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import { duplicateJob, removeJob, setJobStatus, useCompanyJobs, type JobStatus } from "@/lib/company-store"
import { ago, CITIES, jobById, WORK_TYPES } from "@/lib/data"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Status = JobStatus
const LABEL: Record<Status, { ar: string; en: string }> = {
  draft: { ar: "مسودة", en: "Draft" }, review: { ar: "قيد المراجعة", en: "Under review" }, active: { ar: "نشطة", en: "Active" },
  closed: { ar: "مغلقة", en: "Closed" }, expired: { ar: "منتهية", en: "Expired" }, archived: { ar: "مؤرشفة", en: "Archived" },
}
const bucketOf = (s: Status): Bucket => (s === "draft" ? "drafts" : s === "active" || s === "review" ? "active" : s === "archived" ? "archived" : "ended")

export function JobsManager() {
  const tr = useT()
  const lang = useLang()
  const [bucket, setBucket] = React.useState<Bucket>("active")
  const [live, setLive] = React.useState<"all" | "active" | "review">("all")
  const [del, setDel] = React.useState<string | null>(null)
  const jobs = useCompanyJobs()
  const inBucket = jobs.filter((j) => bucketOf(j.status) === bucket)
  const reviewing = inBucket.filter((j) => j.status === "review").length
  const shown = bucket === "active" && reviewing > 0 && live !== "all" ? inBucket.filter((j) => j.status === live) : inBucket
  const set = (id: string, s: Status, msg: { ar: string; en: string }) => { setJobStatus(id, s); toast(tr(msg)) }
  const duplicate = (id: string) => {
    if (!duplicateJob(id, lang)) return
    setBucket("drafts")
    toast(tr({ ar: "أُنشئت نسخة كمسودة في تبويب المسودات", en: "A copy was created under Drafts" }))
  }
  const LIVE: ["all" | "active" | "review", { ar: string; en: string }][] = [
    ["all", { ar: "الكل", en: "All" }],
    ["active", { ar: "منشورة", en: "Live" }],
    ["review", { ar: "قيد المراجعة", en: "Under review" }],
  ]

  return (
    <div className="flex flex-col gap-5">
      <LifecycleTabs value={bucket} onChange={setBucket} />
      {bucket === "active" && reviewing > 0 && (
        <div role="radiogroup" aria-label={tr({ ar: "حالة النشر", en: "Posting status" })} className="flex flex-wrap gap-1.5">
          {LIVE.map(([id, l]) => {
            const n = id === "all" ? inBucket.length : inBucket.filter((j) => j.status === id).length
            return (
              <button key={id} type="button" role="radio" aria-checked={live === id} onClick={() => setLive(id)} className={cn("h-11 rounded-full border px-4 text-sm transition-colors", live === id ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>
                {tr(l)} <span className="tabular opacity-70">{num(lang, n)}</span>
              </button>
            )
          })}
        </div>
      )}
      {shown.length === 0 ? <BucketEmpty bucket={bucket} what={{ ar: "وظائف", en: "jobs" }} /> : (
        <ul className="flex flex-col gap-3">
          {shown.map((j) => {
            const ended = j.status === "closed" || j.status === "expired"
            return (
              <li key={j.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{tr(j.title)}</span>
                    <StateBadge tone={toneOf(j.status)}>{tr(LABEL[j.status])}</StateBadge>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {tr(CITIES[j.city])} · {tr(WORK_TYPES[j.type])} · {j.status === "draft" ? tr({ ar: "آخر تعديل اليوم", en: "Edited today" }) : tr(ago(j.days))}
                    {j.applicants > 0 && ` · ${lang === "ar" ? `${num(lang, j.applicants)} متقدماً` : `${j.applicants} applicants`}`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {j.status === "draft" && <Button render={<Link href={`/company/jobs/new?draft=${j.id}`} />} className="h-10 rounded-full px-5">{tr({ ar: "متابعة", en: "Continue" })}</Button>}
                  {j.status === "active" && <Button render={<Link href={`/company/applicants?job=${j.id}`} />} variant="outline" className="h-10 rounded-full px-4">{tr({ ar: "المتقدمون", en: "Applicants" })}</Button>}
                  {ended && (
                    <>
                      <Button className="h-10 rounded-full px-4" onClick={() => set(j.id, "active", { ar: "أُعيد نشر الوظيفة لمدة 30 يوماً", en: "Job reposted for 30 days" })}>{tr({ ar: "تجديد", en: "Renew" })}</Button>
                      <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => duplicate(j.id)}>{tr({ ar: "نسخ", en: "Duplicate" })}</Button>
                    </>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {j.status !== "draft" && <DropdownMenuItem render={<Link href={`/company/jobs/new?edit=${j.id}`} />}>{tr({ ar: "تعديل", en: "Edit" })}</DropdownMenuItem>}
                      {!ended && j.status !== "draft" && <DropdownMenuItem onClick={() => duplicate(j.id)}>{tr({ ar: "نسخ", en: "Duplicate" })}</DropdownMenuItem>}
                      {j.status === "active" && jobById(j.id) && <DropdownMenuItem onClick={() => { navigator.clipboard?.writeText(location.origin + `/jobs/${j.id}`).catch(() => {}); toast(tr({ ar: "نُسخ رابط الوظيفة", en: "Job link copied" })) }}>{tr({ ar: "مشاركة", en: "Share" })}</DropdownMenuItem>}
                      {j.status === "active" && <DropdownMenuItem onClick={() => set(j.id, "closed", { ar: "أُغلقت الوظيفة. يبقى المتقدمون في اللوحة.", en: "Job closed. Applicants stay on the board." })}>{tr({ ar: "إغلاق", en: "Close" })}</DropdownMenuItem>}
                      {j.status !== "archived" && j.status !== "draft" && <DropdownMenuItem onClick={() => set(j.id, "archived", { ar: "أُرشفت الوظيفة", en: "Job archived" })}>{tr({ ar: "أرشفة", en: "Archive" })}</DropdownMenuItem>}
                      {j.status === "archived" && <DropdownMenuItem onClick={() => set(j.id, "closed", { ar: "أُعيدت من الأرشيف", en: "Restored from the archive" })}>{tr({ ar: "إعادة من الأرشيف", en: "Restore" })}</DropdownMenuItem>}
                      {j.status === "draft" && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => setDel(j.id)}>{tr({ ar: "حذف المسودة", en: "Delete draft" })}</DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{tr({ ar: "حذف المسودة؟", en: "Delete this draft?" })}</AlertDialogTitle>
            <AlertDialogDescription>{tr({ ar: "لا يمكن التراجع عن الحذف.", en: "This can't be undone." })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tr({ ar: "إلغاء", en: "Cancel" })}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { removeJob(del!); setDel(null); toast(tr({ ar: "حُذفت المسودة", en: "Draft deleted" })) }}>{tr({ ar: "حذف", en: "Delete" })}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
