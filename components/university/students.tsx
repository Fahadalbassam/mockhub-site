"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { ChevronLeft, ChevronRight, Download, Lock, MessagesSquare, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SelectField } from "@/components/ui/select-field"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { downloadCsv } from "@/components/portal/panel"
import { UserAvatar } from "@/components/shell/user-avatar"
import { SetCrumb } from "@/components/shell/crumbs"
import { FilterDrawer } from "@/components/portal/filter-drawer"
import { useLang, useT } from "@/components/providers/lang"
import { CITIES, companyById, DEPARTMENTS, personById } from "@/lib/data"
import { COOP_STATUS, STUDENTS, UNI_TRAINEES, type CoopStatus } from "@/lib/data/org-extra"
import { num } from "@/lib/i18n"

const deptName = (id: string) => DEPARTMENTS.find((d) => d.id === id)!.name
const coopTone = (c: CoopStatus) => (c === "now" ? "ink" : c === "done" ? "success" : c === "placed" ? "sand" : "outline")

export function StudentsDirectory() {
  const tr = useT()
  const lang = useLang()
  const [q, setQ] = React.useState("")
  const [dept, setDept] = React.useState("")
  const [status, setStatus] = React.useState<"" | "student" | "graduate">("")
  const [coop, setCoop] = React.useState<CoopStatus | "">("")
  const Go = lang === "ar" ? ChevronLeft : ChevronRight

  const list = STUDENTS.filter((s) => {
    const p = personById(s.person)
    if (q && !`${p.name.ar} ${p.name.en}`.toLowerCase().includes(q.toLowerCase())) return false
    if (dept && s.department !== dept) return false
    if (status && s.status !== status) return false
    if (coop && s.coop !== coop) return false
    return true
  })

  const exportList = () => {
    downloadCsv("students.csv", [
      ["name", "department", "status", "year", "coop"],
      ...list.map((s) => [personById(s.person).name.en, deptName(s.department).en, s.status, s.year ?? "", s.coop]),
    ])
    toast(tr({ ar: "صُدّرت القائمة", en: "List exported" }))
  }

  const fields = (width: string) => (
    <>
      <SelectField value={dept || "all"} onValueChange={(v) => setDept(v === "all" ? "" : v)} options={[{ value: "all", label: tr({ ar: "كل الأقسام", en: "All departments" }) }, ...DEPARTMENTS.map((d) => ({ value: d.id, label: tr(d.name) }))]} className={`h-12 ${width} rounded-2xl`} aria-label={tr({ ar: "القسم", en: "Department" })} />
      <SelectField
        value={status || "all"}
        onValueChange={(v) => setStatus(v === "all" ? "" : (v as "student" | "graduate"))}
        options={[
          { value: "all", label: tr({ ar: "طلاب وخريجون", en: "Students and graduates" }) },
          { value: "student", label: tr({ ar: "طلاب", en: "Students" }) },
          { value: "graduate", label: tr({ ar: "خريجون", en: "Graduates" }) },
        ]}
        className={`h-12 ${width} rounded-2xl`}
        aria-label={tr({ ar: "الحالة", en: "Status" })}
      />
      <SelectField value={coop || "all"} onValueChange={(v) => setCoop(v === "all" ? "" : (v as CoopStatus))} options={[{ value: "all", label: tr({ ar: "كل حالات التدريب", en: "Any co-op status" }) }, ...(Object.keys(COOP_STATUS) as CoopStatus[]).map((c) => ({ value: c, label: tr(COOP_STATUS[c]) }))]} className={`h-12 ${width} rounded-2xl`} aria-label={tr({ ar: "التدريب التعاوني", en: "Co-op" })} />
    </>
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 rounded-3xl border bg-card p-2 lg:flex-row">
        <div className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="search" placeholder={tr({ ar: "ابحث بالاسم", en: "Search by name" })} className="h-12 rounded-2xl border-0 bg-transparent ps-10 shadow-none" aria-label={tr({ ar: "بحث", en: "Search" })} />
          </div>
          <FilterDrawer
            className="sm:hidden"
            active={(dept ? 1 : 0) + (status ? 1 : 0) + (coop ? 1 : 0)}
            results={list.length}
            title={tr({ ar: "تصفية الطلاب", en: "Filter students" })}
            onClear={() => { setDept(""); setStatus(""); setCoop("") }}
          >
            {fields("w-full")}
          </FilterDrawer>
        </div>
        <div className="hidden grid-cols-3 gap-2 sm:grid">{fields("w-auto")}</div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{lang === "ar" ? `${num(lang, list.length)} من ${num(lang, STUDENTS.length)}` : `${list.length} of ${STUDENTS.length}`}</span>
        <div className="flex gap-2">
          <Button variant="outline" className="h-11 rounded-full" onClick={() => toast(tr({ ar: "ارفع ملف CSV بالأعمدة: الرقم الجامعي، الاسم، القسم، السنة", en: "Upload a CSV with columns: ID, name, department, year" }))}>{tr({ ar: "رفع قائمة", en: "Upload list" })}</Button>
          <Button variant="outline" className="h-11 rounded-full" onClick={exportList}><Download className="size-4" /> {tr({ ar: "تصدير", en: "Export" })}</Button>
        </div>
      </div>
      {list.length === 0 ? (
        <Empty className="rounded-3xl border border-dashed py-14">
          <EmptyHeader>
            <EmptyTitle>{tr({ ar: "لا أحد بهذه التصفية", en: "No one matches these filters" })}</EmptyTitle>
            <EmptyDescription>{tr({ ar: "خفّف التصفية أو ارفع قائمة الطلاب المحدثة.", en: "Loosen the filters or upload the latest student list." })}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {list.map((s) => {
            const p = personById(s.person)
            return (
              <li key={s.id}>
                <Link href={`/university/students/${s.id}`} className="flex items-center gap-3 px-4 py-3.5 outline-none transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset md:px-5">
                  <UserAvatar name={tr(p.name)} className="size-10" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-medium">{tr(p.name)}</span>
                    <span className="truncate text-sm text-muted-foreground">
                      {tr(deptName(s.department))} · {s.status === "graduate" ? tr({ ar: "خريج", en: "Graduate" }) : lang === "ar" ? `السنة ${s.year}` : `Year ${s.year}`}
                    </span>
                  </span>
                  <StateBadge tone={coopTone(s.coop)} className="hidden sm:inline-flex">{tr(COOP_STATUS[s.coop])}</StateBadge>
                  <Go className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function StudentDetail({ id }: { id: string }) {
  const tr = useT()
  const lang = useLang()
  const s = STUDENTS.find((x) => x.id === id)
  if (!s) return <p className="text-muted-foreground">{tr({ ar: "لم نجد هذا الطالب.", en: "We couldn't find this student." })}</p>
  const p = personById(s.person)
  const trainee = UNI_TRAINEES.find((t) => t.person === s.person)
  return (
    <div className="flex flex-col gap-8">
      <SetCrumb title={p.name} />
      <header className="flex flex-wrap items-center gap-4">
        <UserAvatar name={tr(p.name)} className="size-16" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-2xl font-semibold leading-tight md:text-[1.75rem]">{tr(p.name)}</h1>
          <span className="text-muted-foreground">{tr(deptName(s.department))} · {s.status === "graduate" ? tr({ ar: "خريج", en: "Graduate" }) : lang === "ar" ? `السنة ${s.year}` : `Year ${s.year}`} · {tr(CITIES[p.city])}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {trainee && <Button render={<Link href="/university/coop" />} variant="outline" className="h-11 rounded-full px-5">{tr({ ar: "ملف التدريب", en: "Co-op file" })}</Button>}
          <Button render={<Link href="/university/messages" />} className="h-11 rounded-full px-5"><MessagesSquare className="size-4" aria-hidden /> {tr({ ar: "مراسلة", en: "Message" })}</Button>
        </div>
      </header>
      <div className="grid gap-6 lg:grid-cols-3">
        <Section title={tr({ ar: "الملف الأكاديمي", en: "Academic record" })}>
          <dl className="grid gap-3 rounded-3xl border bg-card p-5 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{tr({ ar: "المعدل", en: "GPA" })}</dt><dd className="tabular">{s.gpa} / 5</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{tr({ ar: "التخصص", en: "Major" })}</dt><dd>{p.major ? tr(p.major) : "—"}</dd></div>
            <div className="flex flex-col gap-2"><dt className="text-muted-foreground">{tr({ ar: "المهارات", en: "Skills" })}</dt><dd className="flex flex-wrap gap-1.5" dir="ltr">{p.skills.map((k) => <span key={k} className="rounded-full border px-2.5 py-0.5 text-xs">{k}</span>)}</dd></div>
          </dl>
        </Section>
        <Section title={tr({ ar: "التدريب التعاوني", en: "Co-op" })}>
          <div className="flex flex-col gap-3 rounded-3xl border bg-card p-5 text-sm">
            <StateBadge tone={coopTone(s.coop)} className="w-fit">{tr(COOP_STATUS[s.coop])}</StateBadge>
            {trainee ? (
              <dl className="grid gap-2">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{tr({ ar: "جهة التدريب", en: "Provider" })}</dt><dd>{tr(companyById(trainee.provider).name)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{tr({ ar: "المشرف", en: "Supervisor" })}</dt><dd>{tr(trainee.supervisor)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{tr({ ar: "الأسبوع", en: "Week" })}</dt><dd className="tabular">{trainee.week} / 28</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{tr({ ar: "الساعات المعتمدة", en: "Approved hours" })}</dt><dd className="tabular">{trainee.hours} / 840</dd></div>
              </dl>
            ) : (
              <p className="text-muted-foreground">{s.coop === "done" ? tr({ ar: "أنهى التدريب وأصدرت الجامعة شهادته.", en: "Completed; the university issued the certificate." }) : tr({ ar: "لم يُسكَّن بعد.", en: "Not placed yet." })}</p>
            )}
          </div>
        </Section>
        <Section title={tr({ ar: "التوظيف", en: "Employment" })}>
          <div className="flex flex-col gap-2 rounded-3xl border bg-card p-5 text-sm">
            {s.employer ? (
              <>
                <span className="font-medium">{tr(companyById(s.employer).name)}</span>
                <span className="text-muted-foreground">{tr(s.employedIn!)}</span>
                <span className="text-xs text-muted-foreground">{tr({ ar: "سجلته الشركة على المنصة", en: "Recorded by the company on the platform" })}</span>
              </>
            ) : (
              <span className="text-muted-foreground">{s.status === "student" ? tr({ ar: "ما زال طالباً.", en: "Still a student." }) : tr({ ar: "لا وظيفة مسجلة بعد.", en: "No job recorded yet." })}</span>
            )}
          </div>
        </Section>
      </div>
      <p className="flex items-start gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
        <Lock className="mt-0.5 size-4 shrink-0" />
        {tr({ ar: "لا ترى الجامعة الرسائل ولا الطلبات الجارية ولا الرواتب ولا القيمة السوقية. يظهر مكان العمل بموافقة الطالب.", en: "The university never sees messages, applications in progress, salaries or market value. Where they work shows with the student's consent." })}
      </p>
    </div>
  )
}
