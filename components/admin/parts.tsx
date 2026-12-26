import { Button } from "@/components/ui/button"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { decide } from "@/lib/server/admin-actions"
import { allDecisions, listEvents, memoryEvents, type StoredEvent } from "@/lib/server/events"
import { kvConnected } from "@/lib/server/kv"
import { ADMIN_EVENT_LABELS, SEED_EVENTS } from "@/lib/admin-data"
import { tx, type Lang, type Txt } from "@/lib/i18n"

export async function loadAdmin() {
  const live = await listEvents()
  const events = (live && live.length ? live : [...memoryEvents(), ...(SEED_EVENTS as StoredEvent[])]).slice()
  const decisions = await allDecisions()
  return { events, decisions, live: kvConnected }
}

export function AdminHeader({ lang, title, line }: { lang: Lang; title: Txt; line?: Txt }) {
  return (
    <div className="mb-6 flex flex-col gap-1.5">
      <h1 className="text-2xl font-semibold">{tx(lang, title)}</h1>
      {line && <p className="text-muted-foreground">{tx(lang, line)}</p>}
    </div>
  )
}

export function DecisionButtons({ lang, k, options }: { lang: Lang; k: string; options: { value: string; label: Txt; primary?: boolean }[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <form key={o.value} action={decide}>
          <input type="hidden" name="key" value={k} />
          <input type="hidden" name="value" value={o.value} />
          <Button type="submit" size="sm" variant={o.primary ? "default" : "outline"} className="h-9 rounded-full px-4">{tx(lang, o.label)}</Button>
        </form>
      ))}
    </div>
  )
}

const DECISION_TONE: Record<string, Tone> = { approved: "success", verified: "success", invited: "ink", rejected: "danger", handled: "neutral", meeting: "sand", info_requested: "sand", suspended: "danger", removed: "danger", dismissed: "neutral" }
const DECISION_LABEL: Record<string, Txt> = {
  approved: { ar: "تمت الموافقة", en: "Approved" }, rejected: { ar: "مرفوض", en: "Rejected" }, verified: { ar: "موثق", en: "Verified" },
  invited: { ar: "تمت الدعوة", en: "Invited" }, handled: { ar: "تمت المعالجة", en: "Handled" }, meeting: { ar: "اجتماع محدد", en: "Meeting set" },
  info_requested: { ar: "طُلبت معلومات", en: "Info requested" }, suspended: { ar: "موقوف", en: "Suspended" },
  removed: { ar: "أُزيل", en: "Taken down" }, dismissed: { ar: "رُفض البلاغ", en: "Dismissed" },
}

export function DecisionBadge({ lang, value }: { lang: Lang; value?: string }) {
  if (!value) return null
  return <StateBadge tone={DECISION_TONE[value] ?? "neutral"}>{tx(lang, DECISION_LABEL[value] ?? { ar: value, en: value })}</StateBadge>
}

export function formatTime(lang: Lang, at: number) {
  return new Date(at).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Riyadh" })
}

export function EventList({ lang, events }: { lang: Lang; events: StoredEvent[] }) {
  return (
    <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
      {events.map((e) => (
        <li key={e.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3.5">
          <span className="flex flex-col">
            <span className="font-medium">{tx(lang, ADMIN_EVENT_LABELS[e.type] ?? { ar: e.type, en: e.type })}</span>
            <span className="text-sm text-muted-foreground" dir="ltr">{Object.entries(e.data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join("+") : String(v)}`).join(" · ")}</span>
          </span>
          <span className="text-sm tabular text-muted-foreground">{formatTime(lang, e.at)}</span>
        </li>
      ))}
    </ul>
  )
}

export function SimpleTable({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-3xl border bg-card">
      <table className="w-full min-w-[36rem] text-sm">
        <thead>
          <tr className="border-b text-muted-foreground">{head.map((h) => <th key={h} className="px-5 py-3 text-start font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="px-5 py-3.5 align-middle">{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  )
}
