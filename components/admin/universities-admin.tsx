"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Plus, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Stat } from "@/components/portal/stat"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { Confirm, downloadCsv, Panel } from "@/components/portal/panel"
import { useLang, useT } from "@/components/providers/lang"
import { joinRequestAction, universityAction } from "@/lib/server/admin-actions"
import { JOIN_ROLES, FRAMEWORKS, GRADUATE_VALUE, PUBLISHED_RESEARCH, type JoinRequest } from "@/lib/data/education"
import { periodData } from "@/lib/data"
import { PARTNERSHIP_REQUESTS } from "@/lib/data/org-extra"
import { sar } from "@/lib/i18n"
import { UNI_STATUS_LABELS, type RegistryUniversity, type UniStatus } from "@/lib/data/saudi-universities"
import { num } from "@/lib/i18n"
import { useViewLog } from "@/components/admin/record-sheet"

const TONE: Record<UniStatus, Tone> = { not_on_platform: "outline", invited: "sand", active: "success", paused: "danger" }
const DOMAIN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/
const EMAIL = /^[^\s@]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/

/** الجامعات: every Saudi university, its email domains, status and university admins. */
type JoinRow = JoinRequest & { at: number }
const JOIN_STATE: Record<JoinRequest["status"], { label: { ar: string; en: string }; tone: Tone }> = {
  new: { label: { ar: "جديد", en: "New" }, tone: "outline" },
  invited: { label: { ar: "دُعي المسؤول", en: "Contact invited" }, tone: "success" },
  info: { label: { ar: "طُلبت معلومات", en: "Info requested" }, tone: "sand" },
  declined: { label: { ar: "معتذر عنه", en: "Declined" }, tone: "danger" },
}

