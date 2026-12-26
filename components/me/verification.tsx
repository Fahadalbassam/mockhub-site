"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { BadgeCheck, ChevronLeft, ChevronRight, Clock, RotateCcw, ShieldX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { Panel } from "@/components/me/panel"
import { UniversityMark } from "@/components/me/university-mark"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount, type Account } from "@/lib/account"
import { useShared, writeShared } from "@/lib/store"
import { DEPARTMENTS, universityById } from "@/lib/data"
import {
  CREDENTIAL_KINDS, CREDENTIAL_REVIEW_MS, EARLIER_CREDENTIAL,
  type CredentialKind, type CredentialRequest, type CredentialState,
} from "@/lib/data/student"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/*
 * Credential verification, the person's side. Requests are kept in the shared
 * store (`drafts.credentials`) so the university's verification queue can list
 * them. In the prototype the office answers after a short review.
 */

const STATE_LABEL: Record<CredentialState, Txt> = {
  review: { ar: "قيد المراجعة لدى الجامعة", en: "Under review by the university" },
  approved: { ar: "موثقة من الجامعة", en: "Verified by the university" },
  rejected: { ar: "لم توثق", en: "Not verified" },
}

/** The graduation year on the university's records, for the prototype's answer. */
const RECORD_YEAR = 2023

function readAll(drafts: Record<string, unknown>): CredentialRequest[] {
  return Array.isArray(drafts.credentials) ? (drafts.credentials as CredentialRequest[]) : []
}

function decide(r: CredentialRequest): Pick<CredentialRequest, "state" | "reason"> {
  if (r.kind === "degree" && r.year !== RECORD_YEAR) {
    return { state: "rejected", reason: { ar: `سنة التخرج لا تطابق سجلات الجامعة (${RECORD_YEAR}). صحّحها وأرسل الطلب مجدداً.`, en: `The graduation year doesn't match university records (${RECORD_YEAR}). Correct it and send the request again.` } }
  }
  return { state: "approved" }
}

/** The signed-in person's requests, newest first; answers arrive after the review time. */
export function useCredentials(account: Account | null | undefined) {
  const shared = useShared()
  const mine = React.useMemo(() => readAll(shared.drafts).filter((r) => r.email === account?.email).sort((a, b) => b.at - a.at), [shared, account?.email])
  const pending = mine.find((r) => r.state === "review")

  React.useEffect(() => {
    if (!pending) return
    const wait = Math.max(0, pending.at + CREDENTIAL_REVIEW_MS - Date.now())
    const id = window.setTimeout(() => {
      writeShared((s) => ({
        ...s,
        drafts: { ...s.drafts, credentials: readAll(s.drafts).map((r) => (r.id === pending.id && r.state === "review" ? { ...r, ...decide(r), decidedAt: Date.now() } : r)) },
      }))
    }, wait)
    return () => window.clearTimeout(id)
  }, [pending])

  return mine
}

export function isGraduateOrStudent(account: Account | null | undefined) {
  return account?.role === "student" || account?.role === "individual"
}

/** Small summary for the profile and dashboard. */
export function VerificationSummary({ className }: { className?: string }) {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const mine = useCredentials(account)
  if (!account || !isGraduateOrStudent(account)) return null
  const uni = universityById(account.university ?? "iau")
  const latest = mine[0]
  const verified = mine.find((r) => r.state === "approved")
  const Go = lang === "ar" ? ChevronLeft : ChevronRight
  const line = verified
    ? tr({ ar: `${CREDENTIAL_KINDS[verified.kind].label.ar} موثقة. تظهر العلامة في ملفك.`, en: `${CREDENTIAL_KINDS[verified.kind].label.en} verified. The mark shows on your profile.` })
    : latest?.state === "review"
      ? tr({ ar: "طلبك قيد المراجعة لدى الجامعة.", en: "Your request is with the university." })
      : latest?.state === "rejected"
        ? tr({ ar: "لم توثق آخر مرة. صحّح البيانات وأعد الطلب.", en: "Not verified last time. Correct the details and ask again." })
        : tr({ ar: "اطلب من جامعتك توثيق مؤهلك لتراه الشركات موثقاً.", en: "Ask your university to verify your credential so companies see it verified." })
  return (
    <Link href="/me/verification" className={cn("flex items-center gap-3 rounded-3xl border bg-card p-5 transition-colors hover:border-stone", className)}>
      {uni && <UniversityMark uni={uni} className="size-11" />}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2 font-semibold">
          {tr({ ar: "التوثيق الأكاديمي", en: "Credential verification" })}
          {verified && <BadgeCheck className="size-4 text-success" aria-label={tr(STATE_LABEL.approved)} />}
        </span>
        <span className="text-sm text-muted-foreground">{line}</span>
      </span>
      <Go className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  )
}

