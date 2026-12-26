"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Pencil, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { StateBadge } from "@/components/portal/state-badge"
import { downloadCsv, Panel } from "@/components/portal/panel"
import { useLang, useT } from "@/components/providers/lang"
import { bandsAction } from "@/lib/server/admin-actions"
import { ADVERT_SOURCES, SALARY_BANDS_TABLE, type SalaryBand } from "@/lib/data/education"
import { num } from "@/lib/i18n"

const P = ["p10", "p25", "p50", "p75", "p90"] as const

/** «مصادر الإعلانات»: where department need comes from. */
export function AdvertSources() {
  const tr = useT()
  const lang = useLang()
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{tr({ ar: "مصادر الإعلانات", en: "Advert sources" })}</h2>
        <p className="text-sm text-muted-foreground">{tr({ ar: "إعلانات التوظيف والتدريب المعتمدة التي تُحسب منها حاجة كل قسم في بوابة الجامعة.", en: "The accredited hiring and training adverts each department's need is counted from in the university portal." })}</p>
      </div>
      <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
        {ADVERT_SOURCES.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3.5">
            <span className="flex flex-col">
              <span className="font-medium">{tr(s.name)}</span>
              <span className="text-sm text-muted-foreground">{s.scope === "national" ? tr({ ar: "وطني", en: "National" }) : tr({ ar: "دولي", en: "International" })} · {tr({ ar: "آخر مزامنة: ", en: "Last sync: " })}{tr(s.synced)}</span>
            </span>
            {s.adverts > 0 ? <span className="text-sm tabular">{tr({ ar: `${num(lang, s.adverts)} إعلاناً`, en: `${num(lang, s.adverts)} adverts` })}</span> : <StateBadge tone="outline">{tr({ ar: "بيانات مرجعية", en: "Reference data" })}</StateBadge>}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The salary bands table: major × the five percentiles (SAR a month, bachelor's, entry). Editable, with CSV import. */
export function SalaryBandsAdmin({ initial }: { initial: { major: string; p10: number; p25: number; p50: number; p75: number; p90: number }[] }) {
  const tr = useT()
  const lang = useLang()
  const label = (m: string) => SALARY_BANDS_TABLE.find((b) => b.major === m)?.label ?? { ar: m, en: m }
  const [rows, setRows] = React.useState(initial)
  const [edit, setEdit] = React.useState<(typeof rows)[number] | null>(null)
  const file = React.useRef<HTMLInputElement>(null)
  const save = async (next: typeof rows, msg: { ar: string; en: string }) => {
    const res = await bandsAction(next)
    if (!res.ok) return toast(tr({ ar: "تعذّر الحفظ: تأكد أن كل مئين أكبر من الذي قبله.", en: "Couldn't save: each percentile must be above the one before." }))
    setRows(next)
    toast(tr(msg))
  }
  const importCsv = async (f: File) => {
    const text = await f.text()
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    const head = lines[0].toLowerCase().split(",").map((h) => h.trim())
    const at = (k: string) => head.indexOf(k)
    if (at("major") < 0 || P.some((k) => at(k) < 0)) return toast(tr({ ar: "الأعمدة المطلوبة: major, p10, p25, p50, p75, p90", en: "Columns needed: major, p10, p25, p50, p75, p90" }))
    const next = lines.slice(1).map((l) => {
      const c = l.split(",").map((x) => x.trim())
      return { major: c[at("major")], p10: Number(c[at("p10")]), p25: Number(c[at("p25")]), p50: Number(c[at("p50")]), p75: Number(c[at("p75")]), p90: Number(c[at("p90")]) }
    })
    await save(next, { ar: `استُورد ${next.length} صفاً وحُدّثت الحاسبتان`, en: `${next.length} rows imported; both calculators updated` })
  }
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold">{tr({ ar: "شرائح الرواتب", en: "Salary bands" })}</h2>
          <p className="text-sm text-muted-foreground">{tr({ ar: "ريال شهرياً لحامل البكالوريوس في بداية مساره. الدرجة والخبرة وتصنيف الجامعة تحرّكها. تغذّي التقدير المبدئي والقيمة الكاملة.", en: "SAR a month for a bachelor's holder at the start of their career. Degree, experience and university ranking move them. They feed the quick estimate and the full value." })}</p>
        </div>
        <div className="flex gap-2">
          <input ref={file} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importCsv(f); e.target.value = "" }} />
          <Button variant="outline" className="h-11 rounded-full" onClick={() => file.current?.click()}><Upload className="size-4" /> {tr({ ar: "استيراد CSV", en: "Import CSV" })}</Button>
          <Button variant="outline" className="h-11 rounded-full" onClick={() => downloadCsv("salary-bands.csv", [["major", ...P], ...rows.map((r) => [r.major, r.p10, r.p25, r.p50, r.p75, r.p90])])}>{tr({ ar: "تصدير CSV", en: "Export CSV" })}</Button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-3xl border bg-card">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="px-5 py-3 text-start font-medium">{tr({ ar: "التخصص", en: "Major" })}</th>
              {P.map((k) => <th key={k} className="px-3 py-3 text-end font-medium">{k.toUpperCase()}</th>)}
              <th className="w-12" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.major}>
                <td className="px-5 py-3">{tr(label(r.major))}</td>
                {P.map((k) => <td key={k} className="px-3 py-3 text-end tabular">{num(lang, r[k])}</td>)}
                <td className="pe-2"><Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "تعديل", en: "Edit" })} onClick={() => setEdit(r)}><Pencil className="size-4" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Panel
        open={!!edit}
        onOpenChange={(o) => !o && setEdit(null)}
        title={edit ? tr(label(edit.major)) : ""}
        description={tr({ ar: "كل مئين أكبر من الذي قبله. يُسجّل الحفظ في سجل التدقيق.", en: "Each percentile is above the one before. Saving is audit-logged." })}
        footer={<Button className="h-12 rounded-full" onClick={() => { if (edit) void save(rows.map((r) => (r.major === edit.major ? edit : r)), { ar: "حُفظت الشريحة", en: "Band saved" }); setEdit(null) }}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        {edit && (
          <div className="grid grid-cols-2 gap-3 pb-2">
            {P.map((k) => (
              <Field key={k}>
                <FieldLabel htmlFor={`b-${k}`}>{k.toUpperCase()}</FieldLabel>
                <Input id={`b-${k}`} inputMode="numeric" dir="ltr" value={String(edit[k])} onChange={(e) => setEdit({ ...edit, [k]: Number(e.target.value.replace(/\D/g, "")) || 0 })} className="h-11" />
              </Field>
            ))}
          </div>
        )}
      </Panel>
    </section>
  )
}

export type { SalaryBand }
