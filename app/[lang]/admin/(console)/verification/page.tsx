import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx, type Lang, type Txt } from "@/lib/i18n"
import { AdminHeader, DecisionBadge, DecisionButtons, formatTime, loadAdmin } from "@/components/admin/parts"
import type { QueueItem } from "@/lib/admin-data"
import { verificationRows, type VerificationRow } from "@/lib/server/admin-queues"

export const metadata = { title: "طابور التوثيق" }

const KIND: Record<QueueItem["kind"], Txt> = { university: { ar: "جامعة", en: "University" }, company: { ar: "منشأة", en: "Company" }, faculty: { ar: "عضو هيئة تدريس", en: "Faculty" } }
type Row = VerificationRow

function Item({ lang, q, decision }: { lang: Lang; q: Row; decision?: string }) {
  return (
    <li className="flex flex-col gap-3 rounded-3xl border bg-card p-5 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2 font-semibold">{tx(lang, q.name)} <span className="text-sm font-normal text-muted-foreground">{tx(lang, KIND[q.kind])}</span> <DecisionBadge lang={lang} value={decision} /></span>
        {q.detail.ar && <span className="text-sm text-muted-foreground">{tx(lang, q.detail)}</span>}
        <span className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
          {q.by && <span dir="ltr">{q.by}</span>}
          {q.at && <span className="tabular">{formatTime(lang, q.at)}</span>}
        </span>
      </div>
      <DecisionButtons
        lang={lang}
        k={q.id}
        options={[
          { value: "approved", label: { ar: "موافقة", en: "Approve" }, primary: true },
          { value: "info_requested", label: { ar: "طلب معلومات", en: "Request info" } },
          { value: "rejected", label: { ar: "رفض", en: "Reject" } },
        ]}
      />
    </li>
  )
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("verification"))) return <NotForRole lang={lang} />
  const { decisions, events } = await loadAdmin()
  // New requests from the public site first, then the ones already waiting.
  const rows: Row[] = verificationRows(events)
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "طابور التوثيق", en: "Verification queue" }} line={{ ar: "الجامعات والمنشآت يوثقها فريق موك هب؛ أعضاء هيئة التدريس يوثقهم مكتب جامعتهم.", en: "MockHub verifies universities and companies; faculty are verified by their university office." }} />
      <ul className="flex flex-col gap-3">
        {rows.map((q) => <Item key={q.id} lang={lang} q={q} decision={decisions[q.id]} />)}
      </ul>
    </>
  )
}
