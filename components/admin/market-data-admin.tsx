"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Download, RefreshCw, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { Spinner } from "@/components/ui/spinner"
import { downloadCsv } from "@/components/portal/panel"
import { useLang, useT } from "@/components/providers/lang"
import { marketAction, marketUpload } from "@/lib/server/admin-actions"
import {
  checkMarketRow, MARKET_COLUMNS, MARKET_MAX_ROWS, parseCsv,
  type MarketProvider, type MarketProviderId, type MarketRecord,
} from "@/lib/data/admin-market"
import { num, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

const REQUIRED = MARKET_COLUMNS.filter((c) => c !== "year")

type Checked = { line: number; cells: Record<string, string>; error?: Txt }
type Parsed = { file: string; missing: string[]; rows: Checked[]; tooMany: boolean }

function when(lang: string, at?: number) {
  if (!at) return "—"
  return new Date(at).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Riyadh" })
}

/** Providers with sync and refresh, and a CSV upload that is read, previewed and checked here before anything is stored. */
export function MarketDataAdmin({ providers, initial }: { providers: MarketProvider[]; initial: Record<MarketProviderId, MarketRecord> }) {
  const tr = useT()
  const lang = useLang()
  const [records, setRecords] = React.useState(initial)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [provider, setProvider] = React.useState<MarketProviderId>("eastern_wages")
  const [parsed, setParsed] = React.useState<Parsed | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)

  const fail = () => toast(tr({ ar: "تعذّر الحفظ. سجّل الدخول من جديد.", en: "Couldn't save. Sign in again." }))

  const run = async (op: "sync" | "refresh", id: MarketProviderId) => {
    setBusy(`${op}:${id}`)
    const res = await marketAction(op, id)
    setBusy(null)
    if (!res.ok || !res.at) return fail()
    setRecords((r) => ({ ...r, [id]: op === "sync" ? { ...r[id], lastSync: res.at, lastRefresh: res.at } : { ...r[id], lastRefresh: res.at } }))
    toast(tr(op === "sync" ? { ar: "اكتملت المزامنة وسُجّلت في سجل التدقيق", en: "Sync finished and audit-logged" } : { ar: "حُدّثت الأرقام من البيانات المخزنة", en: "Figures refreshed from the stored data" }))
  }

  const read = async (file: File) => {
    const text = await file.text()
    const table = parseCsv(text)
    const head = (table[0] ?? []).map((h) => h.trim().toLowerCase())
    const missing = REQUIRED.filter((c) => !head.includes(c))
    const body = table.slice(1)
    const rows: Checked[] = missing.length
      ? []
      : body.slice(0, MARKET_MAX_ROWS).map((r, i) => {
          const cells = Object.fromEntries(head.map((h, j) => [h, (r[j] ?? "").trim()]))
          return { line: i + 2, cells, error: checkMarketRow(cells).error }
        })
    setParsed({ file: file.name, missing, rows, tooMany: body.length > MARKET_MAX_ROWS })
  }

  const valid = parsed?.rows.filter((r) => !r.error) ?? []
  const invalid = parsed?.rows.filter((r) => r.error) ?? []

  const save = async () => {
    if (!parsed || valid.length === 0) return
    setBusy("upload")
    const rows = valid.map((r) => Object.fromEntries(MARKET_COLUMNS.map((c) => [c, r.cells[c] ?? ""])))
    const res = await marketUpload({ provider, file: parsed.file, rows })
    setBusy(null)
    if (!res.ok || !res.at) return fail()
    setRecords((r) => ({ ...r, [provider]: { ...r[provider], rows: res.rows ?? valid.length, lastRefresh: res.at, lastUpload: { at: res.at!, file: parsed.file, rows: res.rows ?? valid.length, by: "" } } }))
    setParsed(null)
    if (fileRef.current) fileRef.current.value = ""
    toast(tr({ ar: `حُفظ ${num("ar", res.rows ?? 0)} صفاً وسُجّل الرفع في سجل التدقيق`, en: `${res.rows} rows saved and the upload audit-logged` }))
  }

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="providers-h" className="flex flex-col gap-3">
        <h2 id="providers-h" className="text-lg font-semibold">{tr({ ar: "المصادر", en: "Providers" })}</h2>
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {providers.map((p) => {
            const r = records[p.id]
            return (
              <li key={p.id} className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-medium">{tr(p.name)} <span className="text-sm font-normal text-muted-foreground">· {tr(p.method)}</span></span>
                  <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                    <div className="flex gap-1"><dt>{tr({ ar: "السجلات:", en: "Rows:" })}</dt><dd className="tabular text-foreground">{num(lang, r.rows)}</dd></div>
                    {p.syncs && <div className="flex gap-1"><dt>{tr({ ar: "آخر مزامنة:", en: "Last sync:" })}</dt><dd className="tabular">{when(lang, r.lastSync)}</dd></div>}
                    <div className="flex gap-1"><dt>{tr({ ar: "آخر تحديث:", en: "Last refresh:" })}</dt><dd className="tabular">{when(lang, r.lastRefresh)}</dd></div>
                    {r.lastUpload && <div className="flex gap-1"><dt>{tr({ ar: "آخر رفع:", en: "Last upload:" })}</dt><dd><span dir="ltr">{r.lastUpload.file}</span> · <span className="tabular">{when(lang, r.lastUpload.at)}</span></dd></div>}
                  </dl>
                </div>
                <div className="flex flex-wrap gap-2">
                  {p.syncs && (
                    <Button className="h-10 rounded-full px-4" disabled={!!busy} onClick={() => run("sync", p.id)}>
                      {busy === `sync:${p.id}` ? <Spinner className="size-4" /> : <RefreshCw className="size-4" />} {tr({ ar: "مزامنة الآن", en: "Sync now" })}
                    </Button>
                  )}
                  <Button variant="outline" className="h-10 rounded-full px-4" disabled={!!busy} onClick={() => run("refresh", p.id)}>
                    {busy === `refresh:${p.id}` && <Spinner className="size-4" />} {tr({ ar: "تحديث", en: "Refresh" })}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
        <p className="text-sm text-muted-foreground">{tr({ ar: "المزامنة تجلب آخر إصدار من المصدر؛ التحديث يعيد بناء أرقام الحاسبة والمؤشرات من البيانات المخزنة. كلاهما يُسجّل في سجل التدقيق.", en: "Sync pulls the provider's latest release; refresh rebuilds the calculator and indicator figures from the stored data. Both go to the audit log." })}</p>
      </section>

      <section aria-labelledby="upload-h" className="flex flex-col gap-4 rounded-3xl border bg-card p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="upload-h" className="text-lg font-semibold">{tr({ ar: "رفع ملف CSV", en: "Upload a CSV" })}</h2>
            <p className="text-sm text-muted-foreground">{tr({ ar: "يُقرأ الملف ويُفحص في متصفحك أولاً، ثم يُفحص مرة أخرى عند الحفظ.", en: "The file is read and checked in your browser first, then checked again when saved." })}</p>
          </div>
          <Button variant="outline" className="h-10 rounded-full" onClick={() => downloadCsv("market-data-columns.csv", [[...MARKET_COLUMNS]])}>
            <Download className="size-4" /> {tr({ ar: "قالب الأعمدة", en: "Column template" })}
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="md-provider">{tr({ ar: "المصدر", en: "Provider" })}</FieldLabel>
            <SelectField id="md-provider" value={provider} onValueChange={(v) => setProvider(v as MarketProviderId)} options={providers.map((p) => ({ value: p.id, label: tr(p.name) }))} />
            <FieldDescription>{tr({ ar: "الرفع يستبدل صفوف هذا المصدر.", en: "An upload replaces this provider's rows." })}</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="md-file">{tr({ ar: "الملف", en: "File" })}</FieldLabel>
            <input
              ref={fileRef}
              id="md-file"
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void read(f)
                else setParsed(null)
              }}
              className="h-11 w-full rounded-md border bg-background px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-muted file:px-3 file:text-sm"
            />
            <FieldDescription>
              <span dir="ltr">{MARKET_COLUMNS.join(", ")}</span> · {tr({ ar: `حتى ${num("ar", MARKET_MAX_ROWS)} صف. الرواتب شهرية بالريال؛ القطاع والمدينة والمستوى بالاسم أو المعرّف.`, en: `Up to ${MARKET_MAX_ROWS} rows. Monthly salaries in riyals; sector, city and level by name or id.` })}
            </FieldDescription>
          </Field>
        </div>

        {parsed && parsed.missing.length > 0 && (
          <p role="alert" className="rounded-2xl bg-destructive-soft px-4 py-3 text-sm text-destructive">
            {tr({ ar: "أعمدة ناقصة:", en: "Missing columns:" })} <span dir="ltr">{parsed.missing.join(", ")}</span>
          </p>
        )}

        {parsed && parsed.missing.length === 0 && (
          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-3 gap-3 rounded-2xl bg-muted p-4 text-sm">
              <div><dt className="text-muted-foreground">{tr({ ar: "الصفوف", en: "Rows" })}</dt><dd className="text-lg font-semibold tabular">{num(lang, parsed.rows.length)}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "صحيحة", en: "Valid" })}</dt><dd className="text-lg font-semibold tabular text-success">{num(lang, valid.length)}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "بها خطأ", en: "With errors" })}</dt><dd className={cn("text-lg font-semibold tabular", invalid.length && "text-destructive")}>{num(lang, invalid.length)}</dd></div>
            </dl>
            {parsed.tooMany && <p className="text-sm text-destructive">{tr({ ar: `قُرئت أول ${num("ar", MARKET_MAX_ROWS)} صف فقط. قسّم الملف لرفع الباقي.`, en: `Only the first ${MARKET_MAX_ROWS} rows were read. Split the file to upload the rest.` })}</p>}

            <div className="overflow-x-auto rounded-2xl border">
              <table className="w-full min-w-[40rem] text-sm">
                <caption className="px-4 pt-3 text-start text-muted-foreground">{tr({ ar: "معاينة أول 8 صفوف", en: "Preview of the first 8 rows" })}</caption>
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="px-3 py-2 text-start font-medium">#</th>
                    {MARKET_COLUMNS.map((c) => <th key={c} className="px-3 py-2 text-start font-medium" dir="ltr">{c}</th>)}
                    <th className="px-3 py-2 text-start font-medium">{tr({ ar: "الفحص", en: "Check" })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {parsed.rows.slice(0, 8).map((r) => (
                    <tr key={r.line} className={cn(r.error && "bg-destructive-soft/60")}>
                      <td className="px-3 py-2 tabular text-muted-foreground">{r.line}</td>
                      {MARKET_COLUMNS.map((c) => <td key={c} className="px-3 py-2">{r.cells[c] || "—"}</td>)}
                      <td className={cn("px-3 py-2", r.error ? "text-destructive" : "text-success")}>{r.error ? tr(r.error) : tr({ ar: "سليم", en: "OK" })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {invalid.length > 0 && (
              <section className="flex flex-col gap-1.5 text-sm">
                <h3 className="font-semibold">{tr({ ar: "أول الأخطاء", en: "First errors" })}</h3>
                <ul className="flex flex-col gap-1">
                  {invalid.slice(0, 6).map((r) => <li key={r.line} className="text-destructive">{tr({ ar: `السطر ${r.line}: `, en: `Line ${r.line}: ` })}{tr(r.error!)}</li>)}
                </ul>
              </section>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button className="h-11 rounded-full px-6" disabled={valid.length === 0 || busy === "upload"} onClick={save}>
                {busy === "upload" ? <Spinner className="size-4" /> : <Upload className="size-4" />}
                {invalid.length
                  ? tr({ ar: `احفظ الصفوف الصحيحة فقط (${num("ar", valid.length)})`, en: `Save the valid rows only (${valid.length})` })
                  : tr({ ar: `احفظ ${num("ar", valid.length)} صفاً`, en: `Save ${valid.length} rows` })}
              </Button>
              <Button variant="ghost" className="h-11 rounded-full" onClick={() => { setParsed(null); if (fileRef.current) fileRef.current.value = "" }}>{tr({ ar: "إلغاء", en: "Cancel" })}</Button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
