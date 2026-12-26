"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarClock, Check, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Eye, Inbox, Mail, Megaphone, MessagesSquare, PenLine, School, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Section } from "@/components/page-header"
import { HomeTabs } from "@/components/feed/home-tabs"
import { WelcomeChecklist } from "@/components/portal/welcome-checklist"
import { JobRow, matchFor } from "@/components/jobs/job-row"
import { UniversityMark } from "@/components/me/university-mark"
import { greetingFor, useHour } from "@/components/me/greeting"
import { SalaryGlance } from "@/components/me/salary-glance"
import { useCv } from "@/components/me/cv"
import { useProfile } from "@/components/me/profile"
import { useCredentials } from "@/components/me/verification"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount, type Account } from "@/lib/account"
import { useMyApplications } from "@/lib/store"
import { ago, APP_STAGES, companyById, COOP, exampleFor, jobById, JOBS, marketValue, universityById, type Application, type MvAnswers } from "@/lib/data"
import { PROFILE } from "@/lib/data/personal"
import { PROFILE_VIEWS, PROFILE_VIEWS_WEEK, universityOpenings } from "@/lib/data/student"
import { CHECKLISTS } from "@/lib/onboarding"
import { num, sarRange, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

type HealthItem = { id: string; done: boolean; title: Txt; fix: Txt; href: string }

/** What's complete in the profile and what's missing, from what the person has actually done. */
function useProfileHealth(account: Account | null | undefined): HealthItem[] {
  const { stored } = useProfile()
  const cv = useCv()
  const credentials = useCredentials(account)
  if (!account) return []
  const student = account.role === "student"
  const skills = stored.skills ?? PROFILE.skills
  const experience = stored.lists?.experience ?? PROFILE.experience
  const projects = stored.lists?.projects ?? PROFILE.projects
  const verified = credentials.some((r) => r.state === "approved")
  const pending = credentials.some((r) => r.state === "review")
  const items: HealthItem[] = [
    { id: "bio", done: !!(stored.bio ?? PROFILE.bio.ar).trim(), title: { ar: "نبذة عنك", en: "A short bio" }, fix: { ar: "اكتب سطرين عمّا تجيده", en: "Write two lines on what you're good at" }, href: "/me/profile" },
    { id: "skills", done: skills.length >= 5, title: { ar: "خمس مهارات أو أكثر", en: "Five or more skills" }, fix: { ar: `لديك ${skills.length}، أضف ما ينقص`, en: `You have ${skills.length}; add the rest` }, href: "/me/profile" },
    student
      ? { id: "projects", done: projects.length > 0, title: { ar: "مشروع واحد على الأقل", en: "At least one project" }, fix: { ar: "أضف مشروع تخرج أو مقرر", en: "Add a graduation or course project" }, href: "/me/profile" }
      : { id: "numbers", done: experience.length > 0 && experience.every((e) => !!e.note), title: { ar: "إنجاز بالأرقام لكل خبرة", en: "A result in numbers for each role" }, fix: { ar: "أضف رقماً لكل خبرة", en: "Add a number to each role" }, href: "/me/profile" },
    { id: "cv", done: cv.score >= 90, title: { ar: "سيرة جاهزة لأنظمة الفرز", en: "A CV ready for screening systems" }, fix: { ar: `الجاهزية ${cv.score}%، والهدف 90%`, en: `Readiness ${cv.score}%, aim for 90%` }, href: "/me/cv" },
    { id: "prefs", done: !!stored.preferences, title: { ar: "تفضيلات العمل مؤكدة", en: "Work preferences confirmed" }, fix: { ar: "راجع المدن والراتب ووقت البدء", en: "Check cities, salary and start date" }, href: "/me/profile" },
    { id: "verify", done: verified, title: student ? { ar: "قيدك موثق من الجامعة", en: "Enrolment verified by your university" } : { ar: "شهادتك موثقة من الجامعة", en: "Degree verified by your university" }, fix: pending ? { ar: "طلبك قيد المراجعة", en: "Your request is under review" } : { ar: "اطلب التوثيق من جامعتك", en: "Ask your university to verify it" }, href: "/me/verification" },
    { id: "value", done: !!account.answers.mv, title: { ar: "قيمتك السوقية محسوبة", en: "Market value worked out" }, fix: { ar: "ستة أسئلة قصيرة", en: "Six short questions" }, href: "/me/market-value" },
  ]
  return items
}

type Activity = { id: string; icon: typeof Eye; text: Txt; days: number; href: string }

function lastStep(a: Application) {
  return a.history.at(-1)
}

/** The latest note on an application (e.g. the interview time). */
function lastNote(a: { history: { note?: Txt }[] }): Txt | undefined {
  return [...a.history].reverse().find((h) => h.note)?.note
}


/** "4 things", "one thing", in proper Arabic number agreement. */
function countThings(lang: Lang, n: number) {
  if (lang === "en") return n === 1 ? "one thing" : `${n} things`
  if (n === 1) return "أمر واحد"
  if (n === 2) return "أمران"
  if (n <= 10) return `${num(lang, n)} أمور`
  return `${num(lang, n)} أمراً`
}

function countApps(lang: Lang, n: number) {
  if (lang === "en") return n === 1 ? "one application in progress" : `${n} applications in progress`
  if (n === 1) return "طلب واحد جارٍ"
  if (n === 2) return "طلبان جاريان"
  if (n <= 10) return `${num(lang, n)} طلبات جارية`
  return `${num(lang, n)} طلباً جارياً`
}

type TodayItem = {
  id: string
  icon: typeof Eye
  /** Ink for the one thing with a time on it; sand for the rest. */
  lead?: boolean
  title: Txt
  line: Txt
  when?: Txt
  href: string
  cta: Txt
  /** Inline answers (accept / ignore) instead of a link. */
  actions?: React.ReactNode
}

function TodayRow({ item }: { item: TodayItem }) {
  const tr = useT()
  const lang = useLang()
  const Chevron = lang === "ar" ? ChevronLeft : ChevronRight
  const Icon = item.icon
  const head = (
    <>
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl", item.lead ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground")}>
        <Icon className="size-[1.125rem]" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-medium leading-snug">{tr(item.title)}</span>
        <span className="text-sm leading-snug text-muted-foreground">{tr(item.line)}</span>
      </span>
    </>
  )
  if (item.actions) {
    return (
      <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center md:px-5">
        <span className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">{head}</span>
        <span className="flex shrink-0 gap-2 ps-[3.375rem] sm:ps-0">{item.actions}</span>
      </li>
    )
  }
  return (
    <li>
      <Link href={item.href} className="group flex items-center gap-3.5 px-4 py-4 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset md:px-5">
        {head}
        {item.when && <span className="hidden shrink-0 text-sm text-muted-foreground tabular md:block">{tr(item.when)}</span>}
        <span className="hidden shrink-0 items-center gap-1 text-sm font-medium sm:flex">
          <span className="group-hover:underline group-hover:underline-offset-4">{tr(item.cta)}</span>
          <Chevron className="size-4 text-muted-foreground" aria-hidden />
        </span>
        <Chevron className="size-4 shrink-0 text-muted-foreground sm:hidden" aria-hidden />
      </Link>
    </li>
  )
}

