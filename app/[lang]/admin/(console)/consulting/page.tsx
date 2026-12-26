import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader, DecisionBadge, DecisionButtons, loadAdmin } from "@/components/admin/parts"
import { REQUESTS } from "@/lib/admin-data"

export const metadata = { title: "طلبات الاستشارة" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("consulting"))) return <NotForRole lang={lang} />
  const { decisions } = await loadAdmin()
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "طلبات الاستشارة", en: "Consulting requests" }} line={{ ar: "من قسم الاستشارات في الموقع الرئيسي.", en: "From the consulting section on the hub." }} />
      <ul className="flex flex-col gap-3">
        {REQUESTS.consulting.map((r) => (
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
