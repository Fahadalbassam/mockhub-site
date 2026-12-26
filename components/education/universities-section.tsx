import Link from "next/link"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { HexPromises } from "@/components/brand/hex-promises"
import { ImpactPath, HexNumber } from "@/components/education/impact-path"
import { NearJoinForm, NearValueCard } from "@/components/education/lazy-education"
import { OneStep } from "@/components/ecosystem/one-step"
import { ThreeViews } from "@/components/ecosystem/three-views"
import { PublicWindows } from "@/components/education/public-windows"
import { UniversityLink, WalkthroughButton } from "@/components/education/universities-client"
import { DEPARTMENT_NEED, FRAMEWORKS, QUICK_DEFAULT, quickValue, researchById, RESEARCH_TYPES, THEMES, VISION_2030_TARGET_LINE } from "@/lib/data/education"
import { periodData, VISION_2030_TARGET } from "@/lib/data"
import { num, sar, tx, type Lang, type Txt } from "@/lib/i18n"

/*
 * «للجامعات» on Jobs home (id="universities"): what was the hub's /universities page, moved here so
 * Jobs home is the one main page for people and universities. The hub's /universities redirects here.
 */

function Title({ lang, title, line, id }: { lang: Lang; title: Txt; line?: Txt; id?: string }) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <h2 id={id} className="text-[1.85rem] font-semibold leading-tight md:text-4xl">{tx(lang, title)}</h2>
      {line && <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, line)}</p>}
    </div>
  )
}

/** Where each theme opens in the university portal. */
const THEME_PATHS: Record<string, string> = {
  need: "/university/departments/d2",
  kpis: "/university",
  value: "/university#graduates-value",
  research: "/university/campaigns/cp13",
  incubation: "/university/incubator?tab=plan",
  companies: "/university/incubator",
}

