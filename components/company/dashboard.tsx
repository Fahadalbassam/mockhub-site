"use client"

import { HomeTabs } from "@/components/feed/home-tabs"
import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Stat, StatGrid } from "@/components/portal/stat"
import { Section } from "@/components/page-header"
import { WelcomeChecklist } from "@/components/portal/welcome-checklist"
import { WorkspaceStatus } from "@/components/portal/workspace-status"
import { StateBadge } from "@/components/portal/state-badge"
import { UserAvatar } from "@/components/shell/user-avatar"
import { CandidateSheet, type BoardCard } from "@/components/company/candidate-sheet"
import { BarsChart } from "@/components/charts/lazy"
import { usePhone } from "@/lib/use-phone"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { useShared } from "@/lib/store"
import { BOARD_STAGES, CANDIDATES, CITIES, COMPANY_JOBS, DEMANDED_SKILLS, jobById, MARKET_SOURCE, personById, ROLE_SALARIES, type BoardStage } from "@/lib/data"
import { num, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const PIPE: BoardStage[] = ["new", "review", "shortlisted", "interview", "hired"]

/** When the one booked interview happens (the same slot the candidate sees in her messages). */
const INTERVIEW_SLOT: Record<string, Txt> = {
  c1: { ar: "الثلاثاء 9 ديسمبر · 11:00 صباحاً · مرئية", en: "Tue 9 Dec · 11:00 · video" },
}

type Card = BoardCard & { days: number }

/** Seed candidates plus everyone who applied to Namaa through MockHub Jobs in this browser. */
function useCards(): Card[] {
  const shared = useShared()
  const fromPlatform: Card[] = shared.applications
    .filter((a) => jobById(a.job)?.company === "namaa")
    .map((a) => ({ id: a.id, name: { ar: a.name, en: a.name }, headline: { ar: "تقدّم عبر وظائف موك هب", en: "Applied through MockHub Jobs" }, job: a.job, stage: "new", match: 80, days: 0 }))
  const seeded: Card[] = CANDIDATES.map((c) => {
    const p = personById(c.person)
    return { id: c.id, person: c.person, name: p.name, headline: p.headline, job: c.job, stage: c.stage, match: c.match, source: c.source, campaign: c.campaign, days: c.days }
  })
  return [...fromPlatform, ...seeded]
}

function ago(lang: string, days: number) {
  if (days === 0) return lang === "ar" ? "اليوم" : "Today"
  if (days === 1) return lang === "ar" ? "أمس" : "Yesterday"
  if (days === 2) return lang === "ar" ? "قبل يومين" : "2 days ago"
  return lang === "ar" ? `قبل ${days} أيام` : `${days} days ago`
}

/**
 * The recruiter's home. In the first five seconds: how the pipeline stands, who needs a
 * decision now, and which job is struggling. Figures and the market chart come after.
 */
export function CompanyDashboard() {
  const phone = usePhone()
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const Chevron = lang === "ar" ? ChevronLeft : ChevronRight
  const base = useCards()
  const [moves, setMoves] = React.useState<Record<string, BoardStage>>({})
  const [open, setOpen] = React.useState<Card | null>(null)
  const cards = base.map((c) => ({ ...c, stage: moves[c.id] ?? c.stage }))
  const move = (id: string, to: BoardStage) => setMoves((m) => ({ ...m, [id]: to }))

  const count = (s: BoardStage) => cards.filter((c) => c.stage === s).length
  const company = account?.workspace?.name || tr({ ar: "نماء الرقمية", en: "Namaa Digital" })

  const interviews = cards.filter((c) => c.stage === "interview")
  const toScreen = cards.filter((c) => c.stage === "new").sort((a, b) => a.days - b.days || b.match - a.match)
  const toInvite = cards.filter((c) => c.stage === "shortlisted").sort((a, b) => b.match - a.match)
  const waiting = cards.filter((c) => c.stage === "review" && c.days >= 3).sort((a, b) => b.days - a.days)
  const decisions = interviews.length + toScreen.length + toInvite.length + waiting.length

  const groups: { key: string; title: Txt; hint: Txt; list: Card[]; action: Txt; detail: (c: Card) => string }[] = [
    {
      key: "interview",
      title: { ar: "مقابلات اليوم", en: "Interviews today" },
      hint: { ar: "راجع الملف قبل الموعد", en: "Read the profile before the call" },
      list: interviews,
      action: { ar: "التحضير", en: "Prepare" },
      detail: (c) => tr(INTERVIEW_SLOT[c.id] ?? { ar: "يُحدد الموعد مع المرشح", en: "Time being agreed with the candidate" }),
    },
    {
      key: "new",
      title: { ar: "متقدمون جدد للفرز", en: "New applicants to screen" },
      hint: { ar: "من يُرد عليه خلال يومين يقبل العرض أكثر", en: "People who hear back within two days accept more offers" },
      list: toScreen,
      action: { ar: "فرز", en: "Screen" },
      detail: (c) => `${ago(lang, c.days)} · ${lang === "ar" ? `تطابق ${num(lang, c.match)}%` : `${c.match}% match`}`,
    },
    {
      key: "shortlisted",
      title: { ar: "في القائمة المختصرة بلا موعد", en: "Shortlisted, no interview yet" },
      hint: { ar: "أرسل دعوة بثلاثة مواعيد مقترحة", en: "Send an invitation with three suggested times" },
      list: toInvite,
      action: { ar: "جدولة", en: "Schedule" },
      detail: (c) => (lang === "ar" ? `تطابق ${num(lang, c.match)}%` : `${c.match}% match`) + (c.source ? ` · ${tr(c.source)}` : ""),
    },
    {
      key: "review",
      title: { ar: "قيد المراجعة منذ أيام", en: "Under review for days" },
      hint: { ar: "قرار واضح أفضل للمتقدم من الانتظار", en: "A clear answer is kinder than a long wait" },
      list: waiting,
      action: { ar: "قرار", en: "Decide" },
      detail: (c) => ago(lang, c.days),
    },
  ]

  const jobs = COMPANY_JOBS.filter((j) => j.status === "active" || j.status === "review")
  const jobLine = (id: string) => {
    const mine = cards.filter((c) => c.job === id)
    return {
      waiting: mine.filter((c) => c.stage === "new" || c.stage === "review").length,
      ahead: mine.filter((c) => c.stage === "shortlisted" || c.stage === "interview" || c.stage === "hired").length,
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <WorkspaceStatus />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold md:text-[1.75rem]">{company}</h1>
          <p className="text-muted-foreground">
            {decisions === 0
              ? tr({ ar: "لا شيء ينتظر قرارك الآن.", en: "Nothing is waiting for your decision right now." })
              : lang === "ar"
                ? `${num(lang, decisions)} ${decisions <= 10 ? "متقدمين ينتظرون" : "متقدماً ينتظرون"} قرارك هذا الأسبوع.`
                : `${decisions} applicants are waiting for your decision this week.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button render={<Link href="/company/applicants" />} variant="outline" className="h-11 rounded-full px-5">{tr({ ar: "لوحة المتقدمين", en: "Applicants board" })}</Button>
          <Button render={<Link href="/company/jobs/new" />} className="h-11 rounded-full px-5"><Plus className="size-4" /> {tr({ ar: "نشر وظيفة", en: "Post a job" })}</Button>
        </div>
      </div>
      <HomeTabs base="/company" className="-mt-2" />

      {/* The pipeline leads: one row, stage to stage */}
      <section aria-label={tr({ ar: "مسار التوظيف", en: "Hiring pipeline" })} className="overflow-hidden rounded-3xl border bg-card">
        <ol className="grid grid-cols-5">
          {PIPE.map((s) => {
            const n = count(s)
            return (
              <li key={s} className="min-w-0 border-s first:border-s-0">
                <Link
                  href={`/company/applicants?stage=${s}`}
                  className="group flex h-full flex-col gap-1.5 px-2 py-3.5 transition-colors hover:bg-muted/70 focus-visible:bg-muted/70 focus-visible:outline-none md:px-5 md:py-5"
                >
                  <span className="flex min-h-[2lh] items-start gap-1.5 text-[0.6875rem] leading-tight text-muted-foreground md:min-h-0 md:text-sm">
                    <span className="line-clamp-2 md:truncate">{tr(BOARD_STAGES[s])}</span>
                  </span>
                  <span className="text-xl font-semibold leading-none tabular sm:text-2xl md:text-[2rem]">{num(lang, n)}</span>
                  <span className="hidden truncate text-xs text-muted-foreground md:block">
                    {s === "new" && tr({ ar: "بانتظار الفرز", en: "Waiting to be screened" })}
                    {s === "review" && tr({ ar: "يقرأ الفريق ملفاتهم", en: "The team is reading" })}
                    {s === "shortlisted" && tr({ ar: "جاهزون لدعوة", en: "Ready for an invite" })}
                    {s === "interview" && tr({ ar: "مقابلة محددة", en: "Interview booked" })}
                    {s === "hired" && tr({ ar: "هذا الشهر", en: "This month" })}
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        {/* Needs your action */}
        <Section title={tr({ ar: "ينتظر قرارك", en: "Needs your action" })}>
          <div className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {groups.filter((g) => g.list.length > 0).map((g) => {
              const shown = g.list.slice(0, 3)
              const more = g.list.length - shown.length
              return (
                <div key={g.key} className="flex flex-col">
                  <div className="flex items-baseline justify-between gap-3 px-5 pb-1 pt-4">
                    <h3 className="flex items-baseline gap-2 font-semibold">
                      {tr(g.title)}
                      <span className="text-sm font-normal tabular text-muted-foreground">{num(lang, g.list.length)}</span>
                    </h3>
                    <span className="hidden text-xs text-muted-foreground sm:block">{tr(g.hint)}</span>
                  </div>
                  <ul className="flex flex-col pb-2">
                    {shown.map((c) => (
                      <li key={c.id}>
                        <div className="group flex items-center gap-3 px-5 py-2.5 transition-colors hover:bg-muted/50">
                          <UserAvatar name={tr(c.name)} className="size-10" />
                          <button type="button" onClick={() => setOpen(c)} className="flex min-w-0 flex-1 flex-col text-start focus-visible:outline-none">
                            <span className="truncate font-medium group-hover:underline group-hover:underline-offset-4">{tr(c.name)}</span>
                            <span className="truncate text-sm text-muted-foreground">
                              {tr(jobById(c.job)!.title)} · <span className="tabular">{g.detail(c)}</span>
                            </span>
                          </button>
                          <Button size="sm" variant={g.key === "interview" ? "default" : "outline"} className="h-9 shrink-0 rounded-full px-4" onClick={() => setOpen(c)}>
                            {tr(g.action)}
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {more > 0 && (
                    <Link href={`/company/applicants?stage=${g.key}`} className="flex min-h-10 items-center gap-1 px-5 pb-3 text-sm text-muted-foreground hover:text-foreground">
                      {lang === "ar" ? `عرضهم جميعاً (${num(lang, g.list.length)}) في اللوحة` : `See all ${g.list.length} on the board`} <Chevron className="size-4" />
                    </Link>
                  )}
                </div>
              )
            })}
            {decisions === 0 && (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                {tr({ ar: "أنجزت كل ما ينتظرك. نخبرك حين يتقدم أحد.", en: "You're all caught up. We'll let you know when someone applies." })}
              </p>
            )}
          </div>
        </Section>

        {/* Open jobs at a glance */}
        <Section
          title={tr({ ar: "الوظائف المفتوحة", en: "Open jobs" })}
          action={<Link href="/company/jobs" className="flex min-h-10 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">{tr({ ar: "إدارة الوظائف", en: "Manage jobs" })} <Go className="size-4" /></Link>}
        >
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {jobs.map((j) => {
              const l = jobLine(j.id)
              const stuck = j.status === "active" && j.days >= 10 && l.ahead === 0
              return (
                <li key={j.id}>
                  <Link href={j.status === "active" ? `/company/applicants?job=${j.id}` : "/company/jobs"} className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-muted/50">
                    <span className="flex items-start justify-between gap-3">
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{tr(j.title)}</span>
                        <span className="text-sm text-muted-foreground">
                          {tr(CITIES[j.city])} · {lang === "ar" ? j.days === 1 ? "منذ يوم" : j.days === 2 ? "منذ يومين" : `منذ ${num(lang, j.days)} ${j.days <= 10 ? "أيام" : "يوماً"}` : `${j.days} ${j.days === 1 ? "day" : "days"} open`}
                        </span>
                      </span>
                      {j.status === "review" ? (
                        <StateBadge tone="outline">{tr({ ar: "تراجعها موك هب", en: "MockHub is reviewing" })}</StateBadge>
                      ) : (
                        <span className="flex shrink-0 flex-col items-end">
                          <span className="text-lg font-semibold leading-tight tabular">{num(lang, j.applicants)}</span>
                          <span className="text-xs text-muted-foreground">{tr({ ar: "متقدماً", en: "applicants" })}</span>
                        </span>
                      )}
                    </span>
                    {j.status === "active" && (
                      <span className={cn("text-sm", stuck ? "border-s-2 border-foreground ps-2.5 text-foreground" : "text-muted-foreground")}>
                        {stuck
                          ? tr({ ar: "لم يتأهل أحد بعد أسبوعين. وسّع نطاق الراتب أو انشرها في حملة.", en: "No one has moved forward in two weeks. Widen the salary range or add it to a campaign." })
                          : lang === "ar"
                            ? `${l.waiting === 1 ? "واحد ينتظر" : `${num(lang, l.waiting)} ينتظرون`} الفرز · ${l.ahead === 1 ? "واحد" : num(lang, l.ahead)} في المراحل المتقدمة`
                            : `${l.waiting} waiting to be screened · ${l.ahead} further along`}
                      </span>
                    )}
                    {j.status === "review" && (
                      <span className="text-sm text-muted-foreground">{tr({ ar: "تُنشر عادة خلال يوم عمل واحد.", en: "Usually published within one working day." })}</span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </Section>
      </div>

      <WelcomeChecklist />

      {/* Headline figures: what the pipeline above doesn't already say */}
      <StatGrid>
        <Stat label={tr({ ar: "مدة التوظيف", en: "Time to hire" })} value={lang === "ar" ? "18 يوماً" : "18 days"} line={tr({ ar: "أسرع من متوسط القطاع بستة أيام", en: "Six days faster than the sector average" })} />
        <Stat label={tr({ ar: "سرعة الرد", en: "Time to first reply" })} value={lang === "ar" ? "يومان" : "2 days"} line={tr({ ar: "يُفضّل ألا تتجاوز ثلاثة أيام", en: "Best kept under three days" })} />
        <Stat label={tr({ ar: "من المشاهدة إلى التقدم", en: "Views to applications" })} value={lang === "ar" ? "6%" : "6%"} line={tr({ ar: "من كل 100 زائر لوظائفكم يتقدم 6", en: "6 of every 100 people who view your jobs apply" })} />
        <Stat label={tr({ ar: "اكتمال ملف المنشأة", en: "Company profile" })} value="60%" line={<Link href="/company/profile" className="underline-offset-4 hover:text-foreground hover:underline">{tr({ ar: "أضف صور بيئة العمل ليزيد الإقبال", en: "Add workplace photos to draw more applicants" })}</Link>} />
      </StatGrid>

      {/* One chart panel, with what it means */}
      <Section title={tr({ ar: "السوق لأدواركم", en: "The market for your roles" })}>
        <div className="grid overflow-hidden rounded-3xl border bg-card lg:grid-cols-[1.6fr_1fr]">
          <div className="p-5 md:p-6">
            <Tabs defaultValue="salaries">
              <TabsList className="mb-4">
                <TabsTrigger value="salaries">{tr({ ar: "رواتب الأدوار", en: "Role salaries" })}</TabsTrigger>
                <TabsTrigger value="skills">{tr({ ar: "المهارات المطلوبة", en: "Skills in demand" })}</TabsTrigger>
              </TabsList>
              <TabsContent value="salaries">
                <BarsChart horizontal unit={tr({ ar: "ر.س", en: "SAR" })} data={ROLE_SALARIES.slice(0, 5).map((r) => ({ label: tr(r.role), value: r.y2026, highlight: r.role.en === "Software engineer" }))} values={phone} />
                <p className="mt-2 text-sm text-muted-foreground">{tr({ ar: "متوسط الراتب الشهري في 2026.", en: "Average monthly salary in 2026." })}</p>
              </TabsContent>
              <TabsContent value="skills">
                <ul className="flex flex-col gap-2.5">
                  {DEMANDED_SKILLS.map((s) => (
                    <li key={s.skill} className="flex items-center gap-3">
                      <span className="w-20 shrink-0 text-sm" dir="ltr">{s.skill}</span>
                      <span className="h-2 flex-1 rounded-full bg-muted"><span className="block h-full rounded-full bg-chart-2" style={{ width: `${s.share * 2.5}%` }} /></span>
                      <Link href={`/company/talent?skill=${encodeURIComponent(s.skill)}`} className="flex min-h-9 shrink-0 items-center text-xs underline underline-offset-4">{tr({ ar: "المرشحون", en: "Candidates" })}</Link>
                    </li>
                  ))}
                </ul>
              </TabsContent>
            </Tabs>
          </div>
          <aside className="flex flex-col gap-3 border-t bg-muted/40 p-5 md:p-6 lg:border-s lg:border-t-0">
            <h3 className="font-semibold">{tr({ ar: "ماذا يعني هذا؟", en: "What this means" })}</h3>
            <p className="leading-relaxed text-ink-soft">
              {tr({
                ar: "عرضكم لمطور الواجهات الأمامية (11–15 ألف ريال) ضمن نطاق السوق، لذلك يصلكم متقدمون كثيرون. أما مدير المنتج فالمنافسة عليه أعلى، وهذا يفسر بطء القائمة المختصرة.",
                en: "Your front-end offer (SAR 11–15k) sits inside the market range, which is why applicants keep coming. Product managers are more contested, which explains the slow shortlist.",
              })}
            </p>
            <Link href="/company/jobs" className="mt-auto flex min-h-10 w-fit items-center gap-1 text-sm underline-offset-4 hover:underline">
              {tr({ ar: "مراجعة رواتب الوظائف", en: "Review job salaries" })} <Go className="size-4" />
            </Link>
            <p className="text-xs text-muted-foreground">{tr(MARKET_SOURCE)}</p>
          </aside>
        </div>
      </Section>

      <CandidateSheet card={open ? { ...open, stage: moves[open.id] ?? open.stage } : null} onClose={() => setOpen(null)} onMove={move} />
    </div>
  )
}
