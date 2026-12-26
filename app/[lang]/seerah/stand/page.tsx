import Link from "next/link"
import type { Metadata } from "next"
import { Building2, Check, GraduationCap, Inbox, Nfc, UserRound, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MockHubStand } from "@/components/seerah/mockhub-stand"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "ستاند موك هب" }

export default async function StandPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-8 pt-12 md:px-8 lg:grid-cols-2 lg:pt-16">
        <div className="flex flex-col gap-6">
          <h1 className="text-[2.4rem] font-semibold leading-tight md:text-5xl">{tx(lang, { ar: "ستاند موك هب", en: "The MockHub Stand" })}</h1>
          <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "جهاز ذكي يُوضع في مداخل الجامعات والشركات ومراكز التوظيف. يقرأ بطاقة سيرة موك هب فور تقريبها، ويعرض الملف المهني للباحث عن عمل مباشرة على صفحة الجهة في وظائف موك هب، في ثوانٍ وبلا تعقيد.", en: "A smart device for the entrances of universities, companies and hiring centres. It reads a MockHub Seerah card the moment it comes close and shows the job seeker's profile straight on the organisation's page on MockHub Jobs, in seconds and without fuss." })}</p>
          {/* Phones: the stand sits beside the three steps instead of under them. */}
          <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-center gap-3 rounded-[1.5rem] bg-[var(--hp-bg)] p-3 lg:block lg:bg-transparent lg:p-0">
            <MockHubStand className="mx-auto w-full max-w-[11rem] lg:hidden" />
          <ol className="grid gap-2 lg:grid-cols-3 lg:gap-3">
              {[
                { icon: Nfc, t: { ar: "تقريب البطاقة", en: "Bring the card close" } },
                { icon: Zap, t: { ar: "قراءة فورية", en: "Read at once" } },
                { icon: UserRound, t: { ar: "عرض الملف المهني", en: "The profile opens" } },
              ].map((x, i) => (
                <li key={x.t.en} className="flex items-center gap-2.5 rounded-2xl border bg-card p-3 lg:gap-3 lg:p-4">
                  <x.icon className="size-4 shrink-0 lg:size-5" />
                  <span className="text-sm font-medium lg:text-base"><span className="tabular text-muted-foreground">{i + 1}. </span>{tx(lang, x.t)}</span>
                </li>
              ))}
            </ol>
  </div>
          <Button render={<Link href="/order?item=stand" />} className="h-12 w-fit rounded-full px-7">{tx(lang, { ar: "اطلب ستاند", en: "Order a stand" })}</Button>
        </div>
        <div className="hidden rounded-[2rem] bg-[var(--hp-bg)] p-6 md:p-8 lg:block"><MockHubStand className="mx-auto max-h-[26rem] w-auto max-w-full" /></div>
      </section>
      <section id="orgs" className="mx-auto grid max-w-7xl scroll-mt-24 gap-4 px-4 py-10 md:grid-cols-2 md:px-8">
        <h2 className="text-3xl font-semibold md:col-span-2">{tx(lang, { ar: "لماذا ستاند موك هب في مؤسستك؟", en: "Why a MockHub Stand at your organisation?" })}</h2>
        {[
          { icon: GraduationCap, t: { ar: "للجامعات", en: "For universities" }, l: { ar: "يعكس التزام الجامعة بالتحول الرقمي، ويقدّم لطلابها وخريجيها تجربة توظيف تليق بهم. في كل معرض يظهر طلابك بحضور احترافي قبل أن يتكلموا، وعبر صفحة الجامعة في وظائف موك هب ترى ملفات المرشحين من طلابك وخريجيك وتتابعهم بسهولة.", en: "It shows the university's commitment to going digital and gives students and graduates a hiring experience worthy of them. At every fair your students arrive with a professional presence before they speak, and through the university's page on MockHub Jobs you see your candidates' profiles and follow them with ease." } },
          { icon: Building2, t: { ar: "للشركات", en: "For companies" }, l: { ar: "يختصر وقت الاستقبال وينظّم التقديم من أوله. بدلاً من أكوام السير الورقية تصلك قاعدة مرشحين رقمية منظّمة على صفحتك في وظائف موك هب: تستعرض ملفاتهم وتقيّمهم وتتواصل معهم في أي وقت ومن أي مكان.", en: "It shortens reception and organises applying from the start. Instead of stacks of paper CVs you get an organised digital pool of candidates on your MockHub Jobs page: review their profiles, assess them and reach them any time, from anywhere." } },
        ].map((b) => (
          <div key={b.t.en} className="flex flex-col gap-3 rounded-3xl border bg-card p-5 md:gap-4 md:p-8">
            <b.icon className="size-7" />
            <h3 className="text-xl font-semibold md:text-2xl">{tx(lang, b.t)}</h3>
            <p className="leading-relaxed text-muted-foreground">{tx(lang, b.l)}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto grid max-w-7xl items-start gap-8 px-4 py-6 md:grid-cols-[1.2fr_1fr] md:px-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-semibold">{tx(lang, { ar: "ما الذي يميّزه؟", en: "What sets it apart" })}</h2>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card px-6">
            {[
              { ar: "لا ورق، لا فوضى، لا وقت ضائع", en: "No paper, no clutter, no lost time" },
              { ar: "استعراض فوري لملفات المرشحين في صفحة مخصصة", en: "Candidates' profiles at once, on a page of your own" },
              { ar: "تجربة تقديم سلسة واحترافية للباحث وصاحب العمل معاً", en: "Smooth, professional applying for the job seeker and the employer alike" },
              { ar: "يعكس صورة مؤسستك كجهة رائدة تواكب سوق العمل", en: "Shows your organisation as one that keeps pace with the job market" },
              { ar: "مرتبط مباشرة بوظائف موك هب لإدارة المرشحين بسهولة", en: "Linked straight to MockHub Jobs to manage candidates with ease" },
            ].map((x) => (
              <li key={x.en} className="flex items-center gap-3 py-4"><Check className="size-5 shrink-0 text-success" aria-hidden />{tx(lang, x)}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-5 rounded-3xl bg-paper-muted p-6 md:mt-[3.25rem] md:p-8">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold">{tx(lang, { ar: "ما يشمله الطلب", en: "What's included" })}</h2>
          </div>
          <ul className="flex flex-col gap-2 text-muted-foreground">
            {[
              { ar: "الستاند بقارئ NFC وشاشة الملف", en: "The stand, with its NFC reader and profile screen" },
              { ar: "ضبطه على مكانك: معرض أو حرم جامعي أو مكتب", en: "Set up for your place: a fair, a campus or an office" },
              { ar: "يصل قبل موعدك بيومي عمل", en: "Arrives two working days before your date" },
              { ar: "الملفات المجمعة في صفحتك على وظائف موك هب", en: "Collected profiles on your MockHub Jobs page" },
            ].map((x) => <li key={x.en} className="flex items-start gap-2.5"><Check className="mt-1 size-4 shrink-0 text-success" aria-hidden />{tx(lang, x)}</li>)}
          </ul>
          <Button render={<Link href="/order?item=stand" />} className="h-12 w-full rounded-full sm:w-fit sm:px-7">{tx(lang, { ar: "اطلب ستاند", en: "Order a stand" })}</Button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-6 md:px-8">
        <div className="flex flex-col items-start gap-3 rounded-3xl bg-paper-muted p-6 md:flex-row md:items-center md:justify-between">
          <span className="flex items-center gap-3"><Inbox className="size-5" />{tx(lang, { ar: "لديك ستاند؟ أدر ستانداتك والملفات التي جمعتها.", en: "Have stands? Manage them and the profiles they collected." })}</span>
          <Button render={<Link href="/my-card" />} variant="outline" className="h-11 rounded-full px-5">{tx(lang, { ar: "ستانداتي", en: "My stands" })}</Button>
        </div>
      </section>
    </>
  )
}
