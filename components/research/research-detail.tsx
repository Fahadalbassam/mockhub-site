"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, BadgeCheck, Check, CheckCircle2, Eye, EyeOff, Handshake, MessageCircleQuestion, Share2, Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SelectField } from "@/components/ui/select-field"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Spinner } from "@/components/ui/spinner"
import { StateBadge } from "@/components/portal/state-badge"
import { UserAvatar } from "@/components/shell/user-avatar"
import { SetCrumb } from "@/components/shell/crumbs"
import { NotFoundView } from "@/components/not-found-view"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { usePartnerRequests } from "@/components/incubator/partner-requests"
import { useLang, useT } from "@/components/providers/lang"
import { useIsMobile } from "@/hooks/use-mobile"
import { useAccount } from "@/lib/account"
import { universityById } from "@/lib/data"
import { APPROVAL_LINE, REQUEST_KINDS, RESEARCH_SECTIONS, RESEARCH_TYPES, type ResearchDetail } from "@/lib/data/education"
import { track } from "@/lib/track"
import { num, sar, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { publishResearch, sendPartnershipRequest, usePartnershipRequests, useResearch, type RequestKind, type RequestRow, type RequestState } from "./research-data"
import { setThesisState } from "@/components/university/campus-store"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REQ_STATE: Record<RequestState, { label: Txt; tone: "outline" | "sand" | "success" | "danger" }> = {
  sent: { label: { ar: "جديد", en: "New" }, tone: "outline" },
  review: { label: { ar: "قيد الدراسة", en: "Under review" }, tone: "sand" },
  accepted: { label: { ar: "مقبول · اجتماع محجوز", en: "Accepted · meeting booked" }, tone: "success" },
  declined: { label: { ar: "معتذر عنه", en: "Declined" }, tone: "danger" },
}

/** TRL as a step bar out of 9. */
function TrlBar({ trl, line }: { trl: number; line: Txt }) {
  const tr = useT()
  return (
    <div className="flex flex-col gap-2">
      <span className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <span className="font-medium">{tr({ ar: "جاهزية التقنية", en: "Technology readiness" })}</span>
        <span className="tabular">{tr({ ar: `TRL ${trl} من 9`, en: `TRL ${trl} of 9` })}</span>
        <span className="text-muted-foreground">· {tr(line)}</span>
      </span>
      <div className="grid grid-cols-9 gap-1" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => <span key={i} className={cn("h-2 rounded-full", i < trl ? "bg-foreground" : "bg-muted")} />)}
      </div>
    </div>
  )
}

/* ---------- The request form («طلب شراكة استراتيجية للأطروحة») ---------- */

type FormState = { org: string; contact: string; email: string; budget: string; details: string }

