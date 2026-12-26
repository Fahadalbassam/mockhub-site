import Link from "next/link"
import type { Metadata } from "next"
import { Check, Eye, FileText, Nfc, Phone, ShieldCheck, UserRound, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SeerahHeroCard } from "@/components/seerah/hero-card"
import { MockHubStand } from "@/components/seerah/mockhub-stand"
import { SeerahLayers } from "@/components/ecosystem/seerah-layers"
import { WalletPass, WalletPhone } from "@/components/ecosystem/wallet-pass"
import { siteUrl } from "@/lib/sites"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "سيرة موك هب" }

export default async function SeerahHome({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <section id="card" className="relative overflow-hidden">
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 md:px-8 lg:grid-cols-2 lg:py-24">
          <div className="flex flex-col gap-6">
            <h1 className="text-[2.4rem] font-semibold leading-[1.15] md:text-[3.4rem]">{tx(lang, { ar: "سيرتك في بطاقة، تُقرأ بلمسة", en: "Your career on a card, read with a tap" })}</h1>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "بطاقة ذكية للباحثين عن عمل تحمل سيرتك الذاتية كاملة وتقدّمك باحترافية في أي مكان. قرّبها من ستاند موك هب فيقرأها نظام وظائف موك هب فوراً ويعرض ملفك المهني في ثوانٍ.", en: "A smart card for job seekers that carries your whole CV and presents you professionally anywhere. Bring it close to a MockHub Stand and MockHub Jobs reads it at once and shows your profile in seconds." })}</p>
            <div className="flex flex-wrap gap-3">
              <Button render={<Link href="/order" />} className="h-12 rounded-full px-7">{tx(lang, { ar: "اطلب بطاقتك", en: "Order your card" })}</Button>
              <Button render={<Link href="/stand" />} variant="outline" className="h-12 rounded-full px-7">{tx(lang, { ar: "ستاند موك هب", en: "The MockHub Stand" })}</Button>
            </div>
          </div>
          <SeerahHeroCard className="py-6" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <h2 className="mb-8 text-3xl font-semibold">{tx(lang, { ar: "مميزات البطاقة", en: "What the card gives you" })}</h2>
        <ol className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {[
            { ar: "سيرة ذاتية كاملة دائماً بيدك", en: "Your whole CV, always in your hand" },
            { ar: "تقديم فوري واحترافي بلا ورق ولا جوال", en: "Instant, professional applying, without paper or your phone" },
            { ar: "مرتبطة مباشرة بنظام وظائف موك هب", en: "Linked straight to MockHub Jobs" },
            { ar: "سهلة الاستخدام لكل باحث عن عمل", en: "Easy for every job seeker to use" },
          ].map((x, i) => (
            <li key={x.en} className="flex flex-col gap-2 rounded-2xl border bg-card p-4 md:gap-4 md:rounded-3xl md:p-6">
              <span className="text-sm font-semibold tabular text-muted-foreground" dir="ltr">0{i + 1}</span>
              <span className="text-base font-semibold leading-snug md:text-lg">{tx(lang, x)}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* «لمسة واحدة بدل الورق»: the printed card, pulled apart */}
      <section id="layers" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 md:px-8 md:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <SeerahLayers className="order-2 lg:order-1" />
          <div className="order-1 flex flex-col gap-6 lg:order-2">
            <div className="flex flex-col gap-3">
              <h2 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "لمسة واحدة بدل الورق", en: "One tap instead of paper" })}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "بطاقة تُطبع باسمك وتصل إلى مدينتك. تلمس بها ستاند موك هب في جناح الشركة، فيصل ملفك موثّقاً إلى قائمة المتقدمين.", en: "A card printed with your name and delivered to your city. Tap it on the MockHub Stand at a company's booth, and your verified profile reaches their applicant list." })}</p>
            </div>
            <ol className="flex flex-col gap-5 border-t pt-6">
              {[
                { t: { ar: "تطلبها وتفعّلها", en: "Order and activate it" }, l: { ar: "تختار ما تفتحه بطاقتك:", en: "Choose what your card opens:" }, extra: (<span className="flex flex-wrap gap-1.5 pt-1">{[{ ar: "ملفي المهني", en: "My profile" }, { ar: "سيرتي الذاتية", en: "My CV" }, { ar: "طريقة التواصل", en: "How to reach me" }].map((c, k) => <span key={c.en} className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs ${k === 0 ? "bg-[#E1E4EC] text-[#2A3349] dark:bg-[#3A4560]/50 dark:text-[#D5DAE8]" : "bg-sand-soft text-ink-soft"}`}>{tx(lang, c)}</span>)}</span>) },
                { t: { ar: "تلمس بها", en: "Tap it" }, l: { ar: "ستاند موك هب في المعرض، أو هاتف أي شخص.", en: "On a MockHub Stand at the fair, or anyone's phone." } },
                { t: { ar: "تصل إلى الشركة", en: "It reaches the company" }, l: { ar: "مع مصدرها وتوثيق جامعتك: «التقيناه في يوم المهنة · طالب موثّق».", en: "With where it came from and your university's check: “Met at the careers day · verified student”." } },
              ].map((x, i) => (
                <li key={x.t.en} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold tabular text-background">{i + 1}</span>
                  <span className="flex flex-col gap-0.5"><span className="font-semibold">{tx(lang, x.t)}</span><span className="text-muted-foreground">{tx(lang, x.l)}</span>{x.extra}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h2 className="text-3xl font-semibold">{tx(lang, { ar: "لماذا سيرة موك هب؟", en: "Why MockHub Seerah?" })}</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "لأن الباحث عن عمل يستحق أداة تليق بطموحه. سيرة موك هب لا تحمل بياناتك فحسب، بل تحمل صورتك المهنية كاملة وتقدّمك بالشكل الذي يستحقه جهدك.", en: "Because a job seeker deserves a tool worthy of their ambition. MockHub Seerah doesn't only carry your details: it carries your whole professional image and presents you the way your effort deserves." })}</p>
          </div>
          <div className="flex flex-col gap-4 rounded-[2rem] bg-paper-muted p-7 md:p-9">
            <h3 className="text-2xl font-semibold">{tx(lang, { ar: "في معارض التوظيف الجامعية", en: "At university career fairs" })}</h3>
            <p className="leading-relaxed text-muted-foreground">{tx(lang, { ar: "معارض التوظيف فرصة لكل طالب وخريج، لكن التميّز فيها صعب بين مئات المتقدمين. تمنحك البطاقة حضوراً احترافياً يبرز بينهم، وتغنيك عن السير المطبوعة التي تضيع أو تتلف خلال المعرض: تقدّم نفسك بسرعة وثقة، بجاهزية تعكس استعدادك لسوق العمل.", en: "Career fairs are a chance for every student and graduate, but standing out among hundreds of applicants is hard. The card gives you a professional presence that stands out, and spares you printed CVs that get lost or damaged during the fair: you present yourself quickly and confidently, ready for the job market." })}</p>
          </div>
        </div>
      </section>

      <section id="stand" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 md:px-8">
        <div className="rounded-[2rem] border p-5 md:p-12">
          <div className="flex max-w-4xl flex-col gap-5 md:gap-6">
            <h2 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "ستاند موك هب", en: "The MockHub Stand" })}</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "جهاز يوضع في مداخل الجامعات والشركات ومراكز التوظيف. يقرأ بطاقة سيرة موك هب فور تقريبها، ويعرض ملف الباحث عن عمل مباشرة على صفحة الجهة في وظائف موك هب.", en: "A device for the entrances of universities, companies and hiring centres. It reads a MockHub Seerah card the moment it comes close and shows the job seeker's profile straight on the organisation's page on MockHub Jobs." })}</p>
            <ol className="grid grid-cols-3 gap-2 md:gap-3">
              {[
                { icon: Nfc, t: { ar: "تقريب البطاقة", en: "Bring the card close" }, l: { ar: "من الستاند", en: "to the Stand" } },
                { icon: Zap, t: { ar: "قراءة فورية", en: "Read at once" }, l: { ar: "في ثوانٍ وبلا تعقيد", en: "in seconds, nothing to set up" } },
                { icon: UserRound, t: { ar: "عرض الملف المهني", en: "The profile opens" }, l: { ar: "على صفحة الجهة في وظائف موك هب", en: "on the organisation's MockHub Jobs page" } },
              ].map((x, i) => (
                <li key={x.t.en} className="flex flex-col gap-1.5 rounded-2xl border bg-card p-3 md:gap-2 md:p-4">
                  <span className="flex items-center gap-2 text-sm text-muted-foreground"><span className="tabular">{i + 1}</span><x.icon className="size-4" /></span>
                  <span className="text-sm font-semibold md:text-base">{tx(lang, x.t)}</span>
                  <span className="text-xs text-muted-foreground md:text-sm">{tx(lang, x.l)}</span>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              <Button render={<Link href="/stand" />} className="h-12 rounded-full px-7">{tx(lang, { ar: "تعرّف على الستاند", en: "About the Stand" })}</Button>
              <Button render={<Link href="/order?item=stand" />} variant="outline" className="h-12 rounded-full px-7">{tx(lang, { ar: "اطلب ستاند", en: "Order a stand" })}</Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <div className="grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-4 rounded-[2rem] bg-[var(--hp-bg)] p-4 md:grid-cols-[0.8fr_1.2fr] md:gap-10 md:p-10">
          {/* The stand reads the card; beside it, the three things a tap can show. */}
          <MockHubStand className="mx-auto w-full max-w-[15rem]" />
          <div className="flex flex-col gap-3 md:gap-4">
            <h2 className="text-xl font-semibold leading-snug md:text-3xl">{tx(lang, { ar: "أنت تختار ما تعرضه اللمسة", en: "You choose what a tap shows" })}</h2>
            <ul className="flex flex-col gap-2 md:gap-3">
              {[
                { icon: Eye, t: { ar: "ملفك المهني", en: "Your profile" }, l: { ar: "الصفحة العامة على وظائف موك هب", en: "Your public page on MockHub Jobs" } },
                { icon: FileText, t: { ar: "سيرتك الذاتية", en: "Your CV" }, l: { ar: "نسخة PDF محدثة دائماً", en: "An always up-to-date PDF" } },
                { icon: Phone, t: { ar: "طريقة التواصل", en: "How to reach you" }, l: { ar: "بريد أو جوال، بإذنك فقط", en: "Email or phone, only if you allow" } },
              ].map((x) => (
                <li key={x.t.en} className="flex items-start gap-3 rounded-2xl border bg-card p-3 md:p-4">
                  <x.icon className="mt-0.5 size-4 shrink-0 md:size-5" aria-hidden />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm font-semibold md:text-base">{tx(lang, x.t)}</span>
                    <span className="text-xs leading-relaxed text-muted-foreground md:text-sm">{tx(lang, x.l)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* The same card as a pass in the phone's wallet */}
      <section id="wallet" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 md:px-8 md:py-16">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <WalletPhone>
            <WalletPass
              name={tx(lang, { ar: "حصة النعيم", en: "Hessa Alnaim" })}
              fields={[{ label: { ar: "التخصص", en: "Major" }, value: { ar: "نظم المعلومات", en: "Information systems" } }, { label: { ar: "الجامعة", en: "University" }, value: { ar: "جامعة الإمام عبدالرحمن", en: "Imam Abdulrahman University" } }]}
              opens={{ ar: "ملفي على وظائف موك هب", en: "My profile on MockHub Jobs" }}
              qrUrl={siteUrl("jobs", "/portfolio/hessa.alnaim")}
              handle="hessa.alnaim"
            />
          </WalletPhone>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h2 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "البطاقة في محفظة هاتفك أيضاً", en: "The card in your phone's wallet too" })}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "مع البطاقة المطبوعة تصل نسخة منها إلى محفظة الهاتف. الرابط نفسه، واللمسة نفسها.", en: "With the printed card, a copy reaches your phone's wallet. The same link, the same tap." })}</p>
            </div>
            <ul className="flex flex-col divide-y border-y">
              {[
                { t: { ar: "أضِفها بلمسة", en: "Add it with one tap" }, l: { ar: "من صفحة «بطاقتي» على سيرة موك هب.", en: "From the “My card” page on MockHub Seerah." } },
                { t: { ar: "المس بها الستاند", en: "Tap it on the Stand" }, l: { ar: "يقرأ الهاتف كما تقرأ البطاقة، أو تُمسح الشفرة.", en: "The phone reads like the card does, or the code is scanned." } },
                { t: { ar: "تتحدث وحدها", en: "It updates itself" }, l: { ar: "إذا غيّرت ما تفتحه البطاقة، تتغير النسخة في الهاتف.", en: "Change what the card opens, and the copy on the phone changes too." } },
              ].map((x) => (
                <li key={x.t.en} className="flex flex-col gap-0.5 py-4"><span className="font-semibold">{tx(lang, x.t)}</span><span className="text-muted-foreground">{tx(lang, x.l)}</span></li>
              ))}
            </ul>
            <Link href="/my-card" className="w-fit text-sm font-medium underline underline-offset-4">{tx(lang, { ar: "أضِف بطاقتك إلى المحفظة", en: "Add your card to your wallet" })}</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-8 rounded-[2rem] bg-paper-muted p-8 md:grid-cols-[1fr_1.3fr] md:p-12">
          <div className="flex flex-col gap-3">
            <ShieldCheck className="size-7" />
            <h2 className="text-3xl font-semibold">{tx(lang, { ar: "بياناتك معك", en: "Your data stays with you" })}</h2>
          </div>
          <ul className="flex flex-col gap-3 text-lg">
            {[
              { ar: "البطاقة لا تحمل بياناتك، بل رابطاً تتحكم فيه", en: "The card holds no data, only a link you control" },
              { ar: "أوقف البطاقة من حسابك إن ضاعت", en: "Switch the card off from your account if it's lost" },
              { ar: "ترى من لمس بطاقتك ومتى", en: "See who tapped your card and when" },
            ].map((x) => <li key={x.en} className="flex items-start gap-3"><Check className="mt-1.5 size-5 shrink-0 text-success" />{tx(lang, x)}</li>)}
          </ul>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-4 md:px-8">
        <div className="grid gap-6 border-t pt-10 md:grid-cols-3">
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "لمن البطاقة؟", en: "Who it's for" })}</h2>
            <p className="leading-relaxed text-muted-foreground">{tx(lang, { ar: "للباحثين عن عمل، وللجامعات ومراكز التوظيف الجامعية التي تريد لطلابها وخريجيها تجربة تقديم متميزة. تبنّيها يعكس توجه الجامعة نحو التحول الرقمي ويضع نجاح منسوبيها أولاً.", en: "For job seekers, and for universities and career centres that want a standout way to apply for their students and graduates. Adopting it shows the university's move to digital and puts its people's success first." })}</p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "التوفر", en: "Where to get it" })}</h2>
            <p className="leading-relaxed text-muted-foreground">{tx(lang, { ar: "متوفرة الآن في الأحساء، وتصل إلى مدن المملكة خلال 3–5 أيام عمل.", en: "Available now in Al-Ahsa, delivered across the Kingdom in 3–5 working days." })}</p>
            <Link href="/order" className="w-fit text-sm font-medium underline underline-offset-4">{tx(lang, { ar: "اطلب بطاقتك", en: "Order your card" })}</Link>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "عن المشروع", en: "About the project" })}</h2>
            <p className="leading-relaxed text-muted-foreground">{tx(lang, { ar: "سيرة موك هب أحد مشاريع مجموعة موك هب، تحت إشراف حاضنة موك هب الرقمية. انطلقنا من الرياض لتمكين الباحثين عن عمل وتسهيل رحلتهم المهنية بأدوات ذكية وحديثة.", en: "MockHub Seerah is one of MockHub Group's projects, under the MockHub Digital Incubator. We started in Riyadh to help job seekers and make their career journey easier with smart, modern tools." })}</p>
          </div>
        </div>
      </section>
    </>
  )
}