/** One figure in the "your search" card: label, value, a plain line. */
function Figure({ href, label, value, line, className }: { href: string; label: string; value: React.ReactNode; line: string; className?: string }) {
  return (
    <Link href={href} className={cn("flex min-w-0 flex-col gap-1.5 p-4 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset", className)}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-2xl leading-none font-semibold tabular">{value}</span>
      <span className="text-xs leading-snug text-muted-foreground">{line}</span>
    </Link>
  )
}

export function MeDashboard() {
  const account = useAccount()
  const tr = useT()
  const lang = useLang()
  const hour = useHour()
  const apps = useMyApplications(account?.email)
  const health = useProfileHealth(account)
  const [invite, setInvite] = React.useState<"open" | "accepted" | "ignored">("open")
  const [allHealth, setAllHealth] = React.useState(false)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const student = account?.role === "student"
  const answers = (account?.answers ?? {}) as Partial<MvAnswers> & { field?: string }
  const saved = (account?.answers?.mv as { answers?: Partial<MvAnswers> } | undefined)?.answers
  const mv = marketValue(saved ?? { field: answers.field ?? (student ? "data" : "software"), city: answers.city as string, degree: "bachelor", years: student ? 0 : 3 })
  const active = apps.filter((a) => ["submitted", "review", "shortlisted", "interview"].includes(a.stage)).length
  // Example accounts (lib/data/examples.ts) come with a lived-in history; a new account shows only what it did here.
  const example = exampleFor(account?.email)
  const coopStored = account?.answers?.coop as { logs?: typeof COOP.logs } | undefined
  // Co-op belongs to students only, even when the lived-in history is on for everyone.
  const coopOn = student && (!!example?.coop || !!coopStored?.logs)
  const coopLogs = coopStored?.logs ?? COOP.logs
  const dueLog = coopOn ? coopLogs.find((l) => l.state === "draft") : undefined
  const returnedLog = coopOn ? coopLogs.find((l) => l.state === "returned") : undefined
  const interviews = apps.filter((a) => a.stage === "interview")
  const nextInterview = interviews[0]
  const shortlisted = apps.filter((a) => a.stage === "shortlisted").length
  const interviewCo = nextInterview ? companyById(jobById(nextInterview.job)!.company) : undefined
  // Example accounts carry their name in both languages; others use what they typed.
  const first = (example && example.email === account?.email ? tr(example.name) : account?.name ?? "").split(" ")[0]
  const uni = account?.university ? universityById(account.university) : undefined
  const fromUni = student ? universityOpenings(account?.university) : []
  const suggested = [...JOBS].filter((j) => (student ? j.type === "coop" || j.level === "entry" || j.level === "junior" : j.type !== "coop") && !fromUni.some((u) => u.job.id === j.id)).sort((a, b) => matchFor(b, answers.field) - matchFor(a, answers.field)).slice(0, student ? 2 : 3)
  const showViews = (account?.answers?.showViews as boolean | undefined) ?? true
  const healthDone = health.filter((h) => h.done).length
  const healthPct = health.length ? Math.round((healthDone / health.length) * 100) : 0
  const missing = health.filter((h) => !h.done)
  const checklistDone = !!account && (!!example || CHECKLISTS[account.role].every((i) => account.checklist.includes(i.id)))
  const verifyDone = health.find((h) => h.id === "verify")?.done
  const views = example ? PROFILE_VIEWS_WEEK : 0

  const activity: Activity[] = [
    ...apps.filter((a) => a.stage !== "draft").map((a): Activity => {
      const job = jobById(a.job)!
      const c = companyById(job.company)
      const step = lastStep(a)
      return a.stage === "submitted" || !step
        ? { id: `a-${a.id}`, icon: Inbox, text: { ar: `قدّمت على ${job.title.ar} لدى ${c.name.ar}`, en: `You applied for ${job.title.en} at ${c.name.en}` }, days: a.days, href: `/me/applications/${a.id}` }
        : { id: `a-${a.id}`, icon: Inbox, text: { ar: `انتقل طلبك لدى ${c.name.ar} إلى «${APP_STAGES[a.stage].ar}»`, en: `Your ${c.name.en} application moved to "${APP_STAGES[a.stage].en}"` }, days: a.days, href: `/me/applications/${a.id}` }
    }),
    ...(showViews && example
      ? PROFILE_VIEWS.filter((v) => !v.private).slice(0, 3).map((v): Activity => {
          const who = v.company ? companyById(v.company).name : v.org ?? v.viewer
          return { id: `v-${v.id}`, icon: Eye, text: { ar: `شاهد ${who.ar} ملفك · ${v.via.ar}`, en: `${who.en} viewed your profile · ${v.via.en}` }, days: v.days, href: "/me/viewers" }
        })
      : []),
    ...(student
      ? [
          ...(coopOn ? [{ id: "coop7", icon: ClipboardList, text: { ar: "اعتمد د. أحمد البوعينين سجل الأسبوع السابع", en: "Dr. Ahmed Albuainain approved your week 7 log" }, days: 1, href: "/me/coop" }] : []),
          ...fromUni.slice(0, 1).map((u): Activity => ({ id: `u-${u.job.id}`, icon: School, text: { ar: `شاركت جامعتك فرصة: ${u.job.title.ar}`, en: `Your university shared an opening: ${u.job.title.en}` }, days: u.days, href: `/me/jobs/${u.job.id}` })),
        ]
      : invite === "accepted" ? [{ id: "invite", icon: Mail, text: { ar: "قبلت دعوة بيت الخبرة المالية", en: "You accepted Bait Al Khebra's invitation" }, days: 0, href: "/me/jobs/j102" }] : []),
  ]
    .sort((a, b) => a.days - b.days)
    .slice(0, 5)

  // Today: everything that wants an answer or a step, in one list, the timed thing first.
  const today: TodayItem[] = []
  if (nextInterview && interviewCo) {
    today.push({ id: "interview", icon: CalendarClock, lead: true, title: { ar: `مقابلة مع ${interviewCo.name.ar}`, en: `Interview with ${interviewCo.name.en}` }, line: lastNote(nextInterview) ?? { ar: "موعد المقابلة في صفحة الطلب", en: "The interview time is on the application page" }, href: `/me/applications/${nextInterview.id}`, cta: { ar: "استعد", en: "Prepare" } })
  }
  if (dueLog) {
    today.push({ id: "log", icon: PenLine, lead: !nextInterview, title: { ar: `اكتب سجل الأسبوع ${num(lang, dueLog.week)}`, en: `Write your week ${dueLog.week} log` }, line: { ar: "مستحق الخميس 11 ديسمبر · 40 ساعة تبقيك في الموعد", en: "Due Thu 11 Dec · 40 hours keeps you on time" }, href: "/me/coop?log=new", cta: { ar: "اكتب السجل", en: "Write it" } })
  }
  if (returnedLog) {
    today.push({ id: "returned", icon: ClipboardList, title: { ar: `أعاد مشرفك سجل الأسبوع ${num(lang, returnedLog.week)}`, en: `Your supervisor returned your week ${returnedLog.week} log` }, line: { ar: "أضف ما أنجزته بالأرقام ثم أعد إرساله", en: "Add what you achieved in numbers, then resend it" }, href: "/me/coop", cta: { ar: "عدّل", en: "Fix" } })
  }
  if (example && !student) {
    if (invite === "open") {
      today.push({
        id: "invite", icon: Mail,
        title: { ar: "دعوة من بيت الخبرة المالية", en: "Invitation from Bait Al Khebra Finance" },
        line: { ar: "حملة «محللو البيانات» تدعوك للتقديم على محلل بيانات في الرياض", en: "Their \"Data analysts\" campaign invites you to apply for Data analyst in Riyadh" },
        href: "/me/jobs/j102", cta: { ar: "قبول", en: "Accept" },
        actions: (
          <>
            <Button className="h-10 rounded-full px-5" onClick={() => { setInvite("accepted"); toast(tr({ ar: "قبلت الدعوة. أكمل التقديم من صفحة الوظيفة.", en: "Invitation accepted. Finish applying on the job page." })) }}>{tr({ ar: "قبول", en: "Accept" })}</Button>
            <Button variant="ghost" className="h-10 rounded-full px-4" onClick={() => { setInvite("ignored"); toast(tr({ ar: "تجاهلت الدعوة. لن تظهر مرة أخرى.", en: "Invitation ignored. It won't show again." })) }}>{tr({ ar: "تجاهل", en: "Ignore" })}</Button>
          </>
        ),
      })
    } else if (invite === "accepted") {
      today.push({ id: "invite", icon: Mail, title: { ar: "أكمل التقديم لدى بيت الخبرة المالية", en: "Finish applying to Bait Al Khebra Finance" }, line: { ar: "قبلت دعوتهم لوظيفة محلل بيانات", en: "You accepted their invitation for Data analyst" }, href: "/me/jobs/j102", cta: { ar: "أكمل", en: "Finish" } })
    }
    today.push({ id: "msg", icon: MessagesSquare, title: { ar: "رسالة من هند السالم، نماء الرقمية", en: "A message from Hind Alsalem, Namaa Digital" }, line: { ar: "مسؤولة التوظيف · بخصوص طلبك على مطور واجهات أمامية", en: "Recruiter · about your Front-end developer application" }, when: { ar: "اليوم", en: "Today" }, href: "/me/applications/a1#thread", cta: { ar: "رد", en: "Reply" } })
    today.push({ id: "campaign", icon: Megaphone, title: { ar: "جدّد حملة «متاح لفرص العمل»", en: "Refresh your \"Open to work\" campaign" }, line: { ar: "وصلت إلى 1,840 خلال 9 أيام، وتنتهي بعد يومين", en: "It reached 1,840 in 9 days and ends in 2 days" }, href: "/me/campaigns", cta: { ar: "جدّد", en: "Refresh" } })
  }
  if (student) {
    if (fromUni[0]) today.push({ id: "uni", icon: School, title: { ar: "قدّم على فرص جامعتك", en: "Apply to your university's openings" }, line: { ar: `${num(lang, fromUni.length)} فرص بمقاعد مخصصة لطلاب ${uni?.short.ar ?? "جامعتك"}`, en: `${fromUni.length} openings with seats for ${uni?.short.en ?? "your university"} students` }, href: `/me/jobs/${fromUni[0].job.id}`, cta: { ar: "اعرضها", en: "See them" } })
    if (!verifyDone) today.push({ id: "verify", icon: BadgeCheck, title: { ar: "وثّق قيدك من الجامعة", en: "Get your enrolment verified" }, line: { ar: "تراه جهات التدريب موثقاً دون أوراق", en: "Training providers see it verified, no paperwork" }, href: "/me/verification", cta: { ar: "اطلب", en: "Request" } })
  } else if (!example && apps.length === 0) {
    today.push({ id: "first", icon: Search, title: { ar: "قدّم على أول وظيفة", en: "Apply for your first job" }, line: { ar: "وظائف تطابق مجالك ومدينتك، برواتب معلنة", en: "Jobs that match your field and city, with published salaries" }, href: "/me/jobs", cta: { ar: "تصفح", en: "Browse" } })
  }
  const nextFix = missing.find((h) => !today.some((t) => t.id === h.id))
  if (checklistDone && nextFix) today.push({ id: `h-${nextFix.id}`, icon: Check, title: nextFix.title, line: nextFix.fix, href: nextFix.href, cta: { ar: "أكمل", en: "Fix" } })

  const summary = account
    ? student && uni
      ? `${tr(uni.name)} · ${lang === "ar" ? `لديك ${countThings(lang, today.length)} اليوم` : `${countThings(lang, today.length)} for today`}`
      : lang === "ar"
        ? `لديك ${countThings(lang, today.length)} اليوم${active ? `، و${countApps(lang, active)}` : ""}.`
        : `${countThings(lang, today.length).replace(/^o/, "O")} for today${active ? `, and ${countApps(lang, active)}` : ""}.`
    : ""

  const healthList = allHealth ? [...health].sort((a, b) => Number(a.done) - Number(b.done)) : missing.slice(0, 3)
  const viewsLine = !example ? tr({ ar: "يزيد مع اكتمال ملفك", en: "Grows as your profile fills in" }) : showViews ? tr({ ar: "منهم 4 شركات موثقة", en: "4 verified companies" }) : tr({ ar: "القائمة متوقفة", en: "The list is off" })

  // The figures sit beside Today on wide screens and right under it on phones.
  const figures = (id: string, className: string) => (
    <section className={cn("flex min-w-0 flex-col gap-3", className)} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-lg font-semibold">{tr({ ar: "بحثك بالأرقام", en: "Your search in numbers" })}</h2>
      <div className="overflow-hidden rounded-3xl border bg-card">
        <Link href="/me/market-value" className="flex flex-col gap-1.5 p-5 transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset">
          <span className="text-sm text-muted-foreground">{tr({ ar: "قيمتك السوقية", en: "Your market value" })}</span>
          <span className="text-[1.6rem] leading-tight font-semibold tabular">{sarRange(lang, mv.min, mv.max)}</span>
          <span className="text-sm text-muted-foreground">{saved ? tr({ ar: "شهرياً، من إجاباتك. أعد الحساب متى تغيّر شيء.", en: "Monthly, from your answers. Recalculate when something changes." }) : tr({ ar: "شهرياً، لمجالك ومدينتك. احسبها بدقة أكبر.", en: "Monthly, for your field and city. Sharpen it." })}</span>
        </Link>
        <div className="grid grid-cols-3 border-t">
          <Figure href="/me/applications" label={tr({ ar: "طلبات جارية", en: "Active" })} value={num(lang, active)} line={active === 0 ? tr({ ar: "لا طلبات بعد", en: "None yet" }) : interviews.length ? tr({ ar: `${num(lang, interviews.length)} في المقابلة`, en: `${interviews.length} at interview` }) : shortlisted ? tr({ ar: `${num(lang, shortlisted)} في القائمة المختصرة`, en: `${shortlisted} shortlisted` }) : tr({ ar: "قيد المراجعة", en: "Under review" })} />
          <Figure className="border-s" href="#health" label={tr({ ar: "اكتمال الملف", en: "Profile" })} value={`${num(lang, healthPct)}%`} line={missing.length ? tr({ ar: `${num(lang, missing.length)} تنقصه`, en: `${missing.length} missing` }) : tr({ ar: "مكتمل", en: "Complete" })} />
          <Figure className="border-s" href="/me/viewers" label={tr({ ar: "مشاهدات الأسبوع", en: "Views this week" })} value={num(lang, views)} line={viewsLine} />
        </div>
      </div>
    </section>
  )

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          {student && uni && <UniversityMark uni={uni} className="size-14 text-base" />}
          <div className="flex min-w-0 flex-col gap-1.5">
            <h1 className="text-2xl font-semibold leading-tight md:text-[1.75rem]">{account ? tr(greetingFor(hour, first)) : "\u00a0"}</h1>
            <p className="text-[0.95rem] text-muted-foreground">{summary || "\u00a0"}</p>
          </div>
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          <Button variant="outline" render={<Link href={student ? "/me/coop" : "/me/applications"} />} className="h-10 rounded-full px-4">{student ? tr({ ar: "التدريب التعاوني", en: "Co-op" }) : tr({ ar: "طلباتي", en: "My applications" })}</Button>
          <Button render={<Link href="/me/jobs" />} className="h-10 rounded-full px-5"><Search className="size-4" />{tr({ ar: "ابحث عن وظيفة", en: "Find a job" })}</Button>
        </div>
      </header>

      <HomeTabs base="/me" className="-mt-2" />

      <WelcomeChecklist />

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_22.5rem]">
        {/* Main column: what to do today, then the openings */}
        <div className="flex min-w-0 flex-col gap-8">
          <Section title={tr({ ar: "اليوم", en: "Today" })}>
            {account === undefined ? (
              // The usual size of Today (five rows) while the account loads, so nothing below jumps when it arrives.
              <div className="h-[492px] rounded-3xl border bg-card sm:h-[382px]" aria-hidden />
            ) : today.length ? (
              <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
                {today.map((t) => <TodayRow key={t.id} item={t} />)}
              </ul>
            ) : (
              <Link href="/me/jobs" className="flex items-center justify-between gap-4 rounded-3xl border border-dashed p-5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                {tr({ ar: "لا شيء ينتظرك الآن. حين تقدّم على وظيفة، تظهر هنا المقابلات والدعوات.", en: "Nothing is waiting for you right now. Once you apply, interviews and invitations show up here." })}
                <Go className="size-4 shrink-0" />
              </Link>
            )}
          </Section>

          {figures("figures-phone", "xl:hidden")}

          {student && uni && fromUni.length > 0 && (
            <Section title={tr({ ar: `من ${uni.short.ar}`, en: `From ${uni.short.en}` })} action={<span className="text-sm text-muted-foreground">{tr({ ar: "شاركها مكتب الخريجين والتوظيف", en: "Shared by the career office" })}</span>}>
              <div className="flex flex-col gap-3">
                {fromUni.slice(0, 3).map((u) => (
                  <div key={u.job.id} className="flex flex-col gap-1.5">
                    <JobRow job={u.job} lang={lang} href={`/me/jobs/${u.job.id}`} match={matchFor(u.job, answers.field)} />
                    {u.note && <span className="flex items-center gap-1.5 px-4 text-sm text-muted-foreground"><School className="size-4 shrink-0" aria-hidden /> {tr(u.note)}</span>}
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section title={student ? tr({ ar: "فرص أخرى تناسبك", en: "Other openings for you" }) : tr({ ar: "وظائف تطابق قيمتك", en: "Jobs that match your value" })} action={<Link href="/me/jobs" className="flex min-h-10 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">{tr({ ar: "كل الوظائف", en: "All jobs" })} <Go className="size-4" /></Link>}>
            <div className="flex flex-col gap-3">
              {suggested.map((j) => <JobRow key={j.id} job={j} lang={lang} href={`/me/jobs/${j.id}`} match={matchFor(j, answers.field)} />)}
            </div>
          </Section>

          <SalaryGlance level={student ? 0 : 1} city={answers.city as string | undefined} />
        </div>

        {/* Side column: how the profile and the search are going */}
        <aside className="flex min-w-0 flex-col gap-8" aria-label={tr({ ar: "سير بحثك", en: "How your search is going" })}>
          {figures("figures", "hidden xl:flex")}
          <section id="health" className="flex scroll-mt-24 flex-col gap-4 rounded-3xl border bg-card p-5" aria-labelledby="health-title">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="health-title" className="font-semibold">{tr({ ar: "صحة الملف", en: "Profile health" })}</h2>
                <span className="text-sm text-muted-foreground tabular">{lang === "ar" ? `${num(lang, healthDone)} من ${num(lang, health.length)}` : `${healthDone} of ${health.length}`}</span>
              </div>
              <Progress value={healthPct} className="h-1.5" aria-label={tr({ ar: "اكتمال الملف", en: "Profile health" })} />
            </div>
            {healthList.length > 0 ? (
              <ul className="-mx-2 flex flex-col">
                {healthList.map((h) => (
                  <li key={h.id}>
                    <Link href={h.href} className="flex min-h-12 items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-muted">
                      <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border", h.done && "border-transparent bg-success-soft text-success")}>{h.done && <Check className="size-3.5" />}</span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className={cn("text-sm", h.done ? "text-muted-foreground" : "font-medium")}>{tr(h.title)}</span>
                        {!h.done && <span className="text-xs text-muted-foreground">{tr(h.fix)}</span>}
                      </span>
                      {!h.done && <span className="shrink-0 text-sm underline underline-offset-4">{tr({ ar: "أكمل", en: "Fix" })}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{tr({ ar: "ملفك مكتمل. تراه الشركات كما تريد أن يُرى.", en: "Your profile is complete. Companies see it the way you want." })}</p>
            )}
            <button type="button" onClick={() => setAllHealth((v) => !v)} aria-expanded={allHealth} className="-mb-1 flex min-h-10 items-center justify-center gap-1 rounded-full text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">
              {allHealth ? tr({ ar: "اعرض ما ينقص فقط", en: "Show only what's missing" }) : lang === "ar" ? `اعرض العناصر كلها (${num(lang, health.length)})` : `Show all ${health.length}`}
              <ChevronDown className={cn("size-4 transition-transform", allHealth && "rotate-180")} aria-hidden />
            </button>
          </section>

          {activity.length > 0 && (
            <section className="flex flex-col gap-1 rounded-3xl border bg-card p-5" aria-labelledby="activity-title">
              <h2 id="activity-title" className="mb-2 font-semibold">{tr({ ar: "آخر النشاط", en: "Recent activity" })}</h2>
              <ul className="-mx-2 flex flex-col">
                {activity.map((a) => (
                  <li key={a.id}>
                    <Link href={a.href} className="flex min-h-11 items-start gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-muted">
                      <a.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                      <span className="min-w-0 flex-1 text-sm leading-snug">{tr(a.text)}</span>
                      <span className="shrink-0 text-xs leading-5 text-muted-foreground">{tr(ago(a.days))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  )
}
