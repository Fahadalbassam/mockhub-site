import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, Check, FileSearch, GraduationCap, KanbanSquare, Megaphone, MessageSquareText, Mic, Route as RouteIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { JobsMark } from "@/components/brand/logos"
import { CityHero } from "@/components/scenes/city-hero"
import { OfficeCard } from "@/components/scenes/lazy-scenes"
import { CohortStory } from "@/components/ecosystem/cohort-story"
import { UniversitiesSection } from "@/components/education/universities-section"
import { JobRow } from "@/components/jobs/job-row"
import { UserAvatar } from "@/components/shell/user-avatar"
import { POSTS } from "@/lib/data/posts"
import { APP_STAGES, JOBS, MARKET_SOURCE, MARKET_TIERS, ROLE_SALARIES, personById, STAGE_ORDER, TEAMS } from "@/lib/data"
import { langOf } from "@/lib/page"
import { num, sar, sarRange, tx, type Txt } from "@/lib/i18n"

export const metadata: Metadata = { title: "وظائف موك هب", description: "نسدّ الفجوة بين السوق الأكاديمي والسوق المهني" }

const JOURNEY: { title: Txt; line: Txt }[] = [
  { title: { ar: "الهوية", en: "Identity" }, line: { ar: "ملف مهني واحد تراه الشركات الموثقة", en: "One profile verified companies see" } },
  { title: { ar: "الجاهزية", en: "Readiness" }, line: { ar: "سيرة جاهزة لأنظمة الفرز", en: "A CV ready for screening systems" } },
  { title: { ar: "الموقع السوقي", en: "Market position" }, line: { ar: "كم تستحق، ولماذا", en: "What you're worth, and why" } },
  { title: { ar: "الفرص", en: "Opportunities" }, line: { ar: "وظائف تطابق قيمتك", en: "Jobs that match your value" } },
  { title: { ar: "المتابعة", en: "Tracking" }, line: { ar: "كل طلب مرحلةً بمرحلة", en: "Every application, stage by stage" } },
  { title: { ar: "النمو", en: "Growth" }, line: { ar: "خطوات ترفع قيمتك", en: "Steps that raise your value" } },
]


