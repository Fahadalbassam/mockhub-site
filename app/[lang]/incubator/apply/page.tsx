import type { Metadata } from "next"
import { Check } from "lucide-react"
import { ApplyFlow } from "@/components/incubator/apply-flow"
import { PROGRAMMES } from "@/lib/data/incubator"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "قدّم" }

/** What happens after sending, so nobody applies into silence. */
const AFTER = [
  { when: { ar: "اليوم", en: "Today" }, what: { ar: "ترسل الطلب، ويُحفظ في «طلبي» بحالته.", en: "You send it; it waits under \"My application\" with its status." } },
  { when: { ar: "خلال أسبوعين", en: "Within two weeks" }, what: { ar: "يقرؤه فريق الحاضنة ويرد عليك بقرار أو بسؤال.", en: "The incubator team reads it and replies with a decision or a question." } },
  { when: { ar: "بعدها", en: "Then" }, what: { ar: "لقاء قصير مع الفريق، ثم تبدأ مع الدفعة التالية.", en: "A short call with the team, then you start with the next cohort." } },
]

export default async function ApplyPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:px-8 md:py-16 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
      <div className="flex min-w-0 flex-col">
        <h1 className="mb-2 text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "قدّم إلى الحاضنة", en: "Apply to the incubator" })}</h1>
        <p className="mb-8 max-w-[60ch] leading-relaxed text-muted-foreground">
          {tx(lang, { ar: "لأصحاب الأفكار والشركات الناشئة والباحثين. أربع خطوات قصيرة تأخذ نحو عشر دقائق، ولا نطلب عرضاً تقديمياً.", en: "For people with an idea, young startups and researchers. Four short steps, about ten minutes, and no pitch deck needed." })}
        </p>
        <ApplyFlow />
      </div>

      <aside className="flex flex-col gap-8 lg:sticky lg:top-24 lg:self-start lg:pt-2">
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">{tx(lang, { ar: "ما تحصل عليه", en: "What you get" })}</h2>
          <ul className="flex flex-col divide-y rounded-3xl border bg-card">
            {PROGRAMMES.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 p-5">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{tx(lang, p.title)}</span>
                  <span className="shrink-0 text-sm text-muted-foreground tabular">{tx(lang, p.length)}</span>
                </span>
                <ul className="flex flex-col gap-1.5 text-sm text-ink-soft">
                  {p.gives.map((g) => (
                    <li key={g.en} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />{tx(lang, g)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">{tx(lang, { ar: "بعد الإرسال", en: "After you send it" })}</h2>
          <ol className="flex flex-col">
            {AFTER.map((s, i) => (
              <li key={s.when.en} className="relative flex gap-4 pb-5 last:pb-0">
                {i < AFTER.length - 1 && <span aria-hidden className="absolute start-[0.6875rem] top-7 bottom-1 w-px bg-border" />}
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border bg-card text-xs font-medium tabular">{i + 1}</span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{tx(lang, s.when)}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{tx(lang, s.what)}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  )
}
