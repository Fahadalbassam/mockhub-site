import Link from "next/link"
import { ArrowLeft, ArrowRight, Building2, BriefcaseBusiness, Database, GraduationCap, HandHeart, Scale, ShieldCheck, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { HubHero } from "@/components/hub/product-stage"
import { HexPromises } from "@/components/brand/hex-promises"
import { ConsultingForm } from "@/components/hub/consulting-form"
import { LifeCycle } from "@/components/ecosystem/life-cycle"
import { langOf } from "@/lib/page"
import { tx, type Lang, type Txt } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"

function Words({ text }: { text: string }) {
  return (
    <span className="settle">
      {text.split(" ").map((w, i) => (
        <span key={i} style={{ animationDelay: `${i * 70}ms` }}>
          {w}
          {" "}
        </span>
      ))}
    </span>
  )
}

const AUDIENCES: { icon: typeof UserRound; title: Txt; line: Txt; cta: Txt; href: string }[] = [
  { icon: UserRound, title: { ar: "الأفراد", en: "Individuals" }, line: { ar: "اعرف قيمتك، وابنِ ملفك، وقدّم على الوظائف المناسبة، وتابع كل طلب.", en: "Know your value, build your profile, apply to the right jobs and follow each application." }, cta: { ar: "ابدأ ملفك", en: "Start your profile" }, href: siteUrl("jobs", "/signin?as=individual") },
  { icon: GraduationCap, title: { ar: "الجامعات", en: "Universities" }, line: { ar: "مؤشرات توظيف الخريجين، والتدريب التعاوني، والتوثيق الأكاديمي في مكان واحد.", en: "Graduate employment figures, co-op and credential verification in one place." }, cta: { ar: "موك هب للجامعات", en: "MockHub for universities" }, href: siteUrl("jobs", "/#universities") },
  { icon: Building2, title: { ar: "الشركات", en: "Companies" }, line: { ar: "انشر الوظائف، وافرز المتقدمين على لوحة واضحة، واعثر على الكفاءات والفرق.", en: "Post jobs, sort applicants on a clear board, and find talent and teams." }, cta: { ar: "أنشئ مساحة منشأتك", en: "Create your company space" }, href: siteUrl("jobs", "/signin?as=company") },
  { icon: BriefcaseBusiness, title: { ar: "المستثمرون", en: "Investors" }, line: { ar: "تعرّف على موك هب ومحفظة الحاضنة، ونبدأ معك باجتماع.", en: "Get to know MockHub and the incubator's portfolio; we start with a meeting." }, cta: { ar: "احجز اجتماعاً", en: "Book a meeting" }, href: "/investors" },
]

const WHY: { icon: typeof ShieldCheck; title: Txt; line: Txt }[] = [
  { icon: ShieldCheck, title: { ar: "بياناتك داخل المملكة", en: "Your data stays in the Kingdom" }, line: { ar: "الملفات والمحادثات والمكالمات تُحفظ وتُعالج داخل المملكة وفق نظام حماية البيانات الشخصية.", en: "Profiles, messages and calls are stored and processed in the Kingdom under the PDPL." } },
  { icon: Database, title: { ar: "أرقام حقيقية", en: "Real numbers" }, line: { ar: "لا رقم يُكتب باليد. كل رقم يظهر بمصدره وتاريخ آخر تحديث.", en: "No figure is typed by hand. Every number shows its source and when it was last updated." } },
  { icon: HandHeart, title: { ar: "الإنسان أولاً", en: "People first" }, line: { ar: "الأدوات الذكية تقترح، والقرار لك ولمن يوظّفك.", en: "Smart tools suggest; the decision stays with you and the people hiring you." } },
  { icon: Scale, title: { ar: "وضوح في كل خطوة", en: "Clear at every step" }, line: { ar: "ترى أين وصل طلبك ولماذا، وتعرف سبب أي قرار.", en: "You see where your application is and why, and the reason behind every decision." } },
]

const TIMELINE: { year: string; text: Txt }[] = [
  { year: "2021", text: { ar: "بدأت موك هب مبادرة صغيرة محتضنة في الرياض", en: "MockHub began as a small incubated initiative in Riyadh" } },
  { year: "2021–2025", text: { ar: "شركة محتضنة تبني منصة التوظيف", en: "An incubated company building the hiring platform" } },
  { year: "2025", text: { ar: "شركة تحتضن المشاريع بنفسها", en: "A company that incubates projects itself" } },
]

function SectionTitle({ lang, title, line }: { lang: Lang; title: Txt; line?: Txt }) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <h2 className="text-[1.85rem] font-semibold leading-tight md:text-4xl">{tx(lang, title)}</h2>
      {line && <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, line)}</p>}
    </div>
  )
}

