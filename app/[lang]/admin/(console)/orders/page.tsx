import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader, DecisionBadge, DecisionButtons, loadAdmin } from "@/components/admin/parts"
import { REQUESTS } from "@/lib/admin-data"

export const metadata = { title: "طلبات سيرة" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("orders"))) return <NotForRole lang={lang} />
  const { decisions } = await loadAdmin()
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "طلبات سيرة", en: "Seerah orders" }} line={{ ar: "بطاقات سيرة وستاندات موك هب.", en: "Seerah cards and MockHub Stands." }} />
      <ul className="flex flex-col gap-3">
        {REQUESTS.orders.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-5 md:flex-row md:items-center">
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold">{tx(lang, r.org)} <DecisionBadge lang={lang} value={decisions[`request:${r.id}`] ?? (r.state === "handled" || r.state === "shipped" ? "handled" : undefined)} /></span>
              <span className="text-sm text-muted-foreground">{tx(lang, r.what)} · {tx(lang, r.when)}</span>
            </span>
            <DecisionButtons lang={lang} k={`request:${r.id}`} options={[{ value: "handled", label: { ar: "تمت المعالجة", en: "Mark handled" }, primary: true }]} />
          </li>
        ))}
      </ul>
    </>
  )
}
