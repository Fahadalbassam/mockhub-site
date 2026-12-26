"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { LayoutGroup, m as motion } from "motion/react"
import { MotionScope } from "@/components/providers/motion-scope"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, Download, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { SelectField } from "@/components/ui/select-field"
import { UserAvatar } from "@/components/shell/user-avatar"
import { FilterDrawer } from "@/components/portal/filter-drawer"
import { CandidateSheet, type BoardCard } from "@/components/company/candidate-sheet"
import { useLang, useT } from "@/components/providers/lang"
import { useShared } from "@/lib/store"
import { useCompanyCampaigns } from "@/lib/company-store"
import { BOARD_STAGES, CANDIDATES, jobById, personById, COMPANY_JOBS, type BoardStage } from "@/lib/data"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const ORDER: BoardStage[] = ["new", "review", "shortlisted", "interview", "hired", "rejected"]

function useCards() {
  const shared = useShared()
  const seeded: BoardCard[] = CANDIDATES.map((c) => {
    const p = personById(c.person)
    return { id: c.id, person: c.person, name: p.name, headline: p.headline, job: c.job, stage: c.stage, match: c.match, source: c.source, campaign: c.campaign }
  })
  const fromPlatform: BoardCard[] = shared.applications
    .filter((a) => jobById(a.job)?.company === "namaa")
    .map((a) => ({ id: a.id, name: { ar: a.name, en: a.name }, headline: { ar: "تقدّم عبر وظائف موك هب", en: "Applied through MockHub Jobs" }, job: a.job, stage: "new" as BoardStage, match: 80 }))
  return [...fromPlatform, ...seeded]
}