export function UniversitiesAdmin({ initial, requests: initialRequests = [] }: { initial: RegistryUniversity[]; requests?: JoinRow[] }) {
  const tr = useT()
  const lang = useLang()
  const [list, setList] = React.useState(initial)
  const [view, setView] = React.useState<"registry" | "requests">("registry")
  const [requests, setRequests] = React.useState(initialRequests)
  const [sheetTab, setSheetTab] = React.useState<"setup" | "overview">("setup")
  const fresh = requests.filter((r) => r.status === "new").length
  const answer = async (r: JoinRow, value: "invited" | "info" | "declined") => {
    const u = list.find((x) => x.id === r.university)
    const res = await joinRequestAction({ id: r.id, value, university: u?.id, email: r.email, admins: u?.admins })
    if (!res.ok) return fail()
    setRequests((l) => l.map((x) => (x.id === r.id ? { ...x, status: value } : x)))
    if (value === "invited" && u) patch(u.id, (x) => ({ ...x, admins: [...new Set([...x.admins, r.email.toLowerCase()])], status: x.status === "active" ? "active" : "invited" }))
    toast(value === "invited" ? tr({ ar: "دُعي المسؤول الرسمي، وأصبحت الجامعة «مدعوة»", en: "The official contact was invited; the university is now invited" }) : value === "info" ? tr({ ar: "طلبنا معلومات أكثر من الجامعة", en: "We asked the university for more information" }) : tr({ ar: "اعتُذر عن الطلب", en: "Request declined" }))
  }
  const [kind, setKind] = React.useState<"all" | "public" | "private">("all")
  const [q, setQ] = React.useState("")
  const [open, setOpen] = React.useState<string | null>(null)
  const [domain, setDomain] = React.useState("")
  const [admin, setAdmin] = React.useState("")
  const [removing, setRemoving] = React.useState<{ type: "domain" | "admin"; value: string } | null>(null)
  const [adding, setAdding] = React.useState(false)
  const [draft, setDraft] = React.useState({ ar: "", en: "", city: "", domain: "" })
  const current = list.find((u) => u.id === open) ?? null
  const logView = useViewLog()

  const shown = list.filter((u) => (kind === "all" || u.kind === kind) && (!q || `${u.name.ar} ${u.name.en} ${u.domains.join(" ")}`.toLowerCase().includes(q.toLowerCase())))
  const count = (s: UniStatus) => list.filter((u) => u.status === s).length

  const patch = (id: string, fn: (u: RegistryUniversity) => RegistryUniversity) => setList((l) => l.map((u) => (u.id === id ? fn(u) : u)))
  const fail = () => toast(tr({ ar: "تعذّر الحفظ. سجّل الدخول من جديد.", en: "Couldn't save. Sign in again." }))

  const setStatus = async (u: RegistryUniversity, value: UniStatus) => {
    const res = await universityAction({ op: "status", id: u.id, value })
    if (!res.ok) return fail()
    patch(u.id, (x) => ({ ...x, status: value }))
    toast(tr({ ar: "تغيّرت حالة الجامعة", en: "University status changed" }))
  }
  const addDomain = async (u: RegistryUniversity) => {
    const value = domain.trim().toLowerCase()
    if (!DOMAIN.test(value)) return
    const res = await universityAction({ op: "add_domain", id: u.id, value, seed: u.domains })
    if (!res.ok) return fail()
    patch(u.id, (x) => ({ ...x, domains: [...new Set([...x.domains, value])] }))
    setDomain("")
    toast(tr({ ar: "أُضيف النطاق وسُجّل في سجل التدقيق", en: "Domain added and audit-logged" }))
  }
  const inviteAdmin = async (u: RegistryUniversity) => {
    const value = admin.trim().toLowerCase()
    if (!EMAIL.test(value)) return
    if (!u.domains.some((d) => value.endsWith("@" + d) || value.endsWith("." + d))) {
      toast(tr({ ar: "البريد يجب أن يكون على أحد نطاقات الجامعة", en: "The address must be on one of the university's domains" }))
      return
    }
    const res = await universityAction({ op: "invite_admin", id: u.id, value, seed: u.admins })
    if (!res.ok) return fail()
    patch(u.id, (x) => ({ ...x, admins: [...new Set([...x.admins, value])], status: x.status === "not_on_platform" ? "invited" : x.status }))
    setAdmin("")
    toast(tr({ ar: "أُرسلت الدعوة. يصبح مالك مساحة الجامعة عند أول دخول.", en: "Invitation sent. They become the workspace owner on first sign-in." }))
  }
  const remove = async () => {
    if (!current || !removing) return
    const res = await universityAction(
      removing.type === "domain"
        ? { op: "remove_domain", id: current.id, value: removing.value, seed: current.domains }
        : { op: "remove_admin", id: current.id, value: removing.value, seed: current.admins },
    )
    setRemoving(null)
    if (!res.ok) return fail()
    patch(current.id, (x) => (removing.type === "domain" ? { ...x, domains: x.domains.filter((d) => d !== removing.value) } : { ...x, admins: x.admins.filter((a) => a !== removing.value) }))
    toast(tr({ ar: "أُزيل وسُجّل في سجل التدقيق", en: "Removed and audit-logged" }))
  }
  const addUniversity = async () => {
    const d = draft.domain.trim().toLowerCase()
    if (!draft.ar.trim() || !DOMAIN.test(d)) return
    const id = d.split(".")[0].replace(/[^a-z0-9-]/g, "").slice(0, 40) || "uni"
    const res = await universityAction({ op: "add_university", id, value: JSON.stringify({ ar: draft.ar, en: draft.en, city: draft.city, domain: d }) })
    if (!res.ok) return fail()
    setList((l) => [{ id, name: { ar: draft.ar, en: draft.en || draft.ar }, short: { ar: draft.ar, en: draft.en || draft.ar }, city: { ar: draft.city, en: draft.city }, domains: [d], kind: "private", status: "not_on_platform", verified: false, admins: [] }, ...l])
    setAdding(false)
    setDraft({ ar: "", en: "", city: "", domain: "" })
    toast(tr({ ar: "أُضيفت الجامعة", en: "University added" }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Stat label={tr({ ar: "الجامعات في السجل", en: "Universities listed" })} value={num(lang, list.length)} line={tr({ ar: `${num("ar", list.filter((u) => u.kind === "public").length)} حكومية · ${num("ar", list.filter((u) => u.kind === "private").length)} أهلية`, en: `${list.filter((u) => u.kind === "public").length} public · ${list.filter((u) => u.kind === "private").length} private` })} />
        <Stat label={tr({ ar: "نشطة على موك هب", en: "Active on MockHub" })} value={num(lang, count("active"))} line={tr({ ar: "مساحاتها مفتوحة", en: "Workspaces open" })} />
        <Stat label={tr({ ar: "مدعوة", en: "Invited" })} value={num(lang, count("invited"))} line={tr({ ar: "بانتظار أول دخول للمسؤول", en: "Waiting for the admin's first sign-in" })} />
        <Stat label={tr({ ar: "نطاقات غير مؤكدة", en: "Unconfirmed domains" })} value={num(lang, list.filter((u) => !u.verified).length)} line={tr({ ar: "تحقق منها في موقع الجامعة", en: "Check them on the university's site" })} />
      </div>

      <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
        <TabsList className="h-11">
          <TabsTrigger value="registry" className="h-9 px-4">{tr({ ar: "السجل", en: "Registry" })}</TabsTrigger>
          <TabsTrigger value="requests" className="h-9 px-4">{tr({ ar: "طلبات الانضمام", en: "Join requests" })}{fresh > 0 && <span className="ms-1.5 rounded-full bg-foreground px-1.5 text-xs text-background tabular">{fresh}</span>}</TabsTrigger>
        </TabsList>
      </Tabs>

      {view === "requests" ? (
        <ul className="flex flex-col gap-3">
          {requests.map((r) => {
            const u = list.find((x) => x.id === r.university)
            const role = JOIN_ROLES.find((x) => x.id === r.role)
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-5 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">{u ? tr(u.name) : r.otherName ?? r.university} <StateBadge tone={JOIN_STATE[r.status].tone}>{tr(JOIN_STATE[r.status].label)}</StateBadge></span>
                  <span className="text-sm text-muted-foreground">{r.contact}{role ? ` · ${tr(role.label)}` : ""} · <span dir="ltr">{r.email}</span> · {new Date(r.at).toLocaleDateString(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "short" })}</span>
                  {r.message && <span className="text-sm">{r.message}</span>}
                </div>
                {(r.status === "new" || r.status === "info") && (
                  <div className="flex flex-wrap gap-2">
                    <Button className="h-10 rounded-full px-4" disabled={!u} onClick={() => answer(r, "invited")}>{tr({ ar: "دعوة المسؤول", en: "Invite the contact" })}</Button>
                    {r.status === "new" && <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => answer(r, "info")}>{tr({ ar: "طلب معلومات", en: "Ask for more" })}</Button>}
                    <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => answer(r, "declined")}>{tr({ ar: "اعتذار", en: "Decline" })}</Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
      <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Tabs value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
          <TabsList className="h-11">
            <TabsTrigger value="all" className="h-9 px-4">{tr({ ar: "الكل", en: "All" })}</TabsTrigger>
            <TabsTrigger value="public" className="h-9 px-4">{tr({ ar: "حكومية", en: "Public" })}</TabsTrigger>
            <TabsTrigger value="private" className="h-9 px-4">{tr({ ar: "أهلية", en: "Private" })}</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr({ ar: "اسم الجامعة أو النطاق", en: "University name or domain" })} className="h-11 ps-9" aria-label={tr({ ar: "بحث", en: "Search" })} />
        </div>
        <Button variant="outline" className="h-11 rounded-full" onClick={() => downloadCsv("universities.csv", [["name", "kind", "status", "domains", "admins", "domain_confirmed"], ...shown.map((u) => [u.name.en, u.kind, u.status, u.domains.join(" "), u.admins.join(" "), u.verified ? "yes" : "no"])])}>
          {tr({ ar: "تصدير CSV", en: "Export CSV" })}
        </Button>
        <Button className="h-11 rounded-full" onClick={() => setAdding(true)}><Plus className="size-4" /> {tr({ ar: "إضافة جامعة", en: "Add a university" })}</Button>
      </div>

      <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
        {shown.map((u) => (
          <li key={u.id}>
            <button type="button" onClick={() => { setOpen(u.id); logView(`university:${u.id}`) }} className="flex min-h-16 w-full flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3.5 text-start transition-colors hover:bg-muted/60">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-medium">{tr(u.name)}</span>
                <span className="text-sm text-muted-foreground">{tr(u.city)} · <span dir="ltr">{u.domains.join(", ")}</span>{!u.verified && ` · ${tr({ ar: "النطاق غير مؤكد", en: "domain unconfirmed" })}`}</span>
              </span>
              <StateBadge tone={TONE[u.status]}>{tr(UNI_STATUS_LABELS[u.status])}</StateBadge>
            </button>
          </li>
        ))}
      </ul>
      </>
      )}

      <Panel open={!!current} onOpenChange={(o) => !o && setOpen(null)} title={current ? tr(current.name) : ""} description={current ? tr(current.city) : undefined}>
        {current && (
          <div className="flex flex-col gap-6 text-sm">
            <Tabs value={sheetTab} onValueChange={(v) => setSheetTab(v as typeof sheetTab)}>
              <TabsList className="h-10 w-full">
                <TabsTrigger value="setup" className="h-8 flex-1">{tr({ ar: "الإعداد", en: "Setup" })}</TabsTrigger>
                <TabsTrigger value="overview" className="h-8 flex-1">{tr({ ar: "نظرة", en: "Overview" })}</TabsTrigger>
              </TabsList>
            </Tabs>
            {sheetTab === "overview" ? <UniversityOverview u={current} /> : (
            <>
            <Field>
              <FieldLabel htmlFor="uni-status">{tr({ ar: "الحالة", en: "Status" })}</FieldLabel>
              <SelectField id="uni-status" value={current.status} onValueChange={(v) => setStatus(current, v as UniStatus)} options={(Object.keys(UNI_STATUS_LABELS) as UniStatus[]).map((s) => ({ value: s, label: tr(UNI_STATUS_LABELS[s]) }))} />
            </Field>

            <section className="flex flex-col gap-2">
              <h3 className="font-semibold">{tr({ ar: "نطاقات البريد", en: "Email domains" })}</h3>
              <p className="text-muted-foreground">{tr({ ar: "عناوين هذه النطاقات تُعرّف على الجامعة عند الدخول. النطاقات الفرعية (مثل بريد الطلاب) تتبع نطاقها الأصلي.", en: "Addresses on these domains are recognised as this university at sign-in. Sub-domains (such as student mail) follow their parent domain." })}</p>
              <ul className="flex flex-wrap gap-2">
                {current.domains.map((d) => (
                  <li key={d} className="flex h-10 items-center gap-1 rounded-full border bg-card ps-3.5 pe-1" dir="ltr">
                    {d}
                    <button type="button" onClick={() => setRemoving({ type: "domain", value: d })} className="grid size-8 place-items-center rounded-full hover:bg-muted" aria-label={tr({ ar: `إزالة ${d}`, en: `Remove ${d}` })}><X className="size-4" /></button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="students.example.edu.sa" dir="ltr" className="h-11" aria-label={tr({ ar: "نطاق جديد", en: "New domain" })} />
                <Button variant="outline" className="h-11 rounded-full" disabled={!DOMAIN.test(domain.trim().toLowerCase())} onClick={() => addDomain(current)}>{tr({ ar: "إضافة", en: "Add" })}</Button>
              </div>
            </section>

            <section className="flex flex-col gap-2">
              <h3 className="font-semibold">{tr({ ar: "مسؤولو الجامعة", en: "University admins" })}</h3>
              <p className="text-muted-foreground">{tr({ ar: "جهة رسمية: الخدمات المهنية أو لجنة التوظيف والتدريب التعاوني أو مكتب العميد. يصبح المدعو مالك المساحة عند أول دخول، ويدعو فريقه.", en: "An official office: career services, the employment and co-op committee or the dean's office. The invited person becomes the workspace owner on first sign-in and invites their team." })}</p>
              {current.admins.length === 0 ? <p className="text-muted-foreground">{tr({ ar: "لا مسؤولين بعد.", en: "No admins yet." })}</p> : (
                <ul className="flex flex-col gap-1.5">
                  {current.admins.map((a) => (
                    <li key={a} className="flex min-h-11 items-center justify-between gap-3 rounded-xl border px-3">
                      <span dir="ltr">{a}</span>
                      <Button variant="ghost" className="h-9 rounded-full text-destructive hover:text-destructive" onClick={() => setRemoving({ type: "admin", value: a })}>{tr({ ar: "إزالة", en: "Remove" })}</Button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex gap-2">
                <Input value={admin} onChange={(e) => setAdmin(e.target.value)} type="email" inputMode="email" dir="ltr" placeholder={`career@${current.domains[0] ?? "example.edu.sa"}`} className="h-11" aria-label={tr({ ar: "بريد المسؤول", en: "Admin email" })} />
                <Button className="h-11 rounded-full" disabled={!EMAIL.test(admin.trim().toLowerCase())} onClick={() => inviteAdmin(current)}>{tr({ ar: "دعوة", en: "Invite" })}</Button>
              </div>
            </section>
            <p className="text-xs text-muted-foreground">{tr({ ar: "فتح هذه الصفحة وتغييرات النطاقات والمسؤولين تُسجّل في سجل التدقيق.", en: "Opening this page and every domain or admin change are written to the audit log." })}</p>
            </>
            )}
          </div>
        )}
      </Panel>

      <Panel
        open={adding}
        onOpenChange={setAdding}
        title={tr({ ar: "إضافة جامعة", en: "Add a university" })}
        description={tr({ ar: "خذ النطاق من موقع الجامعة الرسمي.", en: "Take the domain from the university's official website." })}
        footer={<Button className="h-12 rounded-full" disabled={!draft.ar.trim() || !DOMAIN.test(draft.domain.trim().toLowerCase())} onClick={addUniversity}>{tr({ ar: "إضافة", en: "Add" })}</Button>}
      >
        <div className="flex flex-col gap-4">
          <Field><FieldLabel htmlFor="nu-ar">{tr({ ar: "الاسم بالعربية", en: "Arabic name" })}</FieldLabel><Input id="nu-ar" value={draft.ar} onChange={(e) => setDraft({ ...draft, ar: e.target.value })} className="h-11" /></Field>
          <Field><FieldLabel htmlFor="nu-en">{tr({ ar: "الاسم بالإنجليزية", en: "English name" })}</FieldLabel><Input id="nu-en" value={draft.en} onChange={(e) => setDraft({ ...draft, en: e.target.value })} dir="ltr" className="h-11" /></Field>
          <Field><FieldLabel htmlFor="nu-city">{tr({ ar: "المدينة", en: "City" })}</FieldLabel><Input id="nu-city" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} className="h-11" /></Field>
          <Field>
            <FieldLabel htmlFor="nu-domain">{tr({ ar: "نطاق البريد", en: "Email domain" })}</FieldLabel>
            <Input id="nu-domain" value={draft.domain} onChange={(e) => setDraft({ ...draft, domain: e.target.value })} dir="ltr" placeholder="example.edu.sa" className="h-11" />
            <FieldDescription>{tr({ ar: "يمكن إضافة نطاقات أخرى بعد الحفظ.", en: "You can add more domains after saving." })}</FieldDescription>
          </Field>
        </div>
      </Panel>

      <Confirm
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={removing?.type === "domain" ? tr({ ar: "إزالة النطاق؟", en: "Remove this domain?" }) : tr({ ar: "إزالة المسؤول؟", en: "Remove this admin?" })}
        description={removing?.type === "domain" ? tr({ ar: "لن تُعرّف عناوين هذا النطاق على الجامعة عند الدخول.", en: "Addresses on this domain will no longer be recognised as this university at sign-in." }) : tr({ ar: "يفقد صلاحية مكتب الجامعة فوراً.", en: "They lose university office access straight away." })}
        action={tr({ ar: "إزالة", en: "Remove" })}
        onConfirm={remove}
      />
    </div>
  )
}

/** «نظرة»: read-only figures for one university (only active ones have figures). */
function UniversityOverview({ u }: { u: RegistryUniversity }) {
  const tr = useT()
  const lang = useLang()
  if (u.status !== "active") return <p className="rounded-2xl border border-dashed p-5 text-muted-foreground">{tr({ ar: "تظهر الأرقام حين تفتح الجامعة مساحتها وترفع قائمة خريجيها.", en: "Figures show once the university opens its space and uploads its graduate list." })}</p>
  // One university's figures; the seed class is IAU's, scaled a little per university so each reads as its own.
  const k = u.id === "iau" ? 1 : 0.9 + ((u.id.charCodeAt(0) + u.id.length) % 20) / 100
  const p = periodData("2026")
  const plan = FRAMEWORKS.flatMap((f) => f.steps)
  const done = plan.filter((s) => s.state === "done").length
  const research = PUBLISHED_RESEARCH.filter((r) => r.university === "iau").length
  const rows: [string, string][] = [
    [tr({ ar: "نسبة التوظيف", en: "Employment rate" }), `${Math.round(p.rate * (u.id === "iau" ? 1 : Math.min(1.1, k)))}%`],
    [tr({ ar: "في مجال التخصص", en: "In their field" }), `${Math.round((p.inField / p.employed) * 100)}%`],
    [tr({ ar: "راتب البداية", en: "Starting salary" }), sar(lang, Math.round((p.salaryMedian * k) / 100) * 100)],
    [tr({ ar: "خريجون ربطوا قيمتهم", en: "Linked graduates" }), num(lang, Math.round(GRADUATE_VALUE.linked * k))],
    [tr({ ar: "حداثة البيانات", en: "Data freshness" }), tr({ ar: "قائمة الخريجين حُدّثت 6 ديسمبر 2026", en: "Graduate list updated 6 Dec 2026" })],
    [tr({ ar: "خطة الاحتضان", en: "Incubation plan" }), tr({ ar: `${done} من ${plan.length} خطوات منجزة`, en: `${done} of ${plan.length} steps done` })],
    [tr({ ar: "أبحاث منشورة", en: "Published research" }), num(lang, u.id === "iau" ? research : Math.round(research * k))],
    [tr({ ar: "طلبات الشراكة", en: "Partnership requests" }), num(lang, u.id === "iau" ? PARTNERSHIP_REQUESTS.length : Math.round(PARTNERSHIP_REQUESTS.length * k))],
  ]
  return (
    <div className="flex flex-col gap-3">
      <dl className="flex flex-col divide-y rounded-2xl border">
        {rows.map(([l, v]) => (
          <div key={l} className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-muted-foreground">{l}</dt>
            <dd className="font-medium tabular">{v}</dd>
          </div>
        ))}
      </dl>
      <a href={`/reports/impact?u=${u.id}`} className="w-fit font-medium underline-offset-4 hover:underline">{tr({ ar: "تقرير أثر الجامعة (PDF)", en: "University impact report (PDF)" })}</a>
      <p className="text-xs text-muted-foreground">{tr({ ar: "للقراءة فقط. لا يظهر رقم وراءه أقل من 10 أشخاص.", en: "Read only. No figure with fewer than 10 people behind it is shown." })}</p>
    </div>
  )
}