export default async function JobsHome({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  const latest = [...JOBS].sort((a, b) => a.days - b.days).slice(0, 4)
  return (
    <>
      {/* The Jobs city (docs/design/README.md): from the university, across the bridge, into Jobs and the offices around it */}
      <CityHero>
        <span className="text-sm text-muted-foreground">{tx(lang, { ar: "وظائف موك هب", en: "MockHub Jobs" })}</span>
        <h1 className={`text-[2.2rem] font-semibold leading-[1.15] md:text-[2.9rem] ${lang === "en" ? "lg:text-[2.2rem] xl:text-[2.6rem] 2xl:text-[2.9rem]" : "xl:text-[3.25rem]"}`}>{tx(lang, { ar: "نسدّ الفجوة بين السوق الأكاديمي والسوق المهني", en: "We close the gap between the academic market and the professional market" })}</h1>
        <p className="max-w-xl text-lg leading-relaxed text-muted-foreground lg:text-base lg:leading-relaxed xl:text-lg xl:leading-relaxed">{tx(lang, { ar: "للأفراد: اعرف قيمتك وقدّم وتابع طلباتك حتى تصل إلى الشركة. وللجامعات: مؤشرات تقيس الاحتياج الفعلي، وأبحاث تتحول إلى شركات ووظائف.", en: "For people: know your value, apply and follow your applications until you reach the company. For universities: indicators that measure actual need, and research that becomes companies and jobs." })}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button render={<Link href="/signin?as=individual" />} className="h-12 flex-1 rounded-full px-7 text-base sm:flex-none">{tx(lang, { ar: "ابدأ ملفك", en: "Start your profile" })}</Button>
          <Button render={<a href="#universities" />} variant="outline" className="h-12 flex-1 rounded-full border-foreground bg-transparent px-5 text-base sm:flex-none sm:px-7">{tx(lang, { ar: "سجّل اهتمام جامعتك", en: "Register your university's interest" })}</Button>
        </div>
      </CityHero>

      {/* «دفعة واحدة»: one student's co-op, from a card tap to a course in the next class's plan */}
      <section id="cohort" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-10 px-4 py-16 md:px-8 lg:py-20">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-3xl font-semibold leading-tight md:text-4xl">{tx(lang, { ar: "دفعة واحدة، من البداية إلى النهاية", en: "One class, from start to finish" })}</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "قصة حصة: لمسة بطاقة في يوم المهنة، ثم تدريب وتقييم، ثم مقرر جديد في خطة من يأتي بعدها.", en: "Hessa's story: a card tap at the careers day, then a co-op and a rating, then a new course in the plan for those after her." })}</p>
        </div>
        <CohortStory />
      </section>

      <section id="people" className="relative scroll-mt-20 overflow-hidden border-y bg-paper-muted">
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-14 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-20">
          <div className="flex flex-col gap-6">
            <span className="text-sm text-muted-foreground">{tx(lang, { ar: "للأفراد", en: "For people" })}</span>
            <h2 className="text-3xl font-semibold leading-tight md:text-4xl">{tx(lang, { ar: "اعرف قيمتك، ثم اختر عملك", en: "Know your value, then choose your work" })}</h2>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "وظائف من شركات سعودية موثقة برواتب معلنة، وحاسبة قيمة سوقية بالريال، ومتابعة واضحة لكل طلب.", en: "Jobs from verified Saudi companies with published salaries, a market value calculator in riyals, and clear tracking for every application." })}</p>
            <form action="/jobs" className="flex max-w-xl flex-col gap-2 rounded-3xl border bg-card p-2 sm:flex-row" role="search">
              <input name="q" type="search" enterKeyHint="search" aria-label={tx(lang, { ar: "ابحث", en: "Search" })} placeholder={tx(lang, { ar: "المسمى أو المهارة", en: "Title or skill" })} className="h-12 flex-1 rounded-2xl bg-transparent px-4 outline-none" />
              <Button type="submit" className="h-12 rounded-2xl px-6">{tx(lang, { ar: "ابحث عن وظيفة", en: "Find a job" })}</Button>
            </form>
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span>{lang === "ar" ? `${num(lang, 1240)} وظيفة نشطة` : "1,240 active jobs"}</span>·
              <span>{lang === "ar" ? `${num(lang, 310)} شركة موثقة` : "310 verified companies"}</span>·
              <span>{lang === "ar" ? "7 جامعات شريكة" : "7 partner universities"}</span>
            </div>
          </div>
          {/* Market value report preview */}
          <div className="relative">
            <div className="flex flex-col gap-5 rounded-[2rem] border bg-card p-6 md:p-8">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{tx(lang, { ar: "تقرير القيمة السوقية", en: "Market value report" })}</span>
                <JobsMark className="size-6" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">{tx(lang, { ar: "محللة بيانات · الخبر · 3 سنوات", en: "Data analyst · Khobar · 3 years" })}</span>
                <span className="text-4xl font-semibold tabular">{sar(lang, 12400)}</span>
                <span className="text-muted-foreground">{tx(lang, { ar: "النطاق العادل", en: "Fair range" })} <span className="font-medium text-foreground tabular">{sarRange(lang, 11500, 13300)}</span></span>
              </div>
              <div className="grid grid-cols-5 gap-1" aria-hidden>{MARKET_TIERS.map((_, i) => <span key={i} className={`h-2 rounded-full ${i === 2 ? "bg-foreground" : "bg-muted"}`} />)}</div>
              <ul className="flex flex-col gap-2 text-sm">
                {[{ ar: "شهادة Power BI ترفعها 300 ر.س", en: "A Power BI certificate adds SAR 300" }, { ar: "الانتقال للظهران يرفعها 800 ر.س", en: "Moving to Dhahran adds SAR 800" }].map((s) => (
                  <li key={s.en} className="flex items-center gap-2"><Check className="size-4 text-success" />{tx(lang, s)}</li>
                ))}
              </ul>
              <Button render={<Link href="/market-value" />} variant="outline" className="h-11 rounded-full">{tx(lang, { ar: "احسب قيمتك", en: "Work out your value" })}</Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <h2 className="mb-8 text-3xl font-semibold">{tx(lang, { ar: "رحلتك في ست خطوات", en: "Your journey in six steps" })}</h2>
        <ol className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl border bg-border">
          {JOURNEY.map((j, i) => (
            <li key={j.title.en} className="flex min-w-0 flex-col gap-1.5 bg-card p-3 sm:gap-2 sm:p-6">
              <span className="text-xs tabular text-muted-foreground sm:text-sm">0{i + 1}</span>
              <span className="text-sm font-semibold sm:text-lg">{tx(lang, j.title)}</span>
              <span className="text-[0.8125rem] leading-relaxed text-muted-foreground sm:text-base">{tx(lang, j.line)}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-paper-muted">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-8 lg:grid-cols-2 lg:items-center">
          <div className="flex flex-col gap-4">
            <h2 className="text-3xl font-semibold">{tx(lang, { ar: "تعرف أين وصل طلبك", en: "Know where your application is" })}</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "لا انتظار بلا جواب. كل مرحلة تظهر بتاريخها، ومع كل قرار سببه، وتتحدث مع الشركة صوتاً وصورة من داخل المنصة.", en: "No waiting without an answer. Every stage shows with its date, every decision with its reason, and you talk to the company by voice and video inside the platform." })}</p>
          </div>
          <ol className="flex flex-col gap-0 rounded-3xl border bg-card p-6" aria-label={tx(lang, { ar: "مثال على مراحل الطلب", en: "Application stages" })}>
            {STAGE_ORDER.map((s, i) => (
              <li key={s} className="flex items-center gap-4 py-2.5">
                <span className={`flex size-6 items-center justify-center rounded-full border-2 ${i < 4 ? "border-foreground" : "border-border"} ${i === 3 ? "bg-foreground" : ""}`} />
                <span className={i < 4 ? "font-medium" : "text-muted-foreground"}>{tx(lang, APP_STAGES[s])}</span>
                {i === 3 && <span className="ms-auto text-sm text-muted-foreground">{tx(lang, { ar: "الثلاثاء 11:00", en: "Tue 11:00" })}</span>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold">{tx(lang, { ar: "أحدث الوظائف", en: "Latest jobs" })}</h2>
          <Link href="/jobs" className="flex min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground">{tx(lang, { ar: "كل الوظائف", en: "All jobs" })} <Go className="size-4" /></Link>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">{latest.map((j) => <JobRow key={j.id} job={j} lang={lang} href={`/jobs/${j.id}`} />)}</div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-8 rounded-[2rem] bg-primary p-6 text-primary-foreground sm:p-8 md:p-12 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-3">
            <h2 className="text-3xl font-semibold">{tx(lang, { ar: "مساعدك المهني", en: "Your career assistant" })}</h2>
            <p className="leading-relaxed opacity-80">{tx(lang, { ar: "أدوات تقترح عليك، والقرار دائماً لك.", en: "Tools that suggest; the decision is always yours." })}</p>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { icon: FileSearch, t: { ar: "محلل السيرة", en: "CV analyser" }, l: { ar: "يشرح ما ينقص سيرتك بالتحديد", en: "Explains exactly what your CV is missing" } },
              { icon: Mic, t: { ar: "محاكي المقابلات", en: "Interview simulator" }, l: { ar: "تمرّن على أسئلة الوظيفة نفسها", en: "Practise the questions for that very job" } },
              { icon: RouteIcon, t: { ar: "مستشار المسار", en: "Career advisor" }, l: { ar: "الخطوة التالية في مسارك", en: "The next step in your career" } },
            ].map((x) => (
              <li key={x.t.en} className="flex flex-col gap-2 border-t border-current/25 pt-4">
                <x.icon className="size-5 opacity-80" />
                <span className="text-sm font-semibold sm:text-base">{tx(lang, x.t)}</span>
                <span className="text-[0.8125rem] leading-relaxed opacity-80 sm:text-sm">{tx(lang, x.l)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* «للشركات»: the office scene, then what companies do here */}
      <section id="companies" className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-10 px-4 py-16 md:px-8 lg:grid-cols-[1fr_1.1fr] lg:py-20">
        <div className="flex flex-col gap-5">
          <span className="text-sm text-muted-foreground">{tx(lang, { ar: "للشركات", en: "For companies" })}</span>
          <h2 className="text-3xl font-semibold leading-tight md:text-4xl">{tx(lang, { ar: "من الجامعة إلى مكتبك القادم", en: "From university to your next office" })}</h2>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "مكان واحد من الإعلان حتى أول يوم عمل.", en: "One place from the advert to the first day at work." })}</p>
          <ul className="flex max-w-xl flex-col divide-y rounded-3xl border bg-card">
            {[
              { icon: Megaphone, t: { ar: "انشر الوظيفة", en: "Post the job" }, d: { ar: "براتب معلن وبالمهارات المطلوبة فعلاً، فتصلك الطلبات المناسبة.", en: "With a published salary and the skills you actually need, so the right applications reach you." } },
              { icon: KanbanSquare, t: { ar: "افرز المتقدمين", en: "Sort applicants" }, d: { ar: "على لوحة واضحة بالمراحل، مع القيمة السوقية والجاهزية لكل مرشح.", en: "On a clear board by stage, with each candidate's market value and readiness." } },
              { icon: GraduationCap, t: { ar: "استقبل الخريجين", en: "Receive graduates" }, d: { ar: "من الجامعات السعودية الشريكة، ومتدربي التدريب التعاوني.", en: "From partner Saudi universities, and co-op trainees." } },
            ].map((x) => (
              <li key={x.t.en} className="flex items-start gap-4 p-5">
                <x.icon className="mt-0.5 size-5 shrink-0" aria-hidden />
                <span className="flex flex-col gap-1"><span className="font-semibold">{tx(lang, x.t)}</span><span className="leading-relaxed text-muted-foreground">{tx(lang, x.d)}</span></span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button render={<Link href="/signin?as=company" />} className="h-12 rounded-full px-6">{tx(lang, { ar: "أنشئ مساحة منشأتك", en: "Create your company space" })}</Button>
            <Button render={<Link href="/teams" />} variant="outline" className="h-12 rounded-full px-6">{tx(lang, { ar: "تصفح الفرق المتخصصة", en: "Browse specialist teams" })}</Button>
          </div>
        </div>
        <OfficeCard className="mx-auto w-full max-w-xl" />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold">{tx(lang, { ar: "فرق متخصصة", en: "Specialist teams" })}</h2>
          <Link href="/teams" className="flex min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground">{tx(lang, { ar: "كل الفرق", en: "All teams" })} <Go className="size-4" /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {TEAMS.map((team) => (
            <Link key={team.id} href={`/teams/${team.id}`} className="flex flex-col gap-2.5 rounded-3xl border bg-card p-4 transition-colors hover:border-stone sm:gap-3 sm:p-5">
              <span className="font-semibold">{tx(lang, team.name)}</span>
              <span className="text-sm text-muted-foreground">{tx(lang, team.field)}</span>
              <span className="flex -space-x-2 rtl:space-x-reverse">{team.members.map((m) => <UserAvatar key={m} name={tx(lang, personById(m).name)} className="size-8 ring-2 ring-card" />)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* «للجامعات»: what was the hub's /universities page */}
      <UniversitiesSection lang={lang} />

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="text-3xl font-semibold">{tx(lang, { ar: "مؤشرات السوق", en: "Market indicators" })}</h2>
            <p className="text-muted-foreground">{tx(lang, { ar: "متوسط الراتب الشهري لكل دور في 2026، والتغير منذ 2024.", en: "Average monthly salary per role in 2026, and the change since 2024." })}</p>
          </div>
          <Link href="/market" className="flex min-h-11 shrink-0 items-center gap-1 text-muted-foreground hover:text-foreground">{tx(lang, { ar: "كل المؤشرات", en: "All indicators" })} <Go className="size-4" /></Link>
        </div>
        <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl border bg-border">
          {ROLE_SALARIES.map((r) => (
            <li key={r.role.en}>
              <Link href="/market" className="flex h-full flex-col gap-1 bg-card p-3.5 transition-colors hover:bg-muted sm:p-5">
                <span className="text-[0.8125rem] text-muted-foreground sm:text-base">{tx(lang, r.role)}</span>
                <span className="text-base font-semibold tabular sm:text-2xl">{sar(lang, r.y2026)}</span>
                <span className="text-xs text-muted-foreground sm:text-sm"><span dir="ltr" className="tabular">+{Math.round(((r.y2026 - r.y2024) / r.y2024) * 100)}%</span> {tx(lang, { ar: "منذ 2024", en: "since 2024" })}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">{tx(lang, MARKET_SOURCE)}</p>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold">{tx(lang, { ar: "من المحتوى", en: "From the content" })}</h2>
          <Link href="/posts" className="flex min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground">{tx(lang, { ar: "كل المحتوى", en: "All content" })} <Go className="size-4" /></Link>
        </div>
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
          {POSTS.slice(0, 3).map((p) => (
            <Link key={p.id} href={`/posts/${p.id}`} className="flex w-[78%] shrink-0 snap-start flex-col gap-3 rounded-3xl border bg-card p-5 transition-colors hover:border-stone md:w-auto md:p-6">
              <span className="text-sm text-muted-foreground">{tx(lang, p.kind)} · {lang === "ar" ? `${p.minutes} دقائق` : `${p.minutes} min`}</span>
              <span className="text-lg font-semibold leading-snug">{tx(lang, p.title)}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">{tx(lang, p.excerpt)}</span>
              <span className="mt-auto flex items-center gap-2 text-sm"><MessageSquareText className="size-4" />{tx(lang, p.author)}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
