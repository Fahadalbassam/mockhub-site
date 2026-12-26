import Link from "next/link"
import type { Metadata } from "next"
import { RihlatiSky } from "@/components/scenes/lazy-sky"
import { GulfMap } from "@/components/ecosystem/gulf-map"
import { Button } from "@/components/ui/button"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"

export const metadata: Metadata = { title: "رحلاتي" }

const EXPERIENCES = [
  { name: { ar: "جبل القارة وكهوفه", en: "Al-Qarah mountain and caves" }, line: { ar: "ممرات الكهوف الباردة صيفاً، ثم إطلالة على الواحة من أعلى الجبل.", en: "Cave passages that stay cool in summer, then the oasis from the top of the mountain." }, time: { ar: "نصف يوم", en: "Half a day" }, season: { ar: "طوال العام", en: "All year" } },
  { name: { ar: "واحة الأحساء", en: "Al-Ahsa oasis" }, line: { ar: "مزارع النخيل وعيون الماء، مع مزارع من أهلها وقت الصرام.", en: "Palm farms and springs, with a local farmer at harvest time." }, time: { ar: "3 ساعات", en: "3 hours" }, season: { ar: "أغسطس – أكتوبر", en: "Aug – Oct" } },
  { name: { ar: "سوق القيصرية", en: "Al-Qaisariya souq" }, line: { ar: "جولة مشي بين الحرف اليدوية والبشوت، وتنتهي بمطعم شعبي.", en: "A walk through crafts and bisht makers, ending at a traditional restaurant." }, time: { ar: "ساعتان", en: "2 hours" }, season: { ar: "مساءً، طوال العام", en: "Evenings, all year" } },
  { name: { ar: "شاطئ العقير", en: "Al-Uqair beach" }, line: { ar: "رحلة يوم إلى الميناء التاريخي والخان القديم، والغداء على البحر.", en: "A day trip to the historic port and old khan, with lunch by the sea." }, time: { ar: "يوم كامل", en: "A full day" }, season: { ar: "نوفمبر – مارس", en: "Nov – Mar" } },
]

