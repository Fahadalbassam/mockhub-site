"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { jobById, marketValue, visionMatch, type MvAnswers } from "@/lib/data"
import { WHAT_IF_CERTS } from "@/lib/data/education"
import { matchFor } from "@/components/jobs/job-row"
import { siteFromHost, siteUrl } from "@/lib/sites"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** A light SVG ring out of 100 (no chart library on job pages). */
function Ring({ value }: { value: number }) {
  const r = 42
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 100 100" className="size-28 shrink-0 -rotate-90" aria-hidden>
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--muted)" strokeWidth="9" />
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--foreground)" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />
      <text x="50" y="50" transform="rotate(90 50 50)" textAnchor="middle" dominantBaseline="central" fontSize="24" fontWeight="600" fill="var(--foreground)">{value}</text>
    </svg>
  )
}

/** Readiness for one job, from the one saved market value (never asks the questions again). */
export function readinessFor(jobId: string, a: Partial<MvAnswers>) {
  const job = jobById(jobId)!
  const v = marketValue(a)
  const jobMid = (job.salary[0] + job.salary[1]) / 2
  const fit = Math.max(0, 100 - (Math.abs(jobMid - v.mid) / jobMid) * 160)
  const score = Math.max(35, Math.min(97, Math.round(0.6 * matchFor(job, a.field) + 0.4 * fit)))
  const rank: Txt = score >= 85 ? { ar: "ضمن أفضل 10% من المتقدمين", en: "In the top 10% of applicants" } : score >= 75 ? { ar: "ضمن أفضل 25% من المتقدمين", en: "In the top 25% of applicants" } : { ar: "ضمن أفضل نصف المتقدمين", en: "In the top half of applicants" }
  const raise: Txt[] = []
  if ((a.certs ?? 0) < 2) {
    const cert = job.skills.some((s) => /aws|cloud|azure/i.test(s)) ? WHAT_IF_CERTS[0] : job.skills.some((s) => /kubernetes|docker/i.test(s)) ? WHAT_IF_CERTS[1] : WHAT_IF_CERTS[2]
    raise.push({ ar: `شهادة ${cert.label}`, en: `The ${cert.label} certificate` })
  }
  raise.push({ ar: `أبرز في ملفك: ${job.skills.slice(0, 2).join("، ")}`, en: `Show in your profile: ${job.skills.slice(0, 2).join(", ")}` })
  if (visionMatch(a) < 100) raise.push({ ar: "مشروع تطبيقي في أحد قطاعات رؤية 2030", en: "An applied project in a Vision 2030 sector" })
  if (raise.length < 3) raise.push({ ar: "توصية من مشرف تدريبك أو مديرك السابق", en: "A reference from your training supervisor or last manager" })
  return { score, rank, raise: raise.slice(0, 3) }
}

/** «جاهزيتك لهذه الوظيفة» on /jobs/[id] and /me/jobs/[id]. Signed out: a blurred version and sign-in. */
export function ReadinessPanel({ jobId, className }: { jobId: string; className?: string }) {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const gate = useSignInGate("jobs")
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const answers = (account?.answers?.mv as { answers: Partial<MvAnswers> } | undefined)?.answers
  const person = !account || account.role === "individual" || account.role === "student" || account.role === "faculty"
  if (account === undefined || !person) return null
  const title = tr({ ar: "جاهزيتك لهذه الوظيفة", en: "Your readiness for this job" })
  const valueHref = siteFromHost(typeof location === "undefined" ? "jobs" : location.host) === "jobs" ? "/me/market-value" : siteUrl("jobs", "/me/market-value")

  if (!account) {
    const sample = readinessFor(jobId, { field: "software", degree: "bachelor", years: 3, certs: 1 })
    return (
      <div className={cn("relative overflow-hidden rounded-3xl border bg-card p-5", className)}>
        <div aria-hidden className="pointer-events-none flex select-none flex-col gap-3 blur-[6px]">
          <span className="font-semibold">{title}</span>
          <div className="flex items-center gap-4"><Ring value={sample.score} /><span className="text-sm">{tr(sample.rank)}</span></div>
          <ul className="flex flex-col gap-1.5 text-sm">{sample.raise.map((r, i) => <li key={i}>{tr(r)}</li>)}</ul>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card/40 p-5 text-center">
          <Lock className="size-5" aria-hidden />
          <span className="font-semibold">{tr({ ar: "سجّل الدخول لترى جاهزيتك", en: "Sign in to see your readiness" })}</span>
          <Button className="h-11 rounded-full px-5" onClick={() => gate.require(() => {}, { title: { ar: "سجّل الدخول لترى جاهزيتك", en: "Sign in to see your readiness" } })}>{tr({ ar: "تسجيل الدخول", en: "Sign in" })}</Button>
        </div>
      </div>
    )
  }

  if (!answers)
    return (
      <div className={cn("flex flex-col gap-3 rounded-3xl border bg-card p-5", className)}>
        <span className="font-semibold">{title}</span>
        <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "احسب قيمتك السوقية مرة واحدة، فتظهر جاهزيتك لكل وظيفة وترتيبك بين المتقدمين.", en: "Work out your market value once and your readiness for every job, and your rank among applicants, appear here." })}</p>
        <a href={valueHref} className="flex min-h-11 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">{tr({ ar: "احسب قيمتك السوقية", en: "Work out your market value" })} <Go className="size-4" /></a>
      </div>
    )

  const r = readinessFor(jobId, answers)
  return (
    <section className={cn("flex flex-col gap-4 rounded-3xl border bg-card p-5", className)} aria-label={title}>
      <span className="font-semibold">{title}</span>
      <div className="flex items-center gap-4">
        <Ring value={r.score} />
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">{tr({ ar: "من 100", en: "out of 100" })}</span>
          <span className="font-medium">{tr(r.rank)}</span>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">{tr({ ar: "ما يرفعها", en: "What would raise it" })}</span>
        <ol className="flex flex-col gap-1.5 text-sm text-ink-soft">{r.raise.map((x, i) => <li key={i} className="flex gap-2"><span className="tabular text-muted-foreground">{i + 1}.</span>{tr(x)}</li>)}</ol>
      </div>
      <Link href={valueHref} className="flex min-h-11 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">{tr({ ar: "قيمتك السوقية", en: "Your market value" })} <Go className="size-4" /></Link>
    </section>
  )
}