export default async function HubHome({ params }: PageProps<"/[lang]/hub">) {
  const lang = await langOf(params)
  const Go = lang === "ar" ? ArrowLeft : ArrowRight
  return (
    <>
      {/* Hero: full width, the sky edge to edge; heading at the start side, the product towers at the end side */}
      <section id="products" className="relative -mt-20 scroll-mt-4 overflow-hidden border-b bg-[var(--hero-sky)] pt-20 lg:min-h-[min(calc(100svh),62.5vw)]">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-10 md:px-10 md:pt-16 lg:flex lg:min-h-[calc(min(100svh,62.5vw)-5rem)] lg:items-center lg:pb-16">
          <HubHero>
            <div className="flex max-w-2xl flex-col gap-6">
              <h1 className="text-[2.4rem] font-semibold leading-[1.15] md:text-6xl">
                <Words text={tx(lang, { ar: "للعمل والمواهب والنمو، في مكان واحد", en: "For work, talent and growth, in one place" })} />
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
                {tx(lang, { ar: "تربط موك هب الأفراد والجامعات والشركات والمستثمرين، ببيانات تبقى داخل المملكة.", en: "MockHub connects individuals, universities, companies and investors, with data that stays in the Kingdom." })}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button render={<a href={siteUrl("hub", "/signin")} />} className="h-13 flex-1 rounded-full px-7 text-base sm:flex-none">{tx(lang, { ar: "أنشئ حسابك", en: "Create your account" })}</Button>
                <Button render={<Link href="/investors" />} variant="outline" className="h-13 flex-1 rounded-full border-foreground bg-transparent px-7 text-base sm:flex-none">
                  {tx(lang, { ar: "المستثمرون", en: "Investors" })}
                </Button>
              </div>
            </div>
          </HubHero>
        </div>
      </section>

      {/* Audiences */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10">
        <SectionTitle lang={lang} title={{ ar: "لمن موك هب؟", en: "Who is MockHub for?" }} line={{ ar: "أربع فئات، ومنصة واحدة تجمعها.", en: "Four groups, one platform that brings them together." }} />
        <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border lg:grid-cols-4">
          {AUDIENCES.map((a) => (
            <a key={a.title.en} href={a.href} className="group flex flex-col gap-2.5 bg-card p-4 transition-colors hover:bg-muted sm:gap-4 sm:p-6 md:p-7">
              <a.icon className="size-6 text-ink-soft" aria-hidden />
              <h3 className="text-base font-semibold sm:text-xl">{tx(lang, a.title)}</h3>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground sm:text-base">{tx(lang, a.line)}</p>
              <span className="flex items-center gap-1.5 text-sm font-medium sm:text-base">
                {tx(lang, a.cta)} <Go className="size-4 transition-transform group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* One account, three products (hexagon promises) */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:px-10 lg:grid-cols-2">
        <SectionTitle lang={lang} title={{ ar: "حساب واحد لكل منتجات موك هب", en: "One account for every MockHub product" }} line={{ ar: "تسجّل مرة واحدة، فيتبعك ملفك من الوظائف إلى سيرة إلى الحاضنة.", en: "Sign in once and your profile follows you from Jobs to Seerah to the Incubator." }} />
        <HexPromises
          className="mx-auto max-w-md"
          label={tx(lang, { ar: "الوظائف، سيرة، الحاضنة", en: "Jobs, Seerah, Incubator" })}
          items={[
            { title: tx(lang, { ar: "الوظائف", en: "Jobs" }), line: tx(lang, { ar: "والتدريب التعاوني", en: "and co-op" }), href: siteUrl("jobs", "/") },
            { title: tx(lang, { ar: "سيرة", en: "Seerah" }), line: tx(lang, { ar: "البطاقة والستاند", en: "card and stand" }), href: siteUrl("seerah", "/") },
            { title: tx(lang, { ar: "الحاضنة", en: "Incubator" }), line: tx(lang, { ar: "الأفكار والشركات", en: "ideas and startups" }), href: siteUrl("incubator", "/") },
          ]}
        />
      </section>

      {/* The life cycle: one class a year round the loop */}
      <section id="life-cycle" className="mx-auto flex max-w-7xl scroll-mt-24 flex-col gap-10 border-t px-5 py-20 md:px-10">
        <SectionTitle lang={lang} title={{ ar: "دورة حياة موك هب", en: "The MockHub life cycle" }} line={{ ar: "كل سنة تدور دفعة الحلقة نفسها: الجامعة، الطالب، الشركة، المدينة، ثم يعود ما تعلّمناه إلى الجامعة. وكل دورة تبدأ أعلى من التي قبلها.", en: "Each year a class goes round the same loop: university, student, company, city, and what we learn goes back to the university. Each lap starts higher than the last." }} />
        <LifeCycle />
      </section>

      {/* Why MockHub */}
      <section className="bg-paper-muted">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-10 lg:grid-cols-[1fr_1.4fr]">
          <SectionTitle lang={lang} title={{ ar: "لماذا موك هب؟", en: "Why MockHub?" }} line={{ ar: "بديل محلي لمنصات التوظيف العالمية، يعرف السوق السعودي ويحفظ بيانات أهله.", en: "A local alternative to global hiring platforms that knows the Saudi market and keeps its people's data at home." }} />
          <div className="grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-8">
            {WHY.map((w) => (
              <div key={w.title.en} className="flex flex-col gap-2.5">
                <w.icon className="size-6" aria-hidden />
                <h3 className="text-base font-semibold sm:text-lg">{tx(lang, w.title)}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{tx(lang, w.line)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consulting */}
      <section id="consulting" className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-5 py-20 md:px-10 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-6">
          <SectionTitle lang={lang} title={{ ar: "الاستشارات", en: "Consulting" }} line={{ ar: "فريق موك هب معك على الأرض: نبني خطة التوظيف، ونجهز فرق العمل، وننظم معارض التوظيف مع الجامعات.", en: "MockHub's team on the ground: we build your hiring plan, set up teams and run career fairs with universities." }} />
          <ul className="flex flex-col gap-3 text-[0.95rem]">
            {[
              { ar: "تحليل احتياج التوظيف بناءً على مؤشرات السوق", en: "Hiring needs analysis based on market indicators" },
              { ar: "برامج تدريب تعاوني مع الجامعات الشريكة", en: "Co-op programmes with partner universities" },
              { ar: "معارض توظيف بستاندات موك هب", en: "Career fairs with MockHub Stands" },
            ].map((x) => (
              <li key={x.en} className="flex items-center gap-3"><span className="size-1.5 rounded-full bg-foreground" aria-hidden />{tx(lang, x)}</li>
            ))}
          </ul>
        </div>
        <ConsultingForm />
      </section>

      {/* About teaser */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary p-6 text-primary-foreground sm:p-8 md:p-12">
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:items-end">
            <div className="flex flex-col gap-4">
              <h2 className="text-3xl font-semibold leading-tight md:text-4xl">{tx(lang, { ar: "من الرياض، خطوة بخطوة", en: "From Riyadh, step by step" })}</h2>
              <p className="text-lg leading-relaxed opacity-80">{tx(lang, { ar: "بدأت موك هب مبادرة محتضنة، وأصبحت اليوم شركة تحتضن المشاريع.", en: "MockHub began as an incubated initiative and is now a company that incubates projects." })}</p>
              <Link href="/about" className="flex min-h-11 w-fit items-center gap-2 font-medium underline-offset-4 hover:underline">
                {tx(lang, { ar: "قصة موك هب", en: "MockHub's story" })} <Go className="size-4" />
              </Link>
            </div>
            <ol className="grid grid-cols-3 gap-3 sm:gap-6">
              {TIMELINE.map((t) => (
                <li key={t.year} className="flex flex-col gap-2 border-t border-current/25 pt-4">
                  <span className="text-[0.9375rem] font-semibold tabular sm:text-xl" dir="ltr">{t.year}</span>
                  <span className="text-[0.8125rem] leading-relaxed opacity-80 sm:text-base">{tx(lang, t.text)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Closing role picker */}
      {/* The honeycomb runs down into the footer (the section pulls the footer's top margin in) and fades in from the top. */}
      <section className="relative -mb-24 overflow-hidden pb-24">
        {/* Same grid as the footer's hexagons (centred, 42px above the footer's top edge), so the lines run straight into its cells. Still, so they stay aligned. */}
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full opacity-80 [mask-image:linear-gradient(to_bottom,transparent,black_40%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent,black_40%)]">
          <svg x="50%" y="100%" overflow="visible">
            <defs>
              <pattern id="closing-hex" width="60" height="128" patternUnits="userSpaceOnUse" patternTransform="translate(0 -42)">
                <polygon points="30,0 60,16 60,64 30,80 0,64 0,16" fill="none" stroke="var(--pattern)" strokeWidth="2" />
                <polygon points="60,64 90,80 90,128 60,144 30,128 30,80" fill="none" stroke="var(--pattern)" strokeWidth="2" />
                <polygon points="0,64 30,80 30,128 0,144 -30,128 -30,80" fill="none" stroke="var(--pattern)" strokeWidth="2" />
                <polygon points="60,-64 90,-48 90,0 60,16 30,0 30,-48" fill="none" stroke="var(--pattern)" strokeWidth="2" />
              </pattern>
            </defs>
            <rect x="-4000" y="-4000" width="8000" height="4000" fill="url(#closing-hex)" />
          </svg>
        </svg>
        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-8 px-5 py-24 text-center md:px-10">
          <h2 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "من أين تبدأ؟", en: "Where do you start?" })}</h2>
          <div className="grid w-full max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
            {AUDIENCES.map((a) => (
              <a key={a.title.en} href={a.href} className="flex min-h-24 flex-col items-center justify-center gap-2.5 rounded-2xl border bg-background px-3 py-4 transition-colors hover:border-foreground">
                <a.icon className="size-6" aria-hidden />
                <span className="font-medium">{tx(lang, { ar: `أنا ${["فرد", "جامعة", "منشأة", "مستثمر"][AUDIENCES.indexOf(a)]}`, en: ["I'm an individual", "I'm a university", "I'm a company", "I'm an investor"][AUDIENCES.indexOf(a)] })}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