export default async function RihlatiPage({ params }: PageProps<"/[lang]/hub/rihlati">) {
  const lang = await langOf(params)
  return (
    <>
      {/* The sky runs the full width: one screen high on desktop with the copy over it; on phones the copy, then a band of sky. */}
      <section className="relative flex flex-col border-b lg:block lg:h-[min(62.5vw,calc(100svh-5rem))] lg:min-h-[34rem] lg:overflow-hidden">
        <div className="relative z-10 lg:pointer-events-none lg:absolute lg:inset-0">
          <div className="mx-auto flex max-w-7xl justify-start px-5 pb-8 pt-10 md:px-10 lg:h-full lg:items-center lg:pb-0 lg:pt-0">
            <div className="flex w-full flex-col gap-5 lg:pointer-events-auto lg:w-[44%] lg:max-w-xl">
              <span className="w-fit rounded-full bg-sand-soft px-4 py-1.5 text-sm font-medium">{tx(lang, { ar: "من محفظة حاضنة موك هب · حصة موك هب 50٪", en: "From MockHub's incubator portfolio · MockHub holds 50%" })}</span>
              <h1 className="text-4xl font-semibold leading-tight md:text-5xl">{tx(lang, { ar: "رحلاتي", en: "Rihlati" })}</h1>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {tx(lang, { ar: "منصة سياحة وسفر تخرجت من حاضنة موك هب. تجارب محلية في الأحساء والمنطقة الشرقية، يقدمها مرشدون من أهلها.", en: "A travel and tourism platform that graduated from MockHub's incubator. Local experiences in Al-Ahsa and the Eastern Province, led by guides from the region." })}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button render={<a href={siteUrl("incubator", "/portfolio/rihlati")} />} className="h-12 rounded-full px-6">{tx(lang, { ar: "صفحتها في الحاضنة", en: "Its incubator page" })}</Button>
                <Button render={<Link href="/contact?type=partnership" />} variant="outline" className="h-12 rounded-full px-6">{tx(lang, { ar: "شراكات سياحية", en: "Tourism partnerships" })}</Button>
              </div>
            </div>
          </div>
        </div>
        <RihlatiSky label={tx(lang, { ar: "طائرة رحلاتي تصعد بين الغيوم. اضغطها لتطير، واضغط سحابة لتمطر.", en: "The Rihlati plane climbing through the clouds. Press it to fly; press a cloud to make it rain." })} className="h-[20rem] md:h-[26rem] lg:absolute lg:inset-0 lg:h-auto" />
      </section>
    {/* «رحلاتي تأخذ الحلقة إلى المكان»: the Gulf map, and what Rihlati does in the loop */}
    <section id="map" className="mx-auto flex max-w-7xl scroll-mt-20 flex-col gap-10 px-5 py-14 md:px-10 lg:py-20">
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "رحلاتي تأخذ الحلقة إلى المكان", en: "Rihlati takes the loop to the place" })}</h2>
        <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "كل ما في حلقة موك هب رقمي: بطاقة وملف وتقييم. رحلاتي هي الجزء الذي يتحرك فيه الناس فعلاً، من مدن المملكة ودول الخليج إلى الأحساء.", en: "Everything in the MockHub loop is digital: a card, a profile, a rating. Rihlati is the part where people actually move, from the Kingdom's cities and the Gulf to Al-Ahsa." })}</p>
      </div>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <GulfMap />
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {[
              ["var(--foreground)", "2 7", { ar: "مرشحون إلى مقابلة في الأحساء", en: "Candidates coming to an interview in Al-Ahsa" }],
              ["#8F8B83", "2 7", { ar: "طلاب ومتدربون من الدمام", en: "Students and trainees from Dammam" }],
              ["#6E6A62", "1 6", { ar: "زوار من دول الخليج", en: "Visitors from the Gulf" }],
            ].map(([c, d, t]) => (
              <li key={(t as { en: string }).en} className="flex items-center gap-2"><svg width="30" height="10" aria-hidden><line x1="2" y1="5" x2="28" y2="5" stroke={c as string} strokeWidth="2.4" strokeLinecap="round" strokeDasharray={d as string} /></svg>{tx(lang, t as { ar: string; en: string })}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-6">
          <ol className="flex flex-col gap-5">
            {[
              { t: { ar: "زيارة المقابلة", en: "The interview visit" }, l: { ar: "حين تدعو شركة في الأحساء مرشحاً من مدينة أخرى للمقابلة النهائية، ترتب رحلاتي وصوله وإقامته وجولة قصيرة في الواحة.", en: "When an Al-Ahsa company invites a candidate from another city to the final interview, Rihlati arranges the trip, the stay and a short tour of the oasis." } },
              { t: { ar: "تدريب طلاب السياحة والتراث", en: "Co-op for tourism and heritage students" }, l: { ar: "تستقبل متدربين من برامج السياحة والضيافة مرشدين ومنسقي رحلات، وتقييماتها تدخل الحلقة نفسها وتعود إلى الأقسام.", en: "It takes trainees from tourism and hospitality programmes as guides and trip coordinators, and its ratings feed the same loop back to the departments." } },
              { t: { ar: "أيام المهنة والزيارات الميدانية", en: "Careers days and field visits" }, l: { ar: "حين تنظم جامعة في الدمام أو الرياض زيارة لشركات الأحساء، تنقل رحلاتي الطلاب وتعرّفهم بالمدينة.", en: "When a university in Dammam or Riyadh visits Al-Ahsa's companies, Rihlati moves the students and shows them the city." } },
            ].map((x, i) => (
              <li key={x.t.en} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold tabular text-background">{i + 1}</span>
                <span className="flex flex-col gap-1"><span className="font-semibold">{tx(lang, x.t)}</span><span className="leading-relaxed text-muted-foreground">{tx(lang, x.l)}</span></span>
              </li>
            ))}
          </ol>
          <div className="rounded-3xl border bg-card p-5">
            <span className="text-sm text-muted-foreground">{tx(lang, { ar: "رحلاتي · زيارة مقابلة", en: "Rihlati · interview visit" })}</span>
            <p className="mb-2 font-semibold">{tx(lang, { ar: "عبدالله القحطاني إلى الأحساء", en: "Abdullah Alqahtani to Al-Ahsa" })}</p>
            <dl className="flex flex-col text-sm">
              {[
                [{ ar: "اليوم الأول", en: "Day one" }, { ar: "الوصول ظهراً", en: "Arrives at noon" }, { ar: "استقبال من المحطة إلى الفندق", en: "Met at the station and taken to the hotel" }],
                [{ ar: "اليوم الثاني", en: "Day two" }, { ar: "المقابلة النهائية صباحاً", en: "Final interview in the morning" }, { ar: "قسم تحليل البيانات", en: "Data analysis team" }],
                [{ ar: "العصر", en: "Afternoon" }, { ar: "جولة في الواحة مع مرشد", en: "A guided oasis tour" }, { ar: "جبل القارة وسوق القيصرية", en: "Al-Qarah mountain and Al-Qaisariya souq" }],
                [{ ar: "اليوم الثالث", en: "Day three" }, { ar: "العودة إلى الرياض", en: "Back to Riyadh" }, null],
              ].map(([d, a, b]) => (
                <div key={(d as { en: string }).en} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 border-t py-2.5">
                  <dt className="text-muted-foreground">{tx(lang, d as { ar: string; en: string })}</dt>
                  <dd><span className="font-medium">{tx(lang, a as { ar: string; en: string })}</span>{b && <span className="block text-muted-foreground">{tx(lang, b as { ar: string; en: string })}</span>}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tx(lang, { ar: "تظهر للمرشح داخل طلبه في وظائف موك هب بعد أن تؤكد الشركة الموعد، والشركة تتكفل بها.", en: "The candidate sees it inside their application on MockHub Jobs once the company confirms the date, and the company covers it." })}</p>
          </div>
        </div>
      </div>
    </section>
    <section className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-14 md:px-10 lg:py-20">
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 className="text-3xl font-semibold">{tx(lang, { ar: "تجارب تبدأ من الأحساء", en: "Experiences that start in Al-Ahsa" })}</h2>
        <p className="text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "مجموعات صغيرة مع مرشد من المنطقة. احجز مقعدك وتؤكد رحلاتي الموعد.", en: "Small groups with a guide from the region. Book a seat and Rihlati confirms the date." })}</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EXPERIENCES.map((e) => (
          <li key={e.name.en} className="flex flex-col gap-4 rounded-3xl border bg-card p-6">
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-semibold">{tx(lang, e.name)}</h3>
              <p className="leading-relaxed text-muted-foreground">{tx(lang, e.line)}</p>
            </div>
            <dl className="mt-auto grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t pt-4 text-sm">
              <dt className="text-muted-foreground">{tx(lang, { ar: "المدة", en: "Length" })}</dt>
              <dd className="text-end">{tx(lang, e.time)}</dd>
              <dt className="text-muted-foreground">{tx(lang, { ar: "أفضل وقت", en: "Best time" })}</dt>
              <dd className="text-end">{tx(lang, e.season)}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </section>
    <section className="mx-auto max-w-7xl px-5 pb-16 md:px-10 lg:pb-24">
      <div className="grid items-center gap-6 rounded-[2rem] bg-paper-muted p-7 md:grid-cols-[1.4fr_1fr] md:p-10">
        <div className="flex flex-col gap-3">
          <h2 className="text-2xl font-semibold">{tx(lang, { ar: "مرشد، أو فندق، أو منظم رحلات؟", en: "A guide, a hotel or a tour operator?" })}</h2>
          <p className="max-w-xl leading-relaxed text-muted-foreground">{tx(lang, { ar: "تضيف رحلاتي شركاء من المنطقة الشرقية كل موسم. أخبرنا بما تقدّمه، ويتواصل معك فريق رحلاتي خلال يومي عمل.", en: "Rihlati adds partners from the Eastern Province every season. Tell us what you offer and the Rihlati team will reach you within two working days." })}</p>
        </div>
        <div className="flex flex-wrap gap-3 md:justify-end">
          <Button render={<Link href="/contact?type=partnership" />} className="h-12 rounded-full px-6">{tx(lang, { ar: "اعرض شراكتك", en: "Propose a partnership" })}</Button>
        </div>
      </div>
    </section>
    </>
  )
}
