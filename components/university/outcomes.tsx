"use client"

import * as React from "react"
import { SelectField } from "@/components/ui/select-field"
import { Section } from "@/components/page-header"
import { GraduatesValue } from "@/components/university/on-platform"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { MIN_GROUP, PERIODS, periodData, type Period } from "@/lib/data"
import { num, type Txt } from "@/lib/i18n"

/**
 * After graduation: the graduates' market value and the 3- and 12-month check-ins.
 * Lives under the students directory so the home stays a short workspace.
 */
export function GraduateOutcomes() {
  const tr = useT()
  const account = useAccount()
  const [period, setPeriod] = React.useState<Period>("2026")
  const P = React.useMemo(() => periodData(period), [period])
  return (
    <div className="mt-12 flex flex-col gap-8 border-t pt-10">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold">{tr({ ar: "بعد التخرج", en: "After graduation" })}</h2>
          <p className="text-muted-foreground">{tr({ ar: "أين وصل خريجوكم: قيمتهم في السوق وما قالوه في استبيانات المتابعة.", en: "Where your graduates got to: their market value and what they said in the follow-up check-ins." })}</p>
        </div>
        <SelectField value={period} onValueChange={(v) => setPeriod(v as Period)} className="w-auto min-w-40" aria-label={tr({ ar: "الفترة", en: "Period" })} options={PERIODS.map((p) => ({ value: p.id, label: tr(p.label) }))} />
      </div>
      <GraduatesValue university={account?.university ?? "iau"} />
      <CheckIns P={P} />
    </div>
  )
}

/** Graduate check-ins at 3 and 12 months: who answered, and what they said. */
function CheckIns({ P }: { P: ReturnType<typeof periodData> }) {
  const tr = useT()
  const lang = useLang()
  const pct = (a: number, b: number) => `${Math.round((a / b) * 100)}%`
  const card = (title: Txt, c: { sent: number; responded: number; employed: number; inField: number } | undefined, note: Txt) => (
    <div className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold">{tr(title)}</span>
        <span className="text-sm text-muted-foreground">{tr(note)}</span>
      </div>
      {c && c.responded >= MIN_GROUP ? (
        <dl className="grid grid-cols-3 gap-3">
          <div className="flex flex-col gap-1"><dt className="text-sm text-muted-foreground">{tr({ ar: "نسبة الرد", en: "Response rate" })}</dt><dd className="text-xl font-semibold tabular">{pct(c.responded, c.sent)}</dd><dd className="text-xs text-muted-foreground tabular">{lang === "ar" ? `${num(lang, c.responded)} من ${num(lang, c.sent)}` : `${c.responded.toLocaleString("en")} of ${c.sent.toLocaleString("en")}`}</dd></div>
          <div className="flex flex-col gap-1"><dt className="text-sm text-muted-foreground">{tr({ ar: "يعملون", en: "Employed" })}</dt><dd className="text-xl font-semibold tabular">{pct(c.employed, c.responded)}</dd><dd className="text-xs text-muted-foreground">{tr({ ar: "ممن ردّوا", en: "of those who answered" })}</dd></div>
          <div className="flex flex-col gap-1"><dt className="text-sm text-muted-foreground">{tr({ ar: "في التخصص", en: "In their field" })}</dt><dd className="text-xl font-semibold tabular">{pct(c.inField, c.employed)}</dd><dd className="text-xs text-muted-foreground">{tr({ ar: "من العاملين", en: "of those employed" })}</dd></div>
        </dl>
      ) : (
        <p className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
          {c ? tr({ ar: `تظهر النتائج حين يرد ${MIN_GROUP} خريجين على الأقل.`, en: `Results show once at least ${MIN_GROUP} graduates answer.` }) : tr({ ar: "لم يحن موعد هذا الاستبيان بعد.", en: "This check-in isn't due yet." })}
        </p>
      )}
    </div>
  )
  const m3 = P.checkins.m3
  const m12 = P.checkins.m12 && P.checkins.m12.sent ? P.checkins.m12 : undefined
  return (
    <Section title={tr({ ar: "استبيانات الخريجين", en: "Graduate check-ins" })}>
      <div className="grid gap-3 md:grid-cols-2">
        {card({ ar: "بعد 3 أشهر من التخرج", en: "3 months after graduation" }, m3, { ar: "تُرسل تلقائياً لكل خريج في القائمة", en: "Sent automatically to every graduate on the list" })}
        {card({ ar: "بعد 12 شهراً من التخرج", en: "12 months after graduation" }, m12, P.m12Note)}
      </div>
      {m12 && (
        <p className="text-sm text-ink-soft">
          {tr({
            ar: `ترتفع نسبة العاملين من ${pct(m3.employed, m3.responded)} بعد 3 أشهر إلى ${pct(m12.employed, m12.responded)} بعد عام، لذا لا تحكم على الدفعة من الاستبيان الأول وحده.`,
            en: `Employment climbs from ${pct(m3.employed, m3.responded)} at 3 months to ${pct(m12.employed, m12.responded)} at a year, so don't judge a class on the first check-in alone.`,
          })}
        </p>
      )}
      <p className="text-xs text-muted-foreground">{tr({ ar: "الرد اختياري، والراتب يُشارك بموافقة الخريج ويظهر مجموعاً فقط.", en: "Answering is optional; salary is shared only with the graduate's consent and shows as totals only." })}</p>
    </Section>
  )
}
