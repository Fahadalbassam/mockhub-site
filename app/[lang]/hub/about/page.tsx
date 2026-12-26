import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, Building2, BriefcaseBusiness, GraduationCap, UserRound } from "lucide-react"
import { HexWatermark } from "@/components/brand/watermark"
import { IncubatorMark, JobsMark, SeerahMark, RihlatiMark } from "@/components/brand/logos"
import { EcoLoop } from "@/components/ecosystem/eco-loop"
import { FoodWeb } from "@/components/ecosystem/food-web"
import { langOf } from "@/lib/page"
import { siteUrl } from "@/lib/sites"
import { tx, type Txt } from "@/lib/i18n"

export const metadata: Metadata = { title: "عن موك هب" }

const TIMELINE: { year: string; title: Txt; text: Txt }[] = [
  { year: "2021", title: { ar: "مبادرة صغيرة محتضنة", en: "A small incubated initiative" }, text: { ar: "بدأت موك هب في الرياض فكرةً بسيطة: أن يعرف الشاب السعودي قيمته في سوق العمل، وأن يجد الفرصة دون وسيط.", en: "MockHub started in Riyadh with a simple idea: young Saudis should know their worth in the job market and find opportunities without a middleman." } },
  { year: "2021–2025", title: { ar: "شركة محتضنة", en: "An incubated company" }, text: { ar: "أصبحت موك هب شركة مستقلة، وبنت منصة التوظيف وحاسبة القيمة السوقية والشراكات مع الجامعات.", en: "It became a company of its own, and built the hiring platform, the market value calculator and partnerships with universities." } },
  { year: "2025", title: { ar: "شركة تحتضن المشاريع", en: "A company that incubates projects" }, text: { ar: "تحتضن موك هب اليوم مشاريع وأبحاثاً وشركات ناشئة، أولها رحلاتي، وتجمع منتجاتها تحت نطاق واحد.", en: "Today MockHub incubates projects, research and startups, starting with Rihlati, and brings its products under one domain." } },
]

const AUDIENCES: { icon: typeof UserRound; title: Txt; problem: Txt; gives: Txt[]; cta: Txt; href: string; site: boolean }[] = [
  {
    icon: UserRound, title: { ar: "الأفراد", en: "Individuals" },
    problem: { ar: "لا يعرف كم يستحق، ويقدّم على وظائف لا يسمع منها رداً.", en: "They don't know what they're worth, and apply to jobs that never answer." },
    gives: [{ ar: "قيمة سوقية بالريال مع أسبابها", en: "A market value in riyals, with its reasons" }, { ar: "وظائف من شركات موثقة برواتب معلنة", en: "Jobs from verified companies with published salaries" }, { ar: "متابعة كل طلب مرحلةً بمرحلة", en: "Every application followed stage by stage" }],
    cta: { ar: "ابدأ ملفك", en: "Start your profile" }, href: "/signin?as=individual", site: true,
  },
  {
    icon: GraduationCap, title: { ar: "الجامعات", en: "Universities" },
    problem: { ar: "لا تعرف أين يعمل خريجوها، وتجمع مؤشرات التوظيف يدوياً.", en: "They don't know where graduates work, and collect employment figures by hand." },
    gives: [{ ar: "مؤشرات توظيف من التوظيف الفعلي على المنصة", en: "Employment figures from real hires on the platform" }, { ar: "تدريب تعاوني بسجل أسبوعي وتقييم", en: "Co-op with weekly logs and evaluations" }, { ar: "توثيق الطلاب والشهادات", en: "Student and credential verification" }],
    cta: { ar: "سجّل اهتمام جامعتك", en: "Register your university's interest" }, href: "/#universities", site: true,
  },
  {
    icon: Building2, title: { ar: "الشركات", en: "Companies" },
    problem: { ar: "تفرز مئات الطلبات دون صورة واضحة عن المرشح أو السوق.", en: "They sort hundreds of applications without a clear picture of the candidate or the market." },
    gives: [{ ar: "لوحة متقدمين واضحة من النشر إلى التعيين", en: "A clear applicant board from posting to hiring" }, { ar: "رواتب السوق لكل دور قبل النشر", en: "Market salaries for each role before posting" }, { ar: "كفاءات وفرق جاهزة، وستاند للمعارض", en: "Ready talent and teams, and a stand for fairs" }],
    cta: { ar: "أنشئ مساحة منشأتك", en: "Create your company space" }, href: "/signin?as=company", site: true,
  },
  {
    icon: BriefcaseBusiness, title: { ar: "المستثمرون", en: "Investors" },
    problem: { ar: "يبحثون عن مشاريع سعودية ناشئة بأرقام واضحة ومتابعة قريبة.", en: "They look for Saudi startups with clear figures and close follow-up." },
    gives: [{ ar: "محفظة الحاضنة، ومنها رحلاتي", en: "The incubator's portfolio, including Rihlati" }, { ar: "تقارير دورية عن كل استثمار", en: "Regular reports on every investment" }, { ar: "اجتماع مع فريق موك هب قبل أي حساب", en: "A meeting with MockHub's team before any account" }],
    cta: { ar: "احجز اجتماعاً", en: "Book a meeting" }, href: "/investors", site: false,
  },
]

