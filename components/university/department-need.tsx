"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { Download, MessageSquare, Send, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { SetCrumb } from "@/components/shell/crumbs"
import { useLang, useT } from "@/components/providers/lang"
import { useShared } from "@/lib/store"
import { writeCampus } from "@/components/university/campus-store"
import { DEPARTMENTS } from "@/lib/data"
import { DEPARTMENT_NEED, NEED_SOURCE, TAUGHT, type DepartmentNeed, type TaughtState } from "@/lib/data/education"
import { num, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export type NeedOppState = "shared" | "proposed"

/** What the office did with each opportunity created from need (shared store, so /university/opportunities sees it). */
export function useNeedOpps() {
  const shared = useShared()
  const states = ((shared.drafts as { needOpps?: Record<string, NeedOppState> }).needOpps ?? {}) as Record<string, NeedOppState>
  const set = (id: string, s: NeedOppState) => writeCampus((c) => ({ needOpps: { ...(c.needOpps ?? {}), [id]: s } }))
  return { states, set }
}

export const OPP_KIND: Record<DepartmentNeed["opportunities"][number]["kind"], Txt> = {
  coop: { ar: "تدريب تعاوني", en: "Co-op" },
  partner: { ar: "شراكة", en: "Partnership" },
  job: { ar: "وظيفة", en: "Job" },
}

const TAUGHT_TONE: Record<TaughtState, "success" | "sand" | "danger"> = { yes: "success", partly: "sand", no: "danger" }

/** /university/departments/[id]: the department's actual need against its study plan. */
export function DepartmentNeedView({ id }: { id: string }) {
  const tr = useT()
  const lang = useLang()
  const dept = DEPARTMENTS.find((d) => d.id === id)
  const need = DEPARTMENT_NEED[id]
  const { states, set } = useNeedOpps()
  if (!dept || !need) return null
  const max = Math.max(...need.roles.map((r) => r.n))
  const missing = need.skills.filter((s) => s.taught !== "yes")

  return (
    <div className="flex flex-col gap-8">
      <SetCrumb title={dept.name} />
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold md:text-[1.75rem]">{tr(dept.name)}</h1>
          <p className="text-muted-foreground">
            {tr(dept.college)} · {lang === "ar" ? `${num(lang, dept.students)} طالباً` : `${dept.students.toLocaleString("en")} students`} · {lang === "ar" ? `توظيف ${dept.employed}%` : `${dept.employed}% employed`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="h-11 rounded-full px-4" onClick={() => toast(tr({ ar: "أُرسلت الملاحظات إلى رئيس القسم في الرسائل", en: "The notes were sent to the department head in messages" }), { action: { label: tr({ ar: "الرسائل", en: "Messages" }), onClick: () => location.assign("/university/messages") } })}>
            <MessageSquare className="size-4" /> {tr({ ar: "شارك مع رئيس القسم", en: "Share with the department head" })}
          </Button>
          <Button className="h-11 rounded-full px-5" onClick={() => toast(tr({ ar: `جُهّز ملف «${dept.name.ar}: الاحتياج والخطة» بصيغة PDF للجنة الخطة`, en: `"${dept.name.en}: need and plan" is ready as a PDF for the plan committee` }))}>
            <Download className="size-4" /> {tr({ ar: "تصدير للجنة الخطة", en: "Export for the plan committee" })}
          </Button>
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Section title={<span>{tr({ ar: "الاحتياج الفعلي", en: "Actual need" })} <span className="text-sm font-normal text-muted-foreground tabular">· {lang === "ar" ? `${num(lang, need.adverts)} إعلاناً معتمداً · آخر 90 يوماً` : `${need.adverts} accredited adverts · last 90 days`}</span></span>}>
          <div className="flex flex-col gap-5 rounded-3xl border bg-card p-5 md:p-6">
            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium">{tr({ ar: "الأدوار الأكثر طلباً", en: "Roles most in demand" })}</span>
              <ul className="flex flex-col gap-2.5">
                {need.roles.map((r) => (
                  <li key={r.role.en} className="flex flex-col gap-1">
                    <span className="flex justify-between gap-3 text-sm"><span>{tr(r.role)}</span><span className="tabular text-muted-foreground">{num(lang, r.n)}</span></span>
                    <span className="h-2 rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground" style={{ width: `${(r.n / max) * 100}%` }} /></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">{tr({ ar: "المدن", en: "Cities" })}</span>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {need.cities.map((c) => (
                  <li key={c.city.en} className="flex flex-col rounded-2xl bg-muted px-3 py-2">
                    <span className="text-lg font-semibold tabular">{c.pct}%</span>
                    <span className="text-xs text-muted-foreground">{tr(c.city)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-muted-foreground">{tr(NEED_SOURCE)}</p>
          </div>
        </Section>

        <Section title={tr({ ar: "المهارات المطلوبة مقابل الخطة", en: "Skills in demand vs the study plan" })}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card px-5">
            {need.skills.map((s) => (
              <li key={typeof s.skill === "string" ? s.skill : s.skill.en} className="flex items-center justify-between gap-3 py-3">
                <span className="flex flex-col">
                  <span className="font-medium" dir={typeof s.skill === "string" ? "ltr" : undefined}>{typeof s.skill === "string" ? s.skill : tr(s.skill)}</span>
                  <span className="text-xs text-muted-foreground tabular">{tr({ ar: `في ${s.share}% من الإعلانات`, en: `In ${s.share}% of adverts` })}</span>
                </span>
                <StateBadge tone={TAUGHT_TONE[s.taught]}>{tr(TAUGHT[s.taught])}</StateBadge>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title={tr({ ar: "فرص مستحدثة من الاحتياج", en: "New opportunities from the need" })}>
          <ul className="flex flex-col gap-3">
            {need.opportunities.map((o) => {
              const st = states[o.id]
              const share = o.kind !== "partner"
              return (
                <li key={o.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-5 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(o.title)} {st && <StateBadge tone="success">{st === "shared" ? tr({ ar: "شوركت مع الطلاب", en: "Shared with students" }) : tr({ ar: "اقتُرحت على الشركة", en: "Proposed to the company" })}</StateBadge>}</span>
                    <span className="text-sm text-muted-foreground">{tr(o.with)}{o.seats ? ` · ${tr({ ar: `${o.seats} مقاعد`, en: `${o.seats} places` })}` : ""} · {tr(OPP_KIND[o.kind])}</span>
                  </div>
                  <Button
                    variant={st ? "ghost" : "outline"}
                    disabled={!!st}
                    className="h-11 w-fit rounded-full px-4"
                    onClick={() => {
                      set(o.id, share ? "shared" : "proposed")
                      toast(share ? tr({ ar: "شوركت الفرصة مع طلاب القسم، وتظهر في «الفرص» بعلامة «من الاحتياج»", en: "Shared with the department's students; it shows in Opportunities, marked \"From need\"" }) : tr({ ar: "أُرسل الاقتراح إلى الشركة في الرسائل", en: "The proposal was sent to the company in messages" }))
                    }}
                  >
                    {share ? <Share2 className="size-4" /> : <Send className="size-4" />}
                    {share ? tr({ ar: "شارك مع الطلاب", en: "Share with students" }) : tr({ ar: "اقترح على الشركة", en: "Propose to the company" })}
                  </Button>
                </li>
              )
            })}
          </ul>
          <Link href="/university/opportunities?tab=need" className="w-fit text-sm font-medium underline-offset-4 hover:underline">{tr({ ar: "كل الفرص من الاحتياج", en: "All opportunities from need" })}</Link>
        </Section>

        <Section title={tr({ ar: "ملاحظات للخطة الدراسية", en: "Notes for the study plan" })}>
          <div className="flex flex-col gap-4 rounded-3xl bg-paper-muted p-6">
            <ul className="flex flex-col gap-3">
              {need.notes.map((n, i) => <li key={i} className="flex gap-3 leading-relaxed"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-foreground" />{tr(n)}</li>)}
            </ul>
            {missing.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {tr({ ar: "مهارات مطلوبة ليست في الخطة كاملة: ", en: "Skills in demand not fully in the plan: " })}
                {missing.map((m) => (typeof m.skill === "string" ? m.skill : tr(m.skill))).join(lang === "ar" ? "، " : ", ")}
              </p>
            )}
            <p className={cn("text-xs text-muted-foreground")}>{tr({ ar: "يُصدَّر هذا القسم بصيغة PDF للجنة الخطة.", en: "This section exports as a PDF for the plan committee." })}</p>
          </div>
        </Section>
      </div>
    </div>
  )
}
