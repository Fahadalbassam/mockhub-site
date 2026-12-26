"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Download, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Stat } from "@/components/portal/stat"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { Confirm, downloadCsv, Panel } from "@/components/portal/panel"
import { useLang, useT } from "@/components/providers/lang"
import { companyAction } from "@/lib/server/admin-actions"
import { COMPANY_STATUS, MEMBER_ROLES, type AdminCompany, type CompanyStatus } from "@/lib/data/admin-companies"
import { useViewLog } from "@/components/admin/record-sheet"
import { ViewAs } from "@/components/admin/view-as"
import { num } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type Tab = "all" | "verified" | "pending" | "suspended"
const TONE: Record<CompanyStatus, Tone> = { verified: "success", pending: "outline", info_requested: "sand", suspended: "danger" }

/** المنشآت: figures, tabs, search, export, and one sheet per company. */
export function CompaniesAdmin({ initial, publicIds = [] }: { initial: AdminCompany[]; publicIds?: string[] }) {
  const tr = useT()
  const lang = useLang()
  const [list, setList] = React.useState(initial)
  const [tab, setTab] = React.useState<Tab>("all")
  const [q, setQ] = React.useState("")
  const [open, setOpen] = React.useState<string | null>(null)
  const [confirm, setConfirm] = React.useState<"suspend" | null>(null)
  const [busy, setBusy] = React.useState(false)
  const logView = useViewLog()
  // Opening a company's file is a private view: written to the audit log once per page view.
  const openCompany = (id: string) => {
    setOpen(id)
    logView(`company:${id}`)
  }

  const inTab = (c: AdminCompany) => tab === "all" || (tab === "pending" ? c.status === "pending" || c.status === "info_requested" : c.status === tab)
  const shown = list.filter((c) => inTab(c) && (!q || `${c.name.ar} ${c.name.en} ${c.cr} ${c.city.ar} ${c.city.en} ${c.owner.email}`.toLowerCase().includes(q.toLowerCase())))
  const current = list.find((c) => c.id === open) ?? null
  const count = (s: CompanyStatus[]) => list.filter((c) => s.includes(c.status)).length
  const jobAds = list.reduce((n, c) => n + c.jobs.active + c.jobs.review + c.jobs.closed, 0)

  const act = async (c: AdminCompany, value: "verified" | "info_requested" | "suspended" | "active", done: { ar: string; en: string }) => {
    setBusy(true)
    const res = await companyAction(c.id, value)
    setBusy(false)
    if (!res.ok) {
      toast(tr({ ar: "تعذّر حفظ القرار. سجّل الدخول من جديد.", en: "Couldn't save the decision. Sign in again." }))
      return
    }
    const status: CompanyStatus = value === "active" ? "verified" : value
    setList((l) => l.map((x) => (x.id === c.id ? { ...x, status, history: [{ text: COMPANY_STATUS[status], date: { ar: "الآن", en: "Now" } }, ...x.history] } : x)))
    toast(tr(done))
  }

  const exportCsv = () =>
    downloadCsv("companies.csv", [
      ["name", "cr", "city", "status", "owner", "members", "active_jobs", "applicants", "hires"],
      ...shown.map((c) => [c.name.en, c.cr, c.city.en, c.status, c.owner.email, c.members, c.jobs.active, c.applicants, c.hires]),
    ])

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-5">
        <Stat label={tr({ ar: "كل المنشآت", en: "All companies" })} value={num(lang, list.length)} line={tr({ ar: "على موك هب", en: "On MockHub" })} />
        <Stat label={tr({ ar: "موثقة", en: "Verified" })} value={num(lang, count(["verified"]))} line={tr({ ar: "سجل تجاري مطابق", en: "CR matched" })} />
        <Stat label={tr({ ar: "بانتظار التوثيق", en: "Pending" })} value={num(lang, count(["pending", "info_requested"]))} line={tr({ ar: "بينها طلبات معلومات", en: "Including info requests" })} />
        <Stat label={tr({ ar: "موقوفة", en: "Suspended" })} value={num(lang, count(["suspended"]))} line={tr({ ar: "بعد بلاغات أو وثائق منتهية", en: "After reports or expired papers" })} />
        <Stat label={tr({ ar: "إعلانات الوظائف", en: "Job ads" })} value={num(lang, jobAds)} line={tr({ ar: "نُشرت عبرها", en: "Posted through them" })} />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
          <TabsList className="h-11">
            {(["all", "verified", "pending", "suspended"] as Tab[]).map((k) => (
              <TabsTrigger key={k} value={k} className="h-9 px-4">
                {tr(k === "all" ? { ar: "الكل", en: "All" } : k === "verified" ? { ar: "موثقة", en: "Verified" } : k === "pending" ? { ar: "بانتظار التوثيق", en: "Pending" } : { ar: "موقوفة", en: "Suspended" })}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr({ ar: "الاسم أو السجل التجاري أو البريد", en: "Name, CR or email" })} className="h-11 ps-9" aria-label={tr({ ar: "بحث", en: "Search" })} />
        </div>
        <Button variant="outline" className="h-11 rounded-full" onClick={exportCsv}><Download className="size-4" /> {tr({ ar: "تصدير CSV", en: "Export CSV" })}</Button>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">{tr({ ar: "لا منشآت هنا.", en: "No companies here." })}</p>
      ) : (
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {shown.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => openCompany(c.id)} className="flex min-h-16 w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 text-start transition-colors hover:bg-muted/60">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium">{tr(c.name)}</span>
                  <span className="text-sm text-muted-foreground"><span dir="ltr">{c.cr}</span> · {tr(c.city)} · {tr(c.plan)}{c.live && ` · ${tr({ ar: "طلب جديد من الموقع", en: "New request from the site" })}`}</span>
                </span>
                {c.reports.length > 0 && <span className="text-sm text-destructive">{lang === "ar" ? `${num(lang, c.reports.length)} بلاغ` : `${c.reports.length} report(s)`}</span>}
                <StateBadge tone={TONE[c.status]}>{tr(COMPANY_STATUS[c.status])}</StateBadge>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Panel
        open={!!current}
        onOpenChange={(o) => !o && setOpen(null)}
        title={current ? tr(current.name) : ""}
        description={current ? <span><span dir="ltr">{current.cr}</span> · {tr(current.city)} · {tr(COMPANY_STATUS[current.status])}</span> : undefined}
        footer={
          current && (
            <div className="flex flex-wrap gap-2">
              {current.status !== "verified" && current.status !== "suspended" && (
                <Button className="h-11 rounded-full" disabled={busy} onClick={() => act(current, "verified", { ar: "وُثقت المنشأة", en: "Company verified" })}>{tr({ ar: "توثيق", en: "Verify" })}</Button>
              )}
              {current.status !== "suspended" && (
                <Button variant="outline" className="h-11 rounded-full" disabled={busy} onClick={() => act(current, "info_requested", { ar: "أُرسل طلب معلومات إلى المالك", en: "Information requested from the owner" })}>{tr({ ar: "طلب معلومات", en: "Ask for more" })}</Button>
              )}
              {current.status === "suspended" ? (
                <Button className="h-11 rounded-full" disabled={busy} onClick={() => act(current, "active", { ar: "أُعيدت المنشأة", en: "Company restored" })}>{tr({ ar: "إعادة التفعيل", en: "Restore" })}</Button>
              ) : (
                <Button variant="ghost" className="h-11 rounded-full text-destructive hover:text-destructive" disabled={busy} onClick={() => setConfirm("suspend")}>{tr({ ar: "إيقاف", en: "Suspend" })}</Button>
              )}
            </div>
          )
        }
      >
        {current && (
          <div className="flex flex-col gap-5 text-sm">
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-muted p-4">
              <div><dt className="text-muted-foreground">{tr({ ar: "السجل التجاري", en: "CR number" })}</dt><dd className="font-medium" dir="ltr">{current.cr}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "المدينة", en: "City" })}</dt><dd className="font-medium">{tr(current.city)}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "المالك", en: "Owner" })}</dt><dd className="font-medium">{tr(current.owner.name)}</dd><dd className="truncate text-muted-foreground" dir="ltr">{current.owner.email}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "الخطة والفوترة", en: "Plan and billing" })}</dt><dd className="font-medium">{tr(current.plan)}</dd><dd className="text-muted-foreground">{tr(current.billing)}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "الوظائف", en: "Jobs" })}</dt><dd className="font-medium">{lang === "ar" ? `${current.jobs.active} نشطة · ${current.jobs.review} مراجعة · ${current.jobs.closed} مغلقة` : `${current.jobs.active} active · ${current.jobs.review} review · ${current.jobs.closed} closed`}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "المتقدمون والتوظيف", en: "Applicants and hires" })}</dt><dd className="font-medium">{lang === "ar" ? `${num(lang, current.applicants)} متقدماً · ${num(lang, current.hires)} توظيفاً` : `${current.applicants} applicants · ${current.hires} hires`}</dd></div>
            </dl>
            <section className="flex flex-col gap-2">
              <h3 className="font-semibold">{tr({ ar: "المالك والفريق", en: "Owner and members" })} <span className="font-normal text-muted-foreground">({num(lang, current.team.length)})</span></h3>
              <ul className="flex flex-col divide-y rounded-xl border">
                {current.team.map((m) => (
                  <li key={m.email || m.name.en} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-3 py-2.5">
                    <span className="flex min-w-0 flex-col">
                      <span className="font-medium">{tr(m.name)}</span>
                      {m.email && <span className="truncate text-muted-foreground" dir="ltr">{m.email}</span>}
                    </span>
                    <span className="flex items-center gap-2">
                      {m.pending && <span className="text-xs text-muted-foreground">{tr({ ar: "دعوة لم تُقبل بعد", en: "Invitation not accepted yet" })}</span>}
                      <StateBadge tone={m.role === "owner" ? "ink" : m.role === "admin" ? "sand" : "outline"}>{tr(MEMBER_ROLES[m.role])}</StateBadge>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="flex flex-col gap-2">
              <h3 className="font-semibold">{tr({ ar: "وثائق التوثيق", en: "Verification documents" })}</h3>
              {current.documents.length === 0 ? <p className="text-muted-foreground">{tr({ ar: "لم تُرفع وثائق بعد.", en: "No documents uploaded yet." })}</p> : <ul className="flex flex-col gap-1.5">{current.documents.map((d) => <li key={d.name} className="flex justify-between gap-3 rounded-xl border px-3 py-2"><span dir="ltr">{d.name}</span><span className="text-muted-foreground">{tr(d.state)}</span></li>)}</ul>}
            </section>
            <section className="flex flex-col gap-2">
              <h3 className="font-semibold">{tr({ ar: "السجل", en: "History" })}</h3>
              <ol className="flex flex-col gap-1.5">{current.history.map((h, i) => <li key={i} className="flex justify-between gap-3"><span>{tr(h.text)}</span><span className="text-muted-foreground">{tr(h.date)}</span></li>)}</ol>
            </section>
            <section className="flex flex-col gap-2">
              <h3 className="font-semibold">{tr({ ar: "البلاغات", en: "Reports" })}</h3>
              {current.reports.length === 0 ? <p className="text-muted-foreground">{tr({ ar: "لا بلاغات.", en: "No reports." })}</p> : (
                <ul className="flex flex-col gap-1.5">{current.reports.map((r, i) => <li key={i} className={cn("rounded-xl bg-destructive-soft px-3 py-2 text-destructive")}>{tr(r.text)}</li>)}</ul>
              )}
            </section>
            {publicIds.includes(current.id) ? (
              <ViewAs target={`company:${current.id}`} path={`/companies/${current.id}`} label={{ ar: "عرض صفحة المنشأة العامة", en: "View public company page" }} />
            ) : (
              <p className="text-muted-foreground">{tr({ ar: "لا صفحة عامة لهذه المنشأة حتى تُوثَّق.", en: "This company has no public page until it is verified." })}</p>
            )}
            <p className="text-xs text-muted-foreground">{tr({ ar: "فتح هذا الملف وكل قرار فيه يُسجّلان في سجل التدقيق باسمك.", en: "Opening this file and every decision in it are written to the audit log under your name." })}</p>
          </div>
        )}
      </Panel>

      <Confirm
        open={confirm === "suspend" && !!current}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={tr({ ar: "إيقاف المنشأة؟", en: "Suspend this company?" })}
        description={tr({ ar: "تتوقف إعلاناتها عن الظهور ولا يستطيع فريقها النشر حتى تُعاد. يصل المالك بريد بالسبب.", en: "Its posts stop showing and its team can't post until it is restored. The owner gets an email with the reason." })}
        action={tr({ ar: "إيقاف", en: "Suspend" })}
        onConfirm={() => {
          setConfirm(null)
          if (current) act(current, "suspended", { ar: "أُوقفت المنشأة", en: "Company suspended" })
        }}
      />
    </div>
  )
}