const PRODUCTS: { name: Txt; line: Txt; site: "jobs" | "seerah" | "incubator" | "hub"; path: string; Mark: typeof JobsMark }[] = [
  { name: { ar: "وظائف موك هب", en: "MockHub Jobs" }, line: { ar: "الوظائف والقيمة السوقية والتدريب التعاوني، للأفراد والجامعات والشركات.", en: "Jobs, market value and co-op, for people, universities and companies." }, site: "jobs", path: "/", Mark: JobsMark },
  { name: { ar: "سيرة موك هب", en: "MockHub Seerah" }, line: { ar: "بطاقة مهنية تُقرأ بلمسة، وستاند يعرض ملفك في المعارض.", en: "A career card read with one tap, and a stand that shows your profile at fairs." }, site: "seerah", path: "/", Mark: SeerahMark },
  { name: { ar: "حاضنة موك هب الرقمية", en: "MockHub Digital Incubator" }, line: { ar: "تحتضن المشاريع والأبحاث والشركات الناشئة.", en: "Incubates projects, research and startups." }, site: "incubator", path: "/", Mark: IncubatorMark },
  { name: { ar: "رحلاتي", en: "Rihlati" }, line: { ar: "منصة السفر والسياحة، أول مشاريع الحاضنة.", en: "The travel and tourism platform, the incubator's first project." }, site: "hub", path: "/rihlati", Mark: RihlatiMark },
]

const PRINCIPLES: { title: Txt; text: Txt }[] = [
  { title: { ar: "الشفافية", en: "Transparency" }, text: { ar: "ترى سبب كل نتيجة: لماذا هذا الراتب، ولماذا هذه الوظيفة، وأين وصل طلبك.", en: "You see the reason behind every result: why this salary, why this job, where your application is." } },
  { title: { ar: "بيانات حقيقية", en: "Real data" }, text: { ar: "الأرقام من نشاط المنصة ومن مصادر رسمية، ويظهر مع كل رقم مصدره وتاريخه.", en: "Figures come from platform activity and official sources, each shown with its source and date." } },
  { title: { ar: "الإنسان أولاً", en: "People first" }, text: { ar: "الذكاء يقترح، والإنسان يقرر. لا قرار توظيف يتخذه نظام وحده.", en: "AI suggests, people decide. No hiring decision is made by a system alone." } },
]

