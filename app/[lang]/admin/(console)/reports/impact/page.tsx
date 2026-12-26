import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { PrintButton } from "@/components/admin/print-button"
import { langOf } from "@/lib/page"
import { num, sar, tx } from "@/lib/i18n"
import { periodData, universityById, VISION_2030_TARGET } from "@/lib/data"
import { ACCREDITATION_LINE, FRAMEWORKS, GRADUATE_VALUE, IMPACT_COUNTS, IMPACT_OUTPUTS, IMPACT_STAGES, QS_LINE, VALUE_TIERS } from "@/lib/data/education"

export const metadata = { title: "تقرير أثر الجامعة" }

/** «تقرير أثر الجامعة»: impact path, indicators and graduates' value on one printable page (save as PDF). */
export default async function Page({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lang = await langOf(params)
  if (!(await guardSection("reports"))) return <NotForRole lang={lang} />
  const sp = await searchParams
  const uni = universityById(typeof sp.u === "string" ? sp.u : "iau") ?? universityById("iau")!
  const p = periodData("2026")
  const done = FRAMEWORKS.flatMap((f) => f.steps).filter((s) => s.state === "done").length
  const box = "flex flex-col gap-3 rounded-3xl border bg-card p-5 print:break-inside-avoid print:rounded-none"
  return (
    <article className="mx-auto flex max-w-4xl flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted-foreground">{tx(lang, { ar: "تقرير أثر الجامعة · دفعة 2026 · صادر 8 ديسمبر 2026", en: "University impact report · class of 2026 · issued 8 Dec 2026" })}</span>
          <h1 className="text-2xl font-semibold">{tx(lang, uni.name)}</h1>
        </div>
        <PrintButton label={tx(lang, { ar: "حفظ بصيغة PDF", en: "Save as PDF" })} />
      </header>

      <section className={box}>
        <h2 className="font-semibold">{tx(lang, { ar: "مؤشرات الأداء", en: "Performance indicators" })}</h2>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            [{ ar: "نسبة التوظيف", en: "Employment rate" }, `${p.rate}%`],
            [{ ar: "في مجال التخصص", en: "In their field" }, `${Math.round((p.inField / p.employed) * 100)}%`],
            [{ ar: "راتب البداية", en: "Starting salary" }, sar(lang, p.salaryMedian)],
            [{ ar: "مستهدف رؤية 2030", en: "Vision 2030 target" }, `${VISION_2030_TARGET}%`],
          ].map(([l, v]) => (
            <div key={(l as { en: string }).en} className="flex flex-col"><dt className="text-sm text-muted-foreground">{tx(lang, l as { ar: string; en: string })}</dt><dd className="text-xl font-semibold tabular">{v as string}</dd></div>
          ))}
        </dl>
        <p className="text-sm text-muted-foreground">{tx(lang, QS_LINE)}</p>
      </section>

      <section className={box}>
        <h2 className="font-semibold">{tx(lang, { ar: "مسار الأثر", en: "The impact path" })}</h2>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {IMPACT_STAGES.map((s, i) => (
            <li key={s.en} className="flex flex-col rounded-2xl bg-muted p-3 text-sm">
              <span className="text-xs text-muted-foreground tabular">{i + 1}</span>
              <span className="font-medium">{tx(lang, s)}</span>
              {IMPACT_COUNTS[i] && <span className="text-xs text-muted-foreground">{tx(lang, IMPACT_COUNTS[i]!)}</span>}
            </li>
          ))}
        </ol>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {IMPACT_OUTPUTS.map((o) => <div key={o.label.en} className="flex flex-col"><dt className="order-2 text-xs text-muted-foreground">{tx(lang, o.label)}</dt><dd className="text-lg font-semibold tabular">{tx(lang, o.value)}</dd></div>)}
        </dl>
        <p className="text-sm text-muted-foreground">{tx(lang, ACCREDITATION_LINE)} · {tx(lang, { ar: `خطة الاحتضان: ${done} من 8 خطوات منجزة`, en: `Incubation plan: ${done} of 8 steps done` })}</p>
      </section>

      <section className={box}>
        <h2 className="font-semibold">{tx(lang, { ar: "القيمة السوقية للخريجين", en: "Graduates' market value" })}</h2>
        <p>{tx(lang, { ar: `متوسط الخريجين ${num(lang, GRADUATE_VALUE.average)} ر.س شهرياً مقابل ${num(lang, GRADUATE_VALUE.market)} ر.س متوسط السوق لنفس التخصصات، من ${GRADUATE_VALUE.linked} خريجاً ربطوا قيمتهم.`, en: `Graduates average SAR ${num(lang, GRADUATE_VALUE.average)} a month against a market average of SAR ${num(lang, GRADUATE_VALUE.market)} for the same majors, from ${GRADUATE_VALUE.linked} linked graduates.` })}</p>
        <ul className="grid grid-cols-5 gap-2 text-center text-sm">
          {VALUE_TIERS.map((t, i) => <li key={t.id} className="flex flex-col rounded-2xl bg-muted p-2"><span className="font-semibold tabular">{GRADUATE_VALUE.tiers[i]}%</span><span className="text-xs text-muted-foreground">{tx(lang, t.label)}</span></li>)}
        </ul>
      </section>
      <p className="text-xs text-muted-foreground">{tx(lang, { ar: "المصدر: نشاط التوظيف على المنصة، واستبيانات الخريجين، وسجل حاضنة الجامعة. لا يظهر رقم وراءه أقل من 10 أشخاص.", en: "Source: hiring on the platform, graduate check-ins and the university incubator's records. No figure with fewer than 10 people behind it is shown." })}</p>
    </article>
  )
}