/** Applicants board: columns on desktop, one stage per screen on phones. */
function ApplicantBoardInner() {
  const tr = useT()
  const lang = useLang()
  const params = useSearchParams()
  const initial = useCards()
  const [moves, setMoves] = React.useState<Record<string, BoardStage>>({})
  const [job, setJob] = React.useState(params.get("job") ?? "")
  const [campaign, setCampaign] = React.useState(params.get("campaign") ?? "")
  const campaigns = useCompanyCampaigns().filter((c) => c.state !== "draft" || c.id === campaign)
  const [open, setOpen] = React.useState<BoardCard | null>(null)
  const [stage, setStage] = React.useState<BoardStage>((params.get("stage") as BoardStage) ?? "new")
  const scroller = React.useRef<HTMLDivElement>(null)
  const cards = initial.map((c) => ({ ...c, stage: moves[c.id] ?? c.stage })).filter((c) => (!job || c.job === job) && (!campaign || c.campaign === campaign))
  const move = (id: string, to: BoardStage) => setMoves((m) => ({ ...m, [id]: to }))
  const Next = lang === "ar" ? ArrowLeft : ArrowRight
  const jobs = COMPANY_JOBS.filter((j) => j.status === "active")

  const exportCsv = () => {
    const rows = [["name", "job", "stage", "match"], ...cards.map((c) => [c.name.en, jobById(c.job)!.title.en, c.stage, String(c.match)])]
    const blob = new Blob(["﻿" + rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "applicants.csv"
    a.click()
    toast(tr({ ar: "صُدّرت قائمة المتقدمين", en: "Applicant list exported" }))
  }

  const fields = (width: string) => (
    <>
      <SelectField value={job || "all"} onValueChange={(v) => setJob(v === "all" ? "" : v)} options={[{ value: "all", label: tr({ ar: "كل الوظائف", en: "All jobs" }) }, ...jobs.map((j) => ({ value: j.id, label: tr(j.title) }))]} className={width} aria-label={tr({ ar: "الوظيفة", en: "Job" })} />
      <SelectField value={campaign || "all"} onValueChange={(v) => setCampaign(v === "all" ? "" : v)} options={[{ value: "all", label: tr({ ar: "كل المصادر", en: "All sources" }) }, ...campaigns.map((c) => ({ value: c.id, label: tr(c.title) }))]} className={width} aria-label={tr({ ar: "الحملة", en: "Campaign" })} />
    </>
  )

  const goStage = (s: BoardStage) => {
    setStage(s)
    const el = scroller.current?.querySelector<HTMLElement>(`[data-stage="${s}"]`)
    el?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" })
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="hidden flex-wrap items-center gap-2 md:flex">
        {fields("w-auto min-w-56")}
        <Button variant="outline" className="h-11 rounded-full" onClick={exportCsv}><Download className="size-4" /> {tr({ ar: "تصدير CSV", en: "Export CSV" })}</Button>
      </div>
      <FilterDrawer
        className="h-11 self-start rounded-full md:hidden"
        active={(job ? 1 : 0) + (campaign ? 1 : 0)}
        results={cards.length}
        title={tr({ ar: "تصفية المتقدمين", en: "Filter applicants" })}
        onClear={() => { setJob(""); setCampaign("") }}
      >
        {fields("w-full")}
        <Button variant="outline" className="h-12 rounded-full" onClick={exportCsv}><Download className="size-4" /> {tr({ ar: "تصدير CSV", en: "Export CSV" })}</Button>
      </FilterDrawer>

      {campaign && cards.length === 0 && (
        <p className="rounded-2xl bg-muted p-4 text-sm leading-relaxed">{tr({ ar: "لم يصل أحد عبر هذه الحملة بعد. يظهر هنا كل من يتقدم من خلالها.", en: "No one has come through this campaign yet. Everyone who applies through it shows up here." })}</p>
      )}

      {/* Phones: stage switcher */}
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:hidden" role="tablist">
        {ORDER.map((s) => (
          <button key={s} role="tab" aria-selected={stage === s} onClick={() => goStage(s)} className={cn("h-10 shrink-0 rounded-full border px-3.5 text-sm", stage === s ? "border-foreground bg-foreground text-background" : "")}>
            {tr(BOARD_STAGES[s])} <span className="tabular opacity-70">{num(lang, cards.filter((c) => c.stage === s).length)}</span>
          </button>
        ))}
      </div>

      <LayoutGroup>
        <div
          ref={scroller}
          onScroll={(e) => {
            const el = e.currentTarget
            const w = el.clientWidth
            const i = Math.round(Math.abs(el.scrollLeft) / w)
            if (window.innerWidth < 768 && ORDER[i] && ORDER[i] !== stage) setStage(ORDER[i])
          }}
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4 md:mx-0 md:snap-none md:px-0"
        >
          {ORDER.map((s) => {
            const col = cards.filter((c) => c.stage === s)
            return (
              <section key={s} data-stage={s} aria-label={tr(BOARD_STAGES[s])} className="flex w-full shrink-0 snap-start flex-col gap-2.5 rounded-3xl bg-muted/60 p-3 md:w-64">
                <header className="flex items-center justify-between px-1.5 pt-1">
                  <h2 className="font-semibold">{tr(BOARD_STAGES[s])}</h2>
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-card px-2 text-xs tabular text-muted-foreground">{num(lang, col.length)}</span>
                </header>
                {col.length === 0 && <p className="rounded-2xl border border-dashed px-3 py-6 text-center text-sm text-muted-foreground">{tr({ ar: "لا أحد في هذه المرحلة", en: "No one at this stage" })}</p>}
                {col.map((c) => {
                  const idx = ORDER.indexOf(c.stage)
                  const next = idx < 4 ? ORDER[idx + 1] : null
                  return (
                    <motion.article layout layoutId={c.id} transition={{ type: "spring", stiffness: 420, damping: 38 }} key={c.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-3.5">
                      <button type="button" onClick={() => setOpen(c)} className="group flex items-start gap-3 rounded-xl text-start">
                        <UserAvatar name={tr(c.name)} className="size-10" />
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate font-medium group-hover:underline group-hover:underline-offset-4">{tr(c.name)}</span>
                          <span className="truncate text-xs text-muted-foreground">{tr(jobById(c.job)!.title)}</span>
                          <span className="truncate text-xs text-muted-foreground tabular">{lang === "ar" ? `تطابق ${c.match}%` : `${c.match}% match`}{c.source ? ` · ${tr(c.source)}` : ""}</span>
                        </span>
                      </button>
                      <div className="-mb-1 flex items-center justify-end gap-1 border-t pt-2">
                          {next && (
                            <Button size="sm" variant="ghost" className="h-9 rounded-full px-2.5 text-xs" onClick={() => move(c.id, next)}>
                              {tr(BOARD_STAGES[next])} <Next className="size-3.5" />
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button size="icon" variant="ghost" className="size-9 rounded-full" aria-label={tr({ ar: "نقل إلى", en: "Move to" })} />}><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuGroup>
                                <DropdownMenuLabel>{tr({ ar: "نقل إلى", en: "Move to" })}</DropdownMenuLabel>
                                {ORDER.filter((o) => o !== c.stage && o !== "rejected").map((o) => <DropdownMenuItem key={o} onClick={() => move(c.id, o)}>{tr(BOARD_STAGES[o])}</DropdownMenuItem>)}
                              </DropdownMenuGroup>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => setOpen(c)}>{tr({ ar: "فتح الملف", en: "Open profile" })}</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                      </div>
                    </motion.article>
                  )
                })}
              </section>
            )
          })}
        </div>
      </LayoutGroup>
      <CandidateSheet card={open ? { ...open, stage: moves[open.id] ?? open.stage } : null} onClose={() => setOpen(null)} onMove={move} />
    </div>
  )
}

/** The board's drag and layout animations need Motion's full set, loaded with the board only. */
export function ApplicantBoard() {
  return (
    <MotionScope max>
      <ApplicantBoardInner />
    </MotionScope>
  )
}