export default async function AboutPage({ params }: PageProps<"/[lang]/hub/about">) {
  const lang = await langOf(params)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <>
      <section className="relative -mt-20 overflow-hidden pt-20">
        <HexWatermark className="top-0 h-full w-auto aspect-[152/124] ltr:-right-[12%] rtl:-left-[12%]" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-16 pt-14 md:px-10 md:pt-24">
          <h1 className="max-w-3xl text-[2.4rem] font-semibold leading-tight md:text-6xl">{tx(lang, { ar: "نصنع سوق عمل أوضح، من الرياض", en: "Making a clearer job market, from Riyadh" })}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
            {tx(lang, {
              ar: "الباحث عن عمل لا يعرف كم يستحق، والجامعة لا تعرف أين يعمل خريجوها، والشركة تفرز مئات الطلبات دون صورة واضحة. موك هب تجمعهم على منصة واحدة، ببيانات تبقى داخل المملكة.",
              en: "Job seekers don't know what they're worth, universities don't know where their graduates work, and companies sort hundreds of applications without a clear picture. MockHub brings them onto one platform, with data that stays in the Kingdom.",
            })}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-10" aria-labelledby="audiences">
        <h2 id="audiences" className="mb-3 text-3xl font-semibold">{tx(lang, { ar: "لمن موك هب", en: "Who MockHub is for" })}</h2>
        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "أربع فئات على منصة واحدة، وما يقوم به كل طرف يصل إلى الآخر: التعيين في شركة يظهر في مؤشرات جامعة الخريج.", en: "Four audiences on one platform, where what one does reaches the others: a hire at a company shows in the graduate's university figures." })}</p>
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:gap-10 lg:grid-cols-4 lg:gap-8">
          {AUDIENCES.map((a) => (
            <div key={a.title.en} className="flex flex-col gap-2.5 border-t pt-5 md:gap-3 md:pt-6">
              <a.icon className="size-6" aria-hidden />
              <h3 className="text-lg font-semibold md:text-xl">{tx(lang, a.title)}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{tx(lang, a.problem)}</p>
              <ul className="flex flex-col gap-2 text-[0.8125rem] md:text-sm">
                {a.gives.map((g) => <li key={g.en} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground" aria-hidden />{tx(lang, g)}</li>)}
              </ul>
              {a.site
                ? <a href={siteUrl("jobs", a.href)} className="mt-auto flex min-h-11 w-fit items-center gap-1 text-sm font-medium underline-offset-4 hover:underline md:text-base">{tx(lang, a.cta)} <Go className="size-4" /></a>
                : <Link href={a.href} className="mt-auto flex min-h-11 w-fit items-center gap-1 text-sm font-medium underline-offset-4 hover:underline md:text-base">{tx(lang, a.cta)} <Go className="size-4" /></Link>}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10" aria-labelledby="journey">
        <h2 id="journey" className="mb-3 text-3xl font-semibold">{tx(lang, { ar: "رحلتنا", en: "Our journey" })}</h2>
        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "من فكرة احتضنتها حاضنة، إلى شركة تحتضن مشاريع غيرها.", en: "From an idea someone else incubated to a company that incubates others." })}</p>
        <ol className="grid gap-10 border-s ps-8 md:grid-cols-3 md:gap-8 md:border-s-0 md:border-t md:ps-0">
          {TIMELINE.map((t, i) => (
            <li key={t.year} className="relative flex flex-col gap-2 md:pt-8">
              <span className={`absolute -start-[2.4rem] top-1.5 size-3 rounded-full ring-4 ring-background md:-top-1.5 md:start-0 ${i === TIMELINE.length - 1 ? "bg-foreground" : "bg-stone"}`} aria-hidden />
              <span className="w-fit text-sm font-medium tabular text-muted-foreground" dir="ltr">{t.year}</span>
              <h3 className="text-xl font-semibold">{tx(lang, t.title)}</h3>
              <p className="max-w-[60ch] leading-relaxed text-muted-foreground">{tx(lang, t.text)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-10" aria-labelledby="products">
        <h2 id="products" className="mb-3 text-3xl font-semibold">{tx(lang, { ar: "ما نبنيه", en: "What we build" })}</h2>
        <p className="mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "منتجات موك هب كلها تحت نطاق واحد، ولكل منتج عنوانه. حساب واحد يعمل فيها جميعاً.", en: "Every MockHub product sits under one domain, each at its own address. One account works across all of them." })}</p>
        <ul className="grid border-t md:grid-cols-2">
          {PRODUCTS.map((p) => (
            <li key={p.name.en} className="border-b md:odd:border-e">
              <a href={p.site === "hub" ? p.path : siteUrl(p.site, p.path)} className="group flex min-h-24 items-center gap-4 px-1 py-5 transition-colors hover:bg-paper-muted focus-visible:bg-paper-muted md:px-5">
                <p.Mark className="size-10 shrink-0" aria-hidden />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-semibold group-hover:underline group-hover:underline-offset-4">{tx(lang, p.name)}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{tx(lang, p.line)}</span>
                </span>
                <Go className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* «من يغذّي من»: the whole loop, then the same loop as layers */}
      <section id="loop" className="mx-auto max-w-7xl scroll-mt-20 border-t px-5 py-16 md:px-10" aria-labelledby="loop-title">
        <h2 id="loop-title" className="mb-3 text-3xl font-semibold">{tx(lang, { ar: "من يغذّي من", en: "Who feeds whom" })}</h2>
        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "مثل سلسلة الغذاء: كل حلقة تأخذ من التي قبلها وتعطي التي بعدها. الطالب يدخل من الجامعة، ويخرج متدرباً في شركة، وما تتعلمه الشركة عنه يعود إلى قسمه مقرراً جديداً.", en: "Like a food chain: each link takes from the one before and gives to the next. The student comes in from the university, goes out as a trainee at a company, and what the company learns about them returns to their department as a new course." })}</p>
        <EcoLoop />
      </section>

      <section id="food-web" className="mx-auto max-w-7xl scroll-mt-20 px-5 pb-16 md:px-10" aria-labelledby="food-web-title">
        <h2 id="food-web-title" className="mb-3 text-3xl font-semibold">{tx(lang, { ar: "هرم الغذاء", en: "The food pyramid" })}</h2>
        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "كل طبقة تعيش على التي تحتها. الجامعات تنتج، وسيرة موك هب ووظائف موك هب تنقل، والشركات تستهلك وتُخرج تقييماتها. وفي القمة تحلّل موك هب ما خرج، وتعيده إلى القاعدة غذاءً.", en: "Each layer lives on the one below. Universities produce, MockHub Seerah and MockHub Jobs carry, and companies consume and give back their ratings. At the top, MockHub breaks down what comes out and returns it to the base as food." })}</p>
        <FoodWeb lang={lang} />
      </section>

      <section className="bg-paper-muted">
        <div className="mx-auto grid max-w-7xl grid-cols-3 gap-4 px-5 py-12 md:gap-10 md:px-10 md:py-16">
          {PRINCIPLES.map((p) => (
            <div key={p.title.en} className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold md:text-xl">{tx(lang, p.title)}</h3>
              <p className="text-[0.8125rem] leading-relaxed text-muted-foreground md:text-base">{tx(lang, p.text)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-2 md:px-10">
        <h2 className="text-3xl font-semibold">{tx(lang, { ar: "تواصل معنا", en: "Get in touch" })}</h2>
        <dl className="grid divide-y rounded-3xl border bg-card px-5 py-1 [&>div]:py-3">
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{tx(lang, { ar: "المراسلة", en: "Message" })}</dt><dd><Link href="/contact" className="underline-offset-4 hover:underline">{tx(lang, { ar: "نموذج التواصل", en: "Contact form" })}</Link></dd></div>
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{tx(lang, { ar: "المقر", en: "Office" })}</dt><dd>{tx(lang, { ar: "الرياض، المملكة العربية السعودية", en: "Riyadh, Saudi Arabia" })}</dd></div>
        </dl>
      </section>
    </>
  )
}