export function VerificationPage() {
  const tr = useT()
  const account = useAccount()
  const mine = useCredentials(account)
  const [open, setOpen] = React.useState(false)
  const student = account?.role === "student"
  const kinds: CredentialKind[] = student ? ["enrolment", "transcript"] : ["degree", "transcript"]
  const [form, setForm] = React.useState({ kind: kinds[0], degree: "", year: "", share: "companies" as CredentialRequest["share"] })
  if (!account) return null
  if (!isGraduateOrStudent(account)) {
    return <p className="text-muted-foreground">{tr({ ar: "التوثيق الأكاديمي متاح للطلاب والخريجين.", en: "Credential verification is for students and graduates." })}</p>
  }
  const uni = universityById(account.university ?? "iau")
  const pending = mine.find((r) => r.state === "review")
  const latest = mine[0]
  const answers = account.answers as { major?: string; year?: string }

  const start = (from?: CredentialRequest) => {
    setForm({
      kind: from?.kind ?? kinds[0],
      degree: from?.degree ?? (student ? tr(DEPARTMENTS.find((d) => d.id === answers.major)?.name ?? { ar: "", en: "" }) : tr({ ar: "بكالوريوس علوم الحاسب", en: "BSc Computer Science" })),
      year: from ? String(from.kind === "degree" && from.state === "rejected" ? RECORD_YEAR : from.year) : student ? "2026" : "2023",
      share: from?.share ?? "companies",
    })
    setOpen(true)
  }

  const send = () => {
    const r: CredentialRequest = {
      id: `cr${Date.now().toString(36)}`,
      email: account.email,
      name: account.name,
      university: uni?.id ?? "iau",
      kind: form.kind,
      degree: form.degree.trim() || tr(CREDENTIAL_KINDS[form.kind].label),
      year: Number(form.year) || new Date().getFullYear(),
      share: form.share,
      at: Date.now(),
      state: "review",
    }
    writeShared((s) => ({ ...s, drafts: { ...s.drafts, credentials: [r, ...readAll(s.drafts)] } }))
    setOpen(false)
    toast(tr({ ar: `أُرسل طلبك إلى ${uni?.short.ar ?? "جامعتك"}`, en: `Your request was sent to ${uni?.short.en ?? "your university"}` }))
  }

  const icon = (s: CredentialState) => (s === "approved" ? BadgeCheck : s === "rejected" ? ShieldX : Clock)
  const tone = (s: CredentialState) => (s === "approved" ? "success" : s === "rejected" ? "danger" : "outline") as "success" | "danger" | "outline"
  const steps: { id: CredentialState | "sent"; label: Txt }[] = [
    { id: "sent", label: { ar: "أُرسل الطلب", en: "Request sent" } },
    { id: "review", label: { ar: "قيد المراجعة", en: "Under review" } },
    { id: latest?.state === "rejected" ? "rejected" : "approved", label: latest?.state === "rejected" ? { ar: "لم توثق", en: "Not verified" } : { ar: "موثقة", en: "Verified" } },
  ]
  const reached = !latest ? 0 : latest.state === "review" ? 2 : 3

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="flex min-w-0 flex-col gap-8">
        <section className="flex flex-col gap-5 rounded-3xl border bg-card p-5 md:p-6">
          <div className="flex items-center gap-4">
            {uni && <UniversityMark uni={uni} className="size-14 text-base" />}
            <div className="flex min-w-0 flex-col">
              <span className="text-lg font-semibold">{uni ? tr(uni.name) : ""}</span>
              <span className="text-sm text-muted-foreground">{student ? tr({ ar: `طالب${answers.year ? ` · السنة ${answers.year}` : ""}`, en: `Student${answers.year ? ` · Year ${answers.year}` : ""}` }) : tr({ ar: "خريج", en: "Graduate" })}</span>
            </div>
          </div>
          {latest ? (
            <>
              <ol className="grid grid-cols-3 gap-2" aria-label={tr({ ar: "مراحل الطلب", en: "Request stages" })}>
                {steps.map((s, i) => (
                  <li key={s.id} className="flex flex-col gap-2">
                    <span className={cn("h-1.5 rounded-full", i < reached ? (s.id === "rejected" ? "bg-destructive" : "bg-foreground") : "bg-muted")} aria-hidden />
                    <span className={cn("text-sm", i < reached ? "font-medium" : "text-muted-foreground")}>{tr(s.label)}</span>
                  </li>
                ))}
              </ol>
              <div className="flex flex-col gap-2 rounded-2xl bg-muted p-4">
                <span className="flex flex-wrap items-center gap-2 font-medium">
                  {tr(CREDENTIAL_KINDS[latest.kind].label)} · {latest.degree} · <span className="tabular">{latest.year}</span>
                  <StateBadge tone={tone(latest.state)}>{tr(STATE_LABEL[latest.state])}</StateBadge>
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground">
                  {latest.state === "review"
                    ? tr({ ar: "يراجع مكتب القبول والتسجيل بياناتك مع سجلات الجامعة. يصلك الرد في التنبيهات، عادة خلال يومي عمل.", en: "The registrar checks your details against university records. The answer arrives in your notifications, usually within two working days." })
                    : latest.state === "approved"
                      ? tr({ ar: latest.share === "companies" ? "تظهر علامة «موثقة من الجامعة» في ملفك وللشركات التي تقدّمت إليها." : "تظهر علامة «موثقة من الجامعة» في ملفك.", en: latest.share === "companies" ? "A \"verified by the university\" mark shows on your profile and to companies you applied to." : "A \"verified by the university\" mark shows on your profile." })
                      : latest.reason ? tr(latest.reason) : ""}
                </span>
              </div>
            </>
          ) : (
            <p className="leading-relaxed text-ink-soft">{tr({ ar: "حين توثق جامعتك مؤهلك، تراه الشركات موثقاً ولا تحتاج إلى إرسال الأوراق في كل طلب.", en: "Once your university verifies your credential, companies see it as verified and you don't send papers with every application." })}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {!pending && (
              <Button className="h-11 rounded-full px-5" onClick={() => start(latest?.state === "rejected" ? latest : undefined)}>
                {latest?.state === "rejected" ? <><RotateCcw className="size-4" /> {tr({ ar: "صحّح وأعد الطلب", en: "Correct and ask again" })}</> : latest ? tr({ ar: "طلب توثيق آخر", en: "Request another" }) : tr({ ar: "اطلب التوثيق", en: "Request verification" })}
              </Button>
            )}
          </div>
        </section>

        <Section title={tr({ ar: "طلباتك السابقة", en: "Your earlier requests" })}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {mine.slice(latest ? 1 : 0).map((r) => {
              const I = icon(r.state)
              return (
                <li key={r.id} className="flex items-start gap-3 px-5 py-4">
                  <I className={cn("mt-0.5 size-5 shrink-0", r.state === "approved" ? "text-success" : r.state === "rejected" ? "text-destructive" : "text-muted-foreground")} />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-medium">{tr(CREDENTIAL_KINDS[r.kind].label)} · {r.degree} · <span className="tabular">{r.year}</span></span>
                    <span className="text-sm text-muted-foreground">{tr(STATE_LABEL[r.state])}{r.reason ? ` · ${tr(r.reason)}` : ""}</span>
                  </div>
                </li>
              )
            })}
            {!student && (
              <li className="flex items-start gap-3 px-5 py-4">
                <ShieldX className="mt-0.5 size-5 shrink-0 text-destructive" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-medium">{tr(CREDENTIAL_KINDS[EARLIER_CREDENTIAL.kind].label)} · {tr({ ar: EARLIER_CREDENTIAL.degree, en: "BSc Computer Science" })} · <span className="tabular">{EARLIER_CREDENTIAL.year}</span></span>
                  <span className="text-sm text-muted-foreground">{tr(EARLIER_CREDENTIAL.date)} · {EARLIER_CREDENTIAL.reason ? tr(EARLIER_CREDENTIAL.reason) : ""}</span>
                </div>
              </li>
            )}
            {student && mine.length <= 1 && <li className="px-5 py-4 text-sm text-muted-foreground">{tr({ ar: "لا طلبات سابقة.", en: "No earlier requests." })}</li>}
          </ul>
        </Section>
      </div>

      <aside className="flex flex-col gap-3 rounded-3xl border bg-card p-5 lg:sticky lg:top-24 lg:self-start">
        <span className="font-semibold">{tr({ ar: "ما الذي تراه الجامعة", en: "What the university sees" })}</span>
        <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "اسمك وبريدك ونوع الوثيقة والمؤهل والسنة فقط. لا ترى طلباتك للوظائف ولا رسائلك ولا قيمتك السوقية.", en: "Only your name, email, the document type, qualification and year. Never your job applications, messages or market value." })}</p>
      </aside>

      <Panel
        open={open}
        onOpenChange={setOpen}
        title={tr({ ar: "طلب توثيق", en: "Verification request" })}
        description={uni ? tr({ ar: `يصل الطلب إلى ${uni.name.ar}`, en: `The request goes to ${uni.name.en}` }) : undefined}
        footer={<Button className="h-12 rounded-full" disabled={!/^\d{4}$/.test(form.year)} onClick={send}>{tr({ ar: "أرسل الطلب", en: "Send request" })}</Button>}
      >
        <div role="radiogroup" aria-label={tr({ ar: "نوع الوثيقة", en: "Document" })} className="flex flex-col gap-2">
          {kinds.map((k) => (
            <button key={k} type="button" role="radio" aria-checked={form.kind === k} onClick={() => setForm({ ...form, kind: k })} className={cn("flex min-h-14 flex-col items-start justify-center rounded-2xl border px-4 py-2.5 text-start", form.kind === k ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
              <span className="font-medium">{tr(CREDENTIAL_KINDS[k].label)}</span>
              <span className="text-sm text-muted-foreground">{tr(CREDENTIAL_KINDS[k].line)}</span>
            </button>
          ))}
        </div>
        <Field>
          <FieldLabel htmlFor="cr-degree">{student ? tr({ ar: "التخصص", en: "Major" }) : tr({ ar: "المؤهل", en: "Qualification" })}</FieldLabel>
          <Input id="cr-degree" value={form.degree} onChange={(e) => setForm({ ...form, degree: e.target.value })} className="h-11" autoComplete="off" />
        </Field>
        <Field>
          <FieldLabel htmlFor="cr-year">{student ? tr({ ar: "العام الدراسي", en: "Academic year" }) : tr({ ar: "سنة التخرج", en: "Graduation year" })}</FieldLabel>
          <Input id="cr-year" inputMode="numeric" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value.replace(/\D/g, "").slice(0, 4) })} className="h-11 w-32" autoComplete="off" />
          <FieldDescription>{tr({ ar: "كما في سجلات الجامعة.", en: "As on the university's records." })}</FieldDescription>
        </Field>
        <div role="radiogroup" aria-label={tr({ ar: "من يرى العلامة", en: "Who sees the mark" })} className="grid grid-cols-2 gap-2">
          {([
            { id: "companies", label: { ar: "ملفي والشركات", en: "My profile and companies" } },
            { id: "profile", label: { ar: "ملفي فقط", en: "My profile only" } },
          ] as const).map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={form.share === o.id} onClick={() => setForm({ ...form, share: o.id })} className={cn("min-h-12 rounded-xl border px-3 text-sm", form.share === o.id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
              {tr(o.label)}
            </button>
          ))}
        </div>
      </Panel>
    </div>
  )
}