function RequestSheet({ r, open, onOpenChange, kind, setKind }: { r: ResearchDetail; open: boolean; onOpenChange: (o: boolean) => void; kind: RequestKind; setKind: (k: RequestKind) => void }) {
  const tr = useT()
  const lang = useLang()
  const mobile = useIsMobile()
  const account = useAccount()
  const gate = useSignInGate("incubator")
  const { add } = usePartnerRequests()
  const [f, setF] = React.useState<FormState>({ org: "", contact: "", email: "", budget: "", details: "" })
  const [tried, setTried] = React.useState(false)
  const uni = universityById(r.university)
  // A signed-in company or investor gets the fields filled in.
  React.useEffect(() => {
    if (!open || !account || (account.role !== "company" && account.role !== "investor")) return
    setF((x) => ({ ...x, org: x.org || account.workspace?.name || "", contact: x.contact || account.name, email: x.email || account.email }))
  }, [open, account])
  const ok = f.org.trim().length > 1 && f.contact.trim().length > 1 && EMAIL.test(f.email.trim())
  const send = () => {
    setTried(true)
    if (!ok) return
    gate.require(
      (a) => {
        const kindLabel = REQUEST_KINDS.find((k) => k.id === kind)!.label
        const record = sendPartnershipRequest({ research: r.id, title: r.title, university: r.university, kind, org: f.org.trim(), contact: f.contact.trim(), email: f.email.trim().toLowerCase(), budget: Number(f.budget.replace(/\D/g, "")) || undefined, details: f.details.trim().slice(0, 1200) || undefined })
        if (a) add({ about: r.title, to: uni?.name ?? { ar: "الجامعة", en: "The university" }, kind: kindLabel, message: f.details.trim() || undefined, record })
        track("incubator_application", { kind: `research_${kind}`, research: r.id })
        onOpenChange(false)
        setTried(false)
        setF({ org: "", contact: "", email: "", budget: "", details: "" })
        toast(tr({ ar: "أُرسل طلب التعاون الرسمي إلى الجامعة", en: "Your official cooperation request was sent to the university" }), { description: tr({ ar: "تابعه في «طلباتي».", en: "Follow it under \"My requests\"." }) })
      },
      { title: { ar: "سجّل الدخول لإرسال الطلب", en: "Sign in to send the request" }, line: { ar: "حساب منشأة بالبريد المهني نفسه، حتى تعرف الجامعة من يطلب. يبقى ما كتبته كما هو.", en: "A company account with the same work email, so the university knows who is asking. What you typed stays as it is." }, email: f.email.trim(), role: "company" },
    )
  }

  const body = (
    <div className="flex flex-col gap-4 px-4">
      <div className="flex flex-col gap-1 rounded-2xl bg-muted p-4 text-sm">
        <span className="text-muted-foreground">{tr({ ar: "الأطروحة", en: "Thesis" })}</span>
        <span className="font-medium leading-snug">{tr(r.title)}</span>
        <span className="text-muted-foreground">{tr(r.researcher)}{uni ? ` · ${tr(uni.name)}` : ""}</span>
      </div>
      <div role="radiogroup" aria-label={tr({ ar: "نوع الطلب", en: "Request type" })} className="grid grid-cols-4 gap-1.5">
        {REQUEST_KINDS.map((k) => (
          <button key={k.id} type="button" role="radio" aria-checked={kind === k.id} onClick={() => setKind(k.id)} className={cn("min-h-11 rounded-xl border px-2 text-sm", kind === k.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tr(k.label)}</button>
        ))}
      </div>
      <Field data-invalid={tried && f.org.trim().length < 2}>
        <FieldLabel htmlFor="rq-org">{tr({ ar: "الشركة أو الجهة الاستثمارية *", en: "Company or investing organisation *" })}</FieldLabel>
        <Input id="rq-org" value={f.org} onChange={(e) => setF({ ...f, org: e.target.value })} autoComplete="organization" className="h-11" placeholder={tr({ ar: "مثال: شركة نخيل للتقنية الزراعية", en: "For example: Nakheel AgTech" })} />
      </Field>
      <Field data-invalid={tried && f.contact.trim().length < 2}>
        <FieldLabel htmlFor="rq-contact">{tr({ ar: "اسم المسؤول *", en: "Contact person *" })}</FieldLabel>
        <Input id="rq-contact" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} autoComplete="name" className="h-11" />
      </Field>
      <Field data-invalid={tried && !EMAIL.test(f.email.trim())}>
        <FieldLabel htmlFor="rq-email">{tr({ ar: "البريد المهني *", en: "Work email *" })}</FieldLabel>
        <Input id="rq-email" type="email" dir="ltr" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="ventures@company.example.com" className="h-11 rtl:text-right" />
        {tried && !EMAIL.test(f.email.trim()) && <FieldError>{tr({ ar: "اكتب بريداً مهنياً صحيحاً", en: "Enter a valid work email" })}</FieldError>}
      </Field>
      <Field>
        <FieldLabel htmlFor="rq-budget">{tr({ ar: "الميزانية أو الاستثمار المقترح (ر.س)", en: "Proposed budget or investment (SAR)" })}</FieldLabel>
        <Input id="rq-budget" inputMode="numeric" dir="ltr" value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value.replace(/[^\d,]/g, "") })} placeholder="300,000" className="h-11 rtl:text-right" />
      </Field>
      <Field>
        <FieldLabel htmlFor="rq-details">{tr({ ar: "تفاصيل ومقترح التعاون", en: "Collaboration details and proposal" })}</FieldLabel>
        <Textarea id="rq-details" rows={4} value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} placeholder={tr({ ar: "وضّح نطاق الشراكة أو متطلبات الترخيص…", en: "Describe the scope of the partnership or the licensing terms…" })} />
      </Field>
      {!account && <p className="text-xs leading-relaxed text-muted-foreground">{tr({ ar: "عند الإرسال تسجّل الدخول أو تنشئ حساب منشأة بالبريد المهني، ثم يُرسل الطلب دون أن يضيع شيء.", en: "When you send, you sign in or create a company account with the work email, then the request goes out with nothing lost." })}</p>}
    </div>
  )
  const title = tr({ ar: "طلب شراكة استراتيجية للأطروحة", en: "Strategic partnership request for the thesis" })
  const desc = tr({ ar: "يصل طلبك إلى مكتب الجامعة صاحبة البحث، ويظهر في «طلباتي».", en: "Your request reaches the office of the university that owns the research, and shows under \"My requests\"." })
  const footer = (
    <>
      <Button className="h-12 rounded-full" onClick={send}><Check className="size-4" /> {tr({ ar: "إرسال طلب التعاون الرسمي", en: "Send the official cooperation request" })}</Button>
      <Button variant="ghost" className="h-11 rounded-full" onClick={() => onOpenChange(false)}>{tr({ ar: "إلغاء", en: "Cancel" })}</Button>
    </>
  )
  return mobile ? (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[94dvh] pb-safe">
        <DrawerHeader><DrawerTitle>{title}</DrawerTitle><DrawerDescription>{desc}</DrawerDescription></DrawerHeader>
        <div className="overflow-y-auto overscroll-contain pb-2">{body}</div>
        <DrawerFooter>{footer}</DrawerFooter>
      </DrawerContent>
    </Drawer>
  ) : (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={lang === "ar" ? "left" : "right"} className="w-full overflow-y-auto overscroll-contain sm:max-w-lg">
        <SheetHeader><SheetTitle>{title}</SheetTitle><SheetDescription>{desc}</SheetDescription></SheetHeader>
        {body}
        <SheetFooter className="pb-safe">{footer}</SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

/* ---------- Requests on this research (university portal) ---------- */

export function RequestList({ rows, onAnswer, empty }: { rows: RequestRow[]; onAnswer: (r: RequestRow, s: RequestState) => void; empty?: Txt }) {
  const tr = useT()
  const lang = useLang()
  if (!rows.length) return empty ? <p className="rounded-3xl border border-dashed p-5 text-sm text-muted-foreground">{tr(empty)}</p> : null
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li key={r.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="flex flex-wrap items-center gap-2 font-semibold">{r.org} · {tr(REQUEST_KINDS.find((k) => k.id === r.kind)!.label)} <StateBadge tone={REQ_STATE[r.state].tone}>{tr(REQ_STATE[r.state].label)}</StateBadge></span>
            <span className="text-sm text-muted-foreground">{tr(r.title)}{r.budget ? ` · ${sar(lang, r.budget)}` : ""}</span>
            {(r.contact || r.email) && <span className="text-sm text-muted-foreground" dir="auto">{[r.contact, r.email].filter(Boolean).join(" · ")}</span>}
            {r.details && <span className="text-sm">{r.details}</span>}
          </div>
          {(r.state === "sent" || r.state === "review") && (
            <div className="flex flex-wrap gap-2">
              <Button className="h-10 rounded-full px-4" onClick={() => { onAnswer(r, "accepted"); toast(tr({ ar: "قُبل الطلب، وأُرسلت دعوة اجتماع إلى الجهة", en: "Accepted; a meeting invitation was sent" })) }}>{tr({ ar: "قبول وحجز اجتماع", en: "Accept and book a meeting" })}</Button>
              {r.state === "sent" && <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => { onAnswer(r, "review"); toast(tr({ ar: "أُبلغت الجهة أن طلبها قيد الدراسة", en: "The organisation was told it's under review" })) }}>{tr({ ar: "قيد الدراسة", en: "Under review" })}</Button>}
              <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => { onAnswer(r, "declined"); toast(tr({ ar: "أُبلغت الجهة بالاعتذار", en: "The organisation was told" })) }}>{tr({ ar: "اعتذار", en: "Decline" })}</Button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

/* ---------- The page ---------- */

export function ResearchDetailView({ id, where }: { id: string; where: "portal" | "incubator" }) {
  const tr = useT()
  const lang = useLang()
  const { item: r, record, thesis, ready } = useResearch(id)
  const [section, setSection] = React.useState("overview")
  const [kind, setKind] = React.useState<RequestKind>("partnership")
  const [open, setOpen] = React.useState(false)
  const { rows, answer } = usePartnershipRequests(r?.university)
  const mine = rows.filter((x) => x.research === id)

  if (!r) return ready ? <NotFoundView lang={lang} /> : <div className="flex justify-center py-24"><Spinner /></div>

  const published = record ? record.published : thesis ? thesis.state === "approved" : r.approved
  if (where === "incubator" && !published && ready) return <NotFoundView lang={lang} />
  const uni = universityById(r.university)
  const request = (k: RequestKind) => { setKind(k); setOpen(true) }
  const sectionText = r.sections[section]
  const Back = lang === "ar" ? ArrowRight : ArrowLeft

  const criteria: { ok: boolean; label: Txt }[] = [
    { ok: r.trl >= 6, label: { ar: `جاهزية تقنية TRL ${r.trl}`, en: `Technology readiness TRL ${r.trl}` } },
    { ok: !!r.patent, label: r.patent ? { ar: `براءة اختراع مسجلة ${r.patent}`, en: `Registered patent ${r.patent}` } : { ar: "براءة اختراع: لا يوجد بعد", en: "Patent: none yet" } },
    { ok: r.fitsNeed, label: { ar: "متوافق مع الاحتياج الفعلي ورؤية 2030", en: "Fits actual need and Vision 2030" } },
    { ok: !!r.supervisor.ar, label: r.supervisor.ar ? { ar: `مشرف أكاديمي: ${r.supervisor.ar}`, en: `Academic supervisor: ${r.supervisor.en}` } : { ar: "مشرف أكاديمي: يُحدد", en: "Academic supervisor: to be set" } },
  ]

  return (
    <div className={cn("flex flex-col gap-8", where === "incubator" && "pb-24 lg:pb-0")}>
      {where === "portal" && <SetCrumb title={r.title} />}
      {where === "incubator" && (
        <Link href="/research" className="-mb-4 flex min-h-11 w-fit items-center gap-1.5 text-muted-foreground hover:text-foreground">
          <Back className="size-4" />{tr({ ar: "الأبحاث", en: "Research" })}
        </Link>
      )}
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <StateBadge tone="outline">{tr(RESEARCH_TYPES[r.type])}</StateBadge>
          <StateBadge tone="neutral">TRL {r.trl}</StateBadge>
          {r.approved && <StateBadge tone="success"><BadgeCheck className="size-3.5" /> {tr({ ar: "معتمد رسمياً", en: "Officially approved" })}</StateBadge>}
          {r.patent && <StateBadge tone="sand">{tr({ ar: "براءة اختراع مسجلة", en: "Registered patent" })}</StateBadge>}
        </div>
        <h1 className="max-w-4xl text-2xl font-semibold leading-snug md:text-[2rem]">{tr(r.title)}</h1>
        {r.approved && <p className="text-sm text-muted-foreground">{tr(APPROVAL_LINE)}</p>}
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-8">
          <div className="flex items-center gap-3">
            <UserAvatar name={tr(r.researcher)} className="size-11" />
            <span className="flex flex-col"><span className="font-medium">{tr(r.researcher)}</span>{r.researcherUnit.ar && <span className="text-sm text-muted-foreground">{tr(r.researcherUnit)}</span>}</span>
          </div>
          {r.supervisor.ar && (
            <span className="flex flex-col"><span className="text-sm text-muted-foreground">{tr({ ar: "المشرف الأكاديمي", en: "Academic supervisor" })}</span><span className="font-medium">{tr(r.supervisor)}</span>{r.supervisorUnit.ar && <span className="text-xs text-muted-foreground">{tr(r.supervisorUnit)}</span>}</span>
          )}
          {uni && <span className="flex flex-col"><span className="text-sm text-muted-foreground">{tr({ ar: "الجامعة", en: "University" })}</span><span className="font-medium">{tr(uni.name)}</span></span>}
        </div>
        <TrlBar trl={r.trl} line={r.trlLine} />
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_21rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <section className="flex flex-col gap-3 rounded-3xl border bg-card p-5 md:p-6">
            <h2 className="text-lg font-semibold">{tr({ ar: "الملخص التنفيذي والتجاري", en: "Executive and commercial summary" })}</h2>
            <p className="leading-relaxed text-ink-soft">{tr(r.summary)}</p>
            {r.tags.length > 0 && <ul className="flex flex-wrap gap-1.5" dir="ltr">{r.tags.map((t) => <li key={t} className="rounded-full bg-muted px-2.5 py-1 text-xs">{t}</li>)}</ul>}
            <dl className="grid grid-cols-3 gap-3 border-t pt-4">
              {[{ icon: Eye, v: r.views, l: { ar: "مشاهدة", en: "views" } }, { icon: MessageCircleQuestion, v: r.enquiries, l: { ar: "استفساراً", en: "enquiries" } }, { icon: Handshake, v: r.offers + mine.filter((m) => !m.seeded).length, l: { ar: "عروض شراكة", en: "partnership offers" } }].map((s) => (
                <div key={s.l.en} className="flex flex-col gap-0.5">
                  <dd className="flex items-center gap-1.5 text-xl font-semibold tabular"><s.icon className="size-4 text-muted-foreground" aria-hidden />{num(lang, s.v)}</dd>
                  <dt className="text-xs text-muted-foreground">{tr(s.l)}</dt>
                </div>
              ))}
            </dl>
          </section>

          <section className="flex flex-col gap-4">
            <div className="hidden md:block">
              <Tabs value={section} onValueChange={(v) => setSection(String(v))}>
                <TabsList className="w-full justify-start scroll-strip">
                  {RESEARCH_SECTIONS.map((s) => <TabsTrigger key={s.id} value={s.id}>{tr(s.label)}</TabsTrigger>)}
                </TabsList>
              </Tabs>
            </div>
            <div className="md:hidden">
              <SelectField value={section} onValueChange={setSection} aria-label={tr({ ar: "قسم من البحث", en: "Section of the research" })} options={RESEARCH_SECTIONS.map((s, i) => ({ value: s.id, label: `${i + 1}. ${tr(s.label)}` }))} />
            </div>
            <article className="flex flex-col gap-2 rounded-3xl border bg-card p-5 md:p-6" aria-live="polite">
              <h3 className="font-semibold">{RESEARCH_SECTIONS.findIndex((s) => s.id === section) + 1}. {tr(RESEARCH_SECTIONS.find((s) => s.id === section)!.label)}</h3>
              <p className="leading-relaxed text-ink-soft">{sectionText ? tr(sectionText) : tr({ ar: "لم يُضف الباحث هذا القسم بعد.", en: "The researcher hasn't added this section yet." })}</p>
            </article>
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          {where === "incubator" && (
            <section className="hidden flex-col gap-3 rounded-3xl border bg-card p-5 lg:flex">
              <h2 className="font-semibold">{tr({ ar: "عروض وطلبات الشركات والمستثمرين", en: "Offers and requests from companies and investors" })}</h2>
              <div className="grid grid-cols-2 gap-2">
                {REQUEST_KINDS.map((k, i) => <Button key={k.id} variant={i === 0 ? "default" : "outline"} className="h-11 rounded-full" onClick={() => request(k.id)}>{tr(k.button)}</Button>)}
              </div>
            </section>
          )}
          <section className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
            <h2 className="font-semibold">{tr({ ar: "معايير الاختيار", en: "Selection criteria" })}</h2>
            <ul className="flex flex-col gap-2.5">
              {criteria.map((c) => (
                <li key={c.label.en} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className={cn("mt-0.5 size-4 shrink-0", c.ok ? "text-success" : "text-muted-foreground")} aria-hidden />
                  <span className={c.ok ? undefined : "text-muted-foreground"}>{tr(c.label)}</span>
                </li>
              ))}
            </ul>
          </section>
          {where === "portal" && <OfficeActions id={id} published={published} days={r.publishedDays} thesis={thesis} />}
        </aside>
      </div>

      {where === "portal" && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{tr({ ar: "طلبات الشراكة على هذا البحث", en: "Partnership requests on this research" })}</h2>
          <RequestList rows={mine} onAnswer={answer} empty={{ ar: "لا طلبات على هذا البحث بعد. تصل هنا طلبات الشراكة والرعاية والترخيص والتجربة من موقع الحاضنة.", en: "No requests on this research yet. Partnership, sponsorship, licensing and trial requests from the incubator site arrive here." }} />
        </section>
      )}

      {where === "incubator" && (
        <>
          {/* Phones: one button above the bottom nav; the sheet holds the four kinds of request. */}
          <div className="fixed inset-x-0 bottom-[var(--bottom-nav-h,calc(4rem+env(safe-area-inset-bottom)))] z-30 border-t bg-background px-4 py-3 lg:hidden">
            <Button className="h-12 w-full rounded-full" onClick={() => setOpen(true)} aria-haspopup="dialog">
              <Handshake className="size-4" /> {tr({ ar: "قدّم طلباً رسمياً", en: "Make a formal request" })}
            </Button>
          </div>
          <RequestSheet r={r} open={open} onOpenChange={setOpen} kind={kind} setKind={setKind} />
        </>
      )}
    </div>
  )
}

/** «إجراء الجامعة»: approve or send back a submission; share or take down a published one. */
function OfficeActions({ id, published, days, thesis }: { id: string; published: boolean; days: number; thesis?: ReturnType<typeof useResearch>["thesis"] }) {
  const tr = useT()
  const lang = useLang()
  const state = thesis?.state
  return (
    <section className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
      <h2 className="font-semibold">{tr({ ar: "إجراء الجامعة", en: "University action" })}</h2>
      {state === "review" ? (
        <>
          <p className="text-sm text-muted-foreground">{tr({ ar: "أرسله عضو هيئة التدريس للمراجعة. لا يُنشر قبل اعتمادك.", en: "Sent for review by faculty. Nothing goes live until you approve it." })}</p>
          <Button className="h-11 rounded-full" onClick={() => { setThesisState(id, "approved"); if (thesis) void publishResearch({ ...thesis, state: "approved" }, true); toast(tr({ ar: "اعتُمد البحث ونُشر على حاضنة موك هب", en: "Approved and published on the MockHub incubator" })) }}><Check className="size-4" /> {tr({ ar: "اعتماد ونشر", en: "Approve and publish" })}</Button>
          <Button variant="outline" className="h-11 rounded-full" onClick={() => { setThesisState(id, "rejected", tr({ ar: "أضف نتائج التجربة الميدانية.", en: "Add the field trial results." })); toast(tr({ ar: "أُعيد إلى الباحث مع ملاحظة", en: "Sent back to the researcher with a note" })) }}><Undo2 className="size-4" /> {tr({ ar: "إعادة مع ملاحظة", en: "Send back with a note" })}</Button>
        </>
      ) : published ? (
        <>
          <p className="text-sm text-muted-foreground">{days > 0 ? tr({ ar: `منشور على حاضنة موك هب منذ ${num(lang, days)} يوماً.`, en: `Published on the MockHub incubator ${days} days ago.` }) : tr({ ar: "منشور على حاضنة موك هب.", en: "Published on the MockHub incubator." })}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="h-11 rounded-full px-4" onClick={async () => { await navigator.clipboard?.writeText(`${location.protocol}//incubator.${location.host.replace(/^jobs\./, "")}/research/${id}`).catch(() => {}); toast(tr({ ar: "نُسخ رابط البحث على الحاضنة", en: "Incubator link copied" })) }}><Share2 className="size-4" /> {tr({ ar: "مشاركة", en: "Share" })}</Button>
            <Button variant="ghost" className="h-11 rounded-full px-4" onClick={() => { if (thesis) setThesisState(id, "closed"); void publishResearch(thesis ?? { id, title: { ar: "", en: "" }, type: { ar: "", en: "" }, state: "closed" }, false, "office"); toast(tr({ ar: "أُوقف النشر على الحاضنة", en: "Taken down from the incubator" })) }}><EyeOff className="size-4" /> {tr({ ar: "إيقاف النشر", en: "Unpublish" })}</Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{tr({ ar: "غير منشور على الحاضنة.", en: "Not published on the incubator." })}</p>
          {thesis && (state === "closed" || state === "approved") && <Button className="h-11 rounded-full" onClick={() => { setThesisState(id, "approved"); void publishResearch({ ...thesis, state: "approved" }, true); toast(tr({ ar: "نُشر البحث على حاضنة موك هب", en: "Published on the MockHub incubator" })) }}>{tr({ ar: "نشر على الحاضنة", en: "Publish on the incubator" })}</Button>}
        </>
      )}
    </section>
  )
}