/** A small live preview of each theme's real screen. */
function Preview({ id, lang }: { id: string; lang: Lang }) {
  const box = "flex w-full flex-col gap-2 rounded-2xl border bg-background p-3.5 text-sm"
  if (id === "need") {
    const need = DEPARTMENT_NEED.d2
    const max = need.roles[0].n
    return (
      <div className={box}>
        {need.roles.slice(0, 3).map((r, i) => (
          <div key={r.role.en} className="flex flex-col gap-1">
            <span className="flex justify-between gap-2"><span>{tx(lang, r.role)}</span><span className="tabular text-muted-foreground">{i === 0 ? tx(lang, { ar: `${r.n} إعلاناً`, en: `${r.n} adverts` }) : num(lang, r.n)}</span></span>
            <span className="h-1.5 rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground" style={{ width: `${(r.n / max) * 100}%` }} /></span>
          </div>
        ))}
      </div>
    )
  }
  if (id === "kpis") {
    const p = periodData("2026")
    const gap = VISION_2030_TARGET - p.rate
    return (
      <div className={box}>
        <span className="text-3xl font-semibold tabular">{p.rate}%</span>
        <span className="text-muted-foreground">{tx(lang, { ar: "نسبة التوظيف · دفعة 2026", en: "Employment rate · class of 2026" })}</span>
        <span className="text-xs text-muted-foreground">{tx(lang, VISION_2030_TARGET_LINE(gap))}</span>
      </div>
    )
  }
  if (id === "value") {
    const v = quickValue(QUICK_DEFAULT)
    return (
      <div className={box}>
        <span className="text-muted-foreground">{tx(lang, { ar: "القيمة المقدّرة شهرياً", en: "Estimated monthly value" })}</span>
        <span className="text-2xl font-semibold tabular">{sar(lang, v.value)}</span>
        <span className="grid grid-cols-5 gap-1" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 rounded-full ${i === v.tier ? "bg-foreground" : "bg-muted"}`} />)}</span>
      </div>
    )
  }
  if (id === "research") {
    const r = researchById("cp13")!
    return (
      <div className={box}>
        <span className="line-clamp-2 font-medium leading-snug">{tx(lang, r.title)}</span>
        <span className="flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-full bg-muted px-2 py-0.5">TRL {r.trl}</span>
          <span className="rounded-full bg-muted px-2 py-0.5">{tx(lang, RESEARCH_TYPES[r.type])}</span>
        </span>
        <span className="text-xs text-muted-foreground tabular">{tx(lang, { ar: `${num(lang, r.views)} مشاهدة · ${r.enquiries} استفساراً`, en: `${num(lang, r.views)} views · ${r.enquiries} enquiries` })}</span>
      </div>
    )
  }
  if (id === "incubation") {
    return (
      <div className={box}>
        {FRAMEWORKS.map((f) => {
          const done = f.steps.filter((s) => s.state === "done").length
          return (
            <div key={f.id} className="flex flex-col gap-1">
              <span className="flex justify-between"><span>{tx(lang, f.id === "planning" ? { ar: "التخطيط", en: "Planning" } : { ar: "التنفيذ", en: "Execution" })}</span><span className="tabular text-muted-foreground">{tx(lang, { ar: `${done} من ${f.steps.length} خطوات`, en: `${done} of ${f.steps.length} steps` })}</span></span>
              <span className="grid grid-cols-4 gap-1" aria-hidden>{f.steps.map((s) => <span key={s.id} className={`h-1.5 rounded-full ${s.state === "done" ? "bg-foreground" : s.state === "doing" ? "bg-stone" : "bg-muted"}`} />)}</span>
            </div>
          )
        })}
      </div>
    )
  }
  return (
    <div className={`${box} flex-row flex-wrap`}>
      {[{ ar: "مخرجات معرفية", en: "Knowledge outputs" }, { ar: "مخرجات تطبيقية", en: "Application outputs" }, { ar: "شركة منبثقة من بحث", en: "Research spin-off" }].map((x) => (
        <span key={x.en} className="rounded-full border px-2.5 py-1 text-xs">{tx(lang, x)}</span>
      ))}
    </div>
  )
}

export function UniversitiesSection({ lang }: { lang: Lang }) {
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <div id="universities" className="scroll-mt-20 border-t">
      {/* 1. The section's own opening: who it's for and the two ways in */}
      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-4 pt-20 md:px-10">
        <span className="text-sm text-muted-foreground">{tx(lang, { ar: "للجامعات والجهات التعليمية", en: "For universities and educational institutions" })}</span>
        <h2 className="max-w-3xl text-[2.2rem] font-semibold leading-[1.15] md:text-[3rem]">{tx(lang, { ar: "مؤشرات تقيس الاحتياج، وأبحاث تتحول إلى شركات ووظائف", en: "Indicators that measure need, and research that becomes companies and jobs" })}</h2>
        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "برنامج الشراكة مع الجامعات: تعرف الجامعة احتياج السوق الفعلي، ويعرف خريجها قيمته، ويصل بحثها إلى السوق.", en: "The partnership programme for universities: the university knows the market's actual need, its graduates know their value, and its research reaches the market." })}</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button render={<a href="#join" />} className="h-13 flex-1 rounded-full px-5 text-base sm:flex-none sm:px-7">{tx(lang, { ar: "سجّل اهتمام جامعتك", en: "Register your university's interest" })}</Button>
          <WalkthroughButton className="flex-1 sm:flex-none" />
        </div>
      </section>

        {/* 2. The gap */}
        <section className="bg-paper-muted">
          <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-20 md:px-10">
            <Title lang={lang} title={{ ar: "فجوة بين سوقين", en: "A gap between two markets" }} line={{ ar: "الجامعة تُخرّج المعرفة، وصاحب العمل يطلب الكفاءة.", en: "The university graduates knowledge; the employer asks for capability." }} />
            <div className="grid grid-cols-2 gap-3 md:gap-5">
              {[
                { title: { ar: "السوق الأكاديمي", en: "The academic market" }, items: [{ ar: "خطط دراسية ومقررات", en: "Study plans and courses" }, { ar: "أبحاث ورسائل علمية", en: "Research and theses" }, { ar: "شهادات وتصنيف جامعي", en: "Degrees and university ranking" }], tone: "bg-card" },
                { title: { ar: "السوق المهني", en: "The professional market" }, items: [{ ar: "مهارات مطلوبة فعلاً", en: "Skills actually in demand" }, { ar: "خبرة وإنجازات قابلة للقياس", en: "Measurable experience and achievements" }, { ar: "رواتب وقيمة سوقية", en: "Salaries and market value" }], tone: "bg-primary text-primary-foreground" },
              ].map((c) => (
                <div key={c.title.en} className={`flex flex-col gap-4 rounded-3xl p-5 md:p-8 ${c.tone}`}>
                  <h3 className="text-lg font-semibold md:text-2xl">{tx(lang, c.title)}</h3>
                  <ul className="flex flex-col gap-2.5 text-[0.95rem] md:text-lg">
                    {c.items.map((i) => <li key={i.en} className="flex items-start gap-2.5"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-current opacity-70" />{tx(lang, i)}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl border bg-border">
              {[
                { t: { ar: "نتيجة الفجوة", en: "What the gap causes" }, d: { ar: "خريج لا يعرف قيمته، ومقرر لا يعكس الطلب، وبحث لا يصل إلى السوق.", en: "Graduates who don't know their value, courses that don't reflect demand, and research that never reaches the market." } },
                { t: { ar: "كيف نسدّها", en: "How we close it" }, d: { ar: "مؤشرات أداء ترصد الاحتياج، وقيمة سوقية تُعرّف الخريج، واحتضان يحوّل البحث إلى شركة.", en: "Indicators that track need, a market value that informs graduates, and incubation that turns research into companies." } },
                { t: { ar: "ما تكسبه الجامعة", en: "What the university gains" }, d: { ar: "مخرجات أقرب للسوق، وتقييم أعلى، وتصنيف أقوى.", en: "Outcomes closer to the market, a higher rating and a stronger ranking." } },
              ].map((r) => (
                <div key={r.t.en} className="flex flex-col gap-2 bg-card p-3.5 md:p-6">
                  <dt className="text-sm font-semibold md:text-base">{tx(lang, r.t)}</dt>
                  <dd className="text-[0.8125rem] leading-relaxed text-muted-foreground md:text-base">{tx(lang, r.d)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 2b. «خطوة واحدة تنفع الثلاثة»: one step, three gains */}
        <section id="one-step" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-10 px-5 pt-20 md:px-10">
          <Title lang={lang} title={{ ar: "خطوة واحدة تنفع الثلاثة", en: "One step, three gains" }} line={{ ar: "كل ما يحدث على المنصة يفيد الجامعة والطالب والشركة معاً.", en: "Everything that happens on the platform helps the university, the student and the company at once." }} />
          <OneStep />
        </section>

        {/* 3. Vision and mission */}
        <section className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 py-16 md:gap-14 md:px-10 md:py-20">
          {[
            { t: { ar: "رؤيتنا", en: "Our vision" }, d: { ar: "سوق عمل تتكامل فيه الجامعة مع المهنة، فيدخل الخريج السوق وهو يعرف قيمته الفعلية، وتُثمر أبحاث الجامعة شركات ووظائف.", en: "A labour market where the university and the profession work as one: graduates enter it knowing their real value, and the university's research bears companies and jobs." } },
            { t: { ar: "رسالتنا", en: "Our mission" }, d: { ar: "نسدّ الفجوة بين السوق الأكاديمي والسوق المهني بمنصة تقيس الاحتياج، وتؤهل الباحثين عن عمل، وتحتضن الأبحاث والشركات الناشئة داخل الجامعة.", en: "We close the gap between the academic and professional markets with one platform that measures need, prepares job seekers, and incubates research and startups inside the university." } },
          ].map((x) => (
            <div key={x.t.en} className="flex flex-col gap-2.5 border-t pt-5 md:gap-3 md:pt-6">
              <h2 className="text-xl font-semibold md:text-2xl">{tx(lang, x.t)}</h2>
              <p className="text-sm leading-relaxed text-ink-soft md:text-lg">{tx(lang, x.d)}</p>
            </div>
          ))}
        </section>

        {/* 4. Three pillars */}
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-20 md:px-10 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <Title lang={lang} title={{ ar: "ثلاث ركائز نعمل عليها مع الجامعة", en: "Three pillars we work on with the university" }} />
            <ul className="flex flex-col gap-4">
              {[
                { t: { ar: "نقيس", en: "Measure" }, d: { ar: "الاحتياج الفعلي للسوق بمؤشرات أداء، لا بالتقدير.", en: "actual market need with indicators, not estimates." } },
                { t: { ar: "نؤهّل", en: "Prepare" }, d: { ar: "الباحث عن عمل ليعرف قيمته السوقية قبل أن يفاوض.", en: "job seekers to know their market value before they negotiate." } },
                { t: { ar: "نحتضن", en: "Incubate" }, d: { ar: "البحث والشركة الناشئة حتى تصبحا علامة تجارية.", en: "research and startups until they become brands." } },
              ].map((p) => (
                <li key={p.t.en} className="text-lg leading-relaxed"><span className="font-semibold">{tx(lang, p.t)}</span> <span className="text-ink-soft">{tx(lang, p.d)}</span></li>
              ))}
            </ul>
          </div>
          <HexPromises
            className="mx-auto max-w-md"
            label={tx(lang, { ar: "نقيس، نؤهّل، نحتضن", en: "Measure, prepare, incubate" })}
            items={[
              { title: tx(lang, { ar: "نقيس", en: "Measure" }), line: tx(lang, { ar: "الاحتياج بالمؤشرات", en: "need, with indicators" }) },
              { title: tx(lang, { ar: "نؤهّل", en: "Prepare" }), line: tx(lang, { ar: "ليعرف قيمته", en: "to know their value" }) },
              { title: tx(lang, { ar: "نحتضن", en: "Incubate" }), line: tx(lang, { ar: "حتى العلامة التجارية", en: "until it's a brand" }) },
            ]}
          />
        </section>

        {/* 5. Six themes, in order */}
        <section className="mx-auto flex max-w-7xl flex-col gap-10 px-5 pb-20 md:px-10">
          <Title lang={lang} title={{ ar: "ستة محاور بالترتيب", en: "Six themes, in order" }} line={{ ar: "من معرفة احتياج السوق إلى بناء شركات تحمل رؤية الجامعة. تفتح كل صفحة منها لمكتب الجامعة بعد الانضمام.", en: "From knowing what the market needs to building companies that carry the university's vision. Each opens for the university office once it joins." }} />
          <ol className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-0 md:divide-y md:overflow-hidden md:rounded-3xl md:border md:bg-card">
            {THEMES.map((th, i) => (
              <li key={th.id}>
                <UniversityLink path={THEME_PATHS[th.id]} className="group flex h-full flex-col gap-3 rounded-3xl border bg-card p-4 transition-colors hover:bg-muted md:grid md:grid-cols-[auto_1.3fr_1fr_auto] md:items-center md:gap-8 md:rounded-none md:border-0 md:p-6">
                  <span className="text-2xl font-semibold tabular text-muted-foreground md:text-3xl">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex flex-col gap-1.5">
                    <span className="font-semibold leading-snug md:text-xl">{tx(lang, th.title)}</span>
                    <span className="hidden leading-relaxed text-ink-soft md:block">{tx(lang, th.line)}</span>
                    <span className="hidden text-sm leading-relaxed text-muted-foreground md:block">{tx(lang, { ar: "لماذا سوينا ذلك؟ ", en: "Why we built it: " })}{tx(lang, th.why)}</span>
                  </span>
                  <span className="hidden md:flex"><Preview id={th.id} lang={lang} /></span>
                  <Go className="mt-auto size-5 text-muted-foreground transition-transform group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5 md:mt-0" aria-hidden />
                </UniversityLink>
              </li>
            ))}
          </ol>
        </section>

        {/* 6. Impact path */}
        <section className="bg-paper-muted">
          <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-20 md:px-10">
            <Title lang={lang} title={{ ar: "مسار الأثر", en: "The impact path" }} line={{ ar: "سبع مراحل متصلة، من الجامعة إلى أثر اقتصادي مستدام.", en: "Seven connected stages, from the university to sustainable economic impact." }} />
            <ImpactPath lang={lang} />
          </div>
        </section>

        {/* 7. Graduates' value: the university's angle on market value (the people's preview sits higher on Jobs home) */}
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 md:px-10 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <Title lang={lang} title={{ ar: "خريجوك يعرفون قيمتهم قبل أن يفاوضوا", en: "Your graduates know their value before they negotiate" }} line={{ ar: "يجيب الخريج عن أربعة أسئلة فيعرف قيمته التقديرية وشريحته في السوق، ويربطها بجامعته متى شاء، فترى الجامعة قيمة خريجيها مجتمعة.", en: "A graduate answers four questions to see their estimated value and tier, and links it to their university whenever they like, so the university sees its graduates' value as a whole." }} />
            <ul className="flex flex-col gap-2.5 text-ink-soft">
              {[{ ar: "الدرجة العلمية وسنوات الخبرة والشهادات وتصنيف الجامعة", en: "Degree, years of experience, certificates and university ranking" }, { ar: "نطاق عادل وخمس شرائح من مبتدئ إلى نخبة", en: "A fair range and five tiers from beginner to elite" }, { ar: "بلا تسجيل، وتربطه بجامعتك متى شئت", en: "No sign-up, and you link it to your university whenever you like" }].map((x) => (
                <li key={x.en} className="flex items-start gap-2.5"><Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />{tx(lang, x)}</li>
              ))}
            </ul>
            <Button render={<Link href="/market-value" />} className="h-13 w-full rounded-full px-7 text-base sm:w-fit">
              {tx(lang, { ar: "احسب قيمتك", en: "Work out your value" })} <Go className="size-4" />
            </Button>
          </div>
          <NearValueCard answers={QUICK_DEFAULT} headingLevel="h3" />
        </section>

        {/* 8. Three portals */}
        <section className="mx-auto flex max-w-7xl flex-col gap-10 px-5 pb-20 md:px-10">
          <Title lang={lang} title={{ ar: "ما تقدمه المنصة للجامعة", en: "What the platform gives the university" }} line={{ ar: "ثلاث بوابات في صفحة واحدة، مرتبة بحسب الأثر.", en: "Three portals on one page, ordered by impact." }} />
          <ol className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
            {[
              { t: { ar: "تسويق هوية الجامعة", en: "Marketing the university's identity" }, d: { ar: "حملات للرسائل العلمية والابتكارات بشعار الجامعة، لجذب المستثمرين والشركات.", en: "Campaigns for theses and innovations under the university's logo, to attract investors and companies." }, l: { ar: "الحملات والبطاقات", en: "Campaigns" }, p: "/university/campaigns" },
              { t: { ar: "حاضنة المنشآت", en: "Company incubator" }, d: { ar: "الشركات المتخرجة ومنتجاتها، مربوطة بالمعايير والمناهج الدراسية.", en: "Graduated companies and their products, tied to standards and curricula." }, l: { ar: "الشركات المتخرجة", en: "Graduated companies" }, p: "/university/incubator" },
              { t: { ar: "التدريب التعاوني", en: "Co-op training" }, d: { ar: "متابعة الطلاب المتدربين وجهات التدريب، وربطها بتخصصاتهم.", en: "Follow trainee students and training organisations, tied to their majors." }, l: { ar: "بوابة التدريب", en: "Training portal" }, p: "/university/coop" },
            ].map((c, i) => (
              <li key={c.t.en} className="w-[78%] shrink-0 snap-start md:w-auto">
                <UniversityLink path={c.p} className="group flex h-full flex-col gap-3 rounded-3xl border bg-card p-5 transition-colors hover:border-stone md:p-7">
                  <span className="flex items-center gap-3"><HexNumber n={i + 1} className="h-12 w-10" /><span className="text-sm text-muted-foreground">{tx(lang, { ar: `بوابة ${i + 1}`, en: `Portal ${i + 1}` })}</span></span>
                  <span className="text-lg font-semibold">{tx(lang, c.t)}</span>
                  <span className="flex-1 leading-relaxed text-ink-soft">{tx(lang, c.d)}</span>
                  <span className="flex items-center gap-1.5 font-medium">{tx(lang, c.l)} <Go className="size-4" aria-hidden /></span>
                </UniversityLink>
              </li>
            ))}
          </ol>
        </section>

        {/* 8a. «سجل واحد، ثلاث شاشات»: one co-op rating seen by the company, the university and the student */}
        <section id="three-views" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-10 px-5 pb-20 md:px-10">
          <Title lang={lang} title={{ ar: "سجل واحد، ثلاث شاشات", en: "One record, three screens" }} line={{ ar: "حين يقيّم المشرف متدرباً لا يُكتب شيء مرتين. كل جهة ترى ما يخصها فقط.", en: "When a supervisor rates a trainee, nothing is written twice. Each side sees only its own part." }} />
          <ThreeViews lang={lang} />
        </section>

        {/* 8b. «نوافذ التميز»: the public window onto campaigns, academic updates and incubated companies */}
        <section className="mx-auto flex max-w-7xl flex-col gap-10 px-5 pb-20 md:px-10">
          <Title lang={lang} title={{ ar: "نوافذ التميز", en: "Windows of excellence" }} line={{ ar: "ما تنشره الجامعات على موك هب: حملات الأبحاث، وتحديثاتها الأكاديمية، وشركاتها المحتضنة.", en: "What universities publish on MockHub: research campaigns, academic updates and incubated companies." }} />
          <PublicWindows lang={lang} />
        </section>

        {/* 9. The future, and the join form */}
        <section className="bg-paper-muted">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-10 lg:grid-cols-2 lg:items-start">
            <div className="flex flex-col gap-8">
              <h2 className="text-6xl font-semibold leading-none md:text-8xl">{tx(lang, { ar: "المستقبل", en: "The future" })}</h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-4">
                {[
                  { ar: "جامعة تقيس أثرها بالأرقام.", en: "A university that measures its impact in numbers." },
                  { ar: "أبحاث تتحول إلى شركات وعلامات تجارية.", en: "Research that becomes companies and brands." },
                  { ar: "مناهج تُبنى على الاحتياج الفعلي للسوق.", en: "Curricula built on the market's actual need." },
                  { ar: "خريج يدخل السوق وهو يعرف قيمته.", en: "A graduate who enters the market knowing their value." },
                ].map((x) => <li key={x.en} className="border-t border-foreground/20 pt-3 text-[0.9375rem] leading-relaxed sm:text-lg">{tx(lang, x)}</li>)}
              </ul>
              <p className="text-xl font-medium leading-relaxed">{tx(lang, { ar: "حاضنة موك هب الرقمية: حيث تلتقي الجامعة بمستقبلها.", en: "MockHub Digital Incubator: where the university meets its future." })}</p>
            </div>
            <NearJoinForm />
          </div>
        </section>
    </div>
  )
}
