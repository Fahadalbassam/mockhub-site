"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SelectField } from "@/components/ui/select-field"
import { CampaignBuilder, type CampaignDraft } from "@/components/campaigns/campaign-builder"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { DEPARTMENTS } from "@/lib/data"
import { THESIS_DETAILS } from "@/lib/data/org-extra"
import { num } from "@/lib/i18n"
import { deleteThesis, newId, restoreThesis, saveThesis, setThesisState, useThesisCampaigns, type ThesisItem } from "@/components/university/campus-store"
import { draftOf, THESIS_STATE, thesisType } from "@/components/university/theses"

/** Faculty research: submit it for the office's review, and follow the department's thesis campaigns. */
export function SupervisorResearch() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const all = useThesisCampaigns()
  const ownDept = typeof account?.answers?.department === "string" ? account.answers.department : "d3"
  const [dept, setDept] = React.useState<string | null>(null)
  const shownDept = dept ?? ownDept
  const [building, setBuilding] = React.useState(false)
  const [initial, setInitial] = React.useState<Partial<CampaignDraft> | undefined>()
  const mine = all.filter((c) => account && c.email === account.email)
  const department = all.filter((c) => c.dept === shownDept && !mine.includes(c) && (c.state === "approved" || c.state === "closed" || c.state === "review"))
  const deptName = DEPARTMENTS.find((d) => d.id === shownDept)?.name

  const start = (c?: ThesisItem) => { setInitial(c ? draftOf(c, lang) : undefined); setBuilding(true) }

  return (
    <div className="flex flex-col gap-8">
      <Section
        title={tr({ ar: "أبحاثي المقدمة", en: "My research submissions" })}
        action={<Button className="h-11 rounded-full px-5" onClick={() => start()}><Plus className="size-4" /> {tr({ ar: "تقديم بحث", en: "Submit research" })}</Button>}
      >
        <p className="-mt-1 text-sm text-muted-foreground">{tr({ ar: "يراجعه مكتب الجامعة، ثم يُنشر في حملات الأطروحات وقائمة أبحاث الحاضنة ليصل إلى الشركاء.", en: "The university office reviews it; then it goes live in thesis campaigns and the incubator's research list, where partners find it." })}</p>
        {mine.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tr({ ar: "لم تقدّم بحثاً بعد. رسالة أو براءة أو مشروع بحثي يبحث عن شريك صناعي.", en: "You haven't submitted any research yet. A thesis, a patent or a research project looking for an industry partner." })}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {mine.map((c) => (
              <li key={c.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(c.title)} <StateBadge tone={THESIS_STATE[c.state].tone}>{c.state === "review" ? tr({ ar: "بانتظار مراجعة المكتب", en: "Waiting for the office" }) : tr(THESIS_STATE[c.state].label)}</StateBadge></span>
                  <span className="text-sm text-muted-foreground">{tr(thesisType(c))}</span>
                  {c.state === "rejected" && c.note && <span className="mt-1 rounded-2xl bg-muted px-3.5 py-2 text-sm">{tr({ ar: "ملاحظة المكتب: ", en: "Office note: " })}{c.note}</span>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(c.state === "draft" || c.state === "rejected") && <Button className="h-10 rounded-full px-5" onClick={() => start(c)}>{tr({ ar: "متابعة", en: "Continue" })}</Button>}
                  {c.state === "review" && <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => { setThesisState(c.id, "draft"); toast(tr({ ar: "سُحب البحث إلى المسودات", en: "Moved back to drafts" })) }}>{tr({ ar: "سحب للتعديل", en: "Withdraw to edit" })}</Button>}
                  {(c.state === "draft" || c.state === "rejected") && (
                    <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => { deleteThesis(c.id); toast(tr({ ar: "حُذفت المسودة", en: "Draft deleted" }), { action: { label: tr({ ar: "تراجع", en: "Undo" }), onClick: () => restoreThesis(c.id) } }) }}>{tr({ ar: "حذف", en: "Delete" })}</Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title={tr({ ar: "حملات أطروحات القسم", en: "Department thesis campaigns" })}
        action={
          <SelectField value={shownDept} onValueChange={setDept} options={DEPARTMENTS.map((d) => ({ value: d.id, label: tr(d.name) + (d.id === ownDept ? tr({ ar: " (قسمي)", en: " (mine)" }) : "") }))} className="w-48 sm:w-60" aria-label={tr({ ar: "القسم", en: "Department" })} />
        }
      >
        {department.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tr({ ar: `لا حملات منشورة لقسم ${deptName ? tr(deptName) : ""} بعد.`, en: `No published campaigns for ${deptName ? tr(deptName) : "this department"} yet.` })}</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {department.map((c) => {
              const d = THESIS_DETAILS[c.id]
              return (
                <li key={c.id} className="flex flex-col gap-1.5 rounded-3xl border bg-card p-5">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(c.title)} <StateBadge tone={THESIS_STATE[c.state].tone}>{tr(THESIS_STATE[c.state].label)}</StateBadge></span>
                  <span className="text-sm text-muted-foreground">{tr(thesisType(c))}{c.by ? ` · ${tr(c.by)}` : ""}</span>
                  {d && <span className="text-sm">{tr(d.summary)}</span>}
                  {d && d.views > 0 && <span className="text-xs text-muted-foreground">{lang === "ar" ? `${num(lang, d.views)} مشاهدة · ${num(lang, d.enquiries)} استفساراً من الشركاء` : `${d.views.toLocaleString("en")} views · ${d.enquiries} partner enquiries`}</span>}
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <CampaignBuilder
        owner="university"
        open={building}
        initial={initial}
        onOpenChange={setBuilding}
        onDone={(d, state) => {
          const prev = mine.find((c) => c.id === d.id)
          const id = prev ? d.id : newId("rs")
          const name = account?.name ?? ""
          saveThesis({ id, draft: { ...d, id }, state: state === "draft" ? "draft" : "review", dept: ownDept, by: { ar: name, en: name }, email: account?.email, at: Date.now() })
          toast(tr(state === "draft" ? { ar: "حُفظت المسودة", en: "Draft saved" } : { ar: "أُرسل البحث لمراجعة مكتب الجامعة", en: "Research sent to the university office for review" }))
          setBuilding(false)
        }}
      />
    </div>
  )
}
