import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader, DecisionBadge, DecisionButtons, loadAdmin } from "@/components/admin/parts"
import { REQUESTS } from "@/lib/admin-data"
import Link from "next/link"
import { StateBadge } from "@/components/portal/state-badge"
import { INCUBATED, universityById } from "@/lib/data"
import { COMPANY_PROFILE, COMPANY_TYPES, subtypeLabel, type CompanyType } from "@/lib/data/education"
import { listRecords } from "@/lib/server/records"
import { cn } from "@/lib/utils"

export const metadata = { title: "طلبات الحاضنة" }

export default async function Page({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lang = await langOf(params)
  if (!(await guardSection("incubator"))) return <NotForRole lang={lang} />
  const { decisions } = await loadAdmin()
  const sp = await searchParams
  const want = sp.type === "knowledge" || sp.type === "application" ? (sp.type as CompanyType) : "all"
  // Incubated companies across universities: the seed list plus those registered on the platform.
  const registered = (await listRecords("company")).filter((c) => c.state === "registered")
  const companies = [
    ...registered.map((c) => ({ id: c.id, name: String(c.nameAr || c.nameEn), uni: String(c.university ?? "iau"), type: c.type as CompanyType, subtype: String(c.subtype), jobs: Number(c.jobs) || 0 })),
    ...INCUBATED.filter((c) => c.state === "registered").map((c) => ({ id: c.id, name: tx(lang, c.name), uni: "iau", type: COMPANY_PROFILE[c.id]?.type ?? ("application" as CompanyType), subtype: COMPANY_PROFILE[c.id]?.subtype ?? "", jobs: c.jobs })),
  ]
  const shown = companies.filter((c) => want === "all" || c.type === want)
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "طلبات الحاضنة", en: "Incubator applications" }} line={{ ar: "أفكار ومشاريع تقدمت للاحتضان.", en: "Ideas and projects applying for incubation." }} />
      <section className="mb-10 flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{tx(lang, { ar: "الشركات المحتضنة في الجامعات", en: "Companies incubated at universities" })}</h2>
        <div className="flex flex-wrap gap-2">
          {(["all", "knowledge", "application"] as const).map((t) => (
            <Link key={t} href={t === "all" ? "/incubator" : `/incubator?type=${t}`} aria-current={want === t ? "page" : undefined} className={cn("flex h-10 items-center rounded-full border px-4 text-sm", want === t ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>
              {t === "all" ? tx(lang, { ar: "الكل", en: "All" }) : tx(lang, COMPANY_TYPES[t])} <span className="ms-1.5 tabular opacity-70">{t === "all" ? companies.length : companies.filter((c) => c.type === t).length}</span>
            </Link>
          ))}
        </div>
        <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {shown.map((c) => {
            const sub = subtypeLabel(c.subtype)
            const u = universityById(c.uni)
            return (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3.5">
                <span className="flex flex-col">
                  <span className="font-medium">{c.name}</span>
                  <span className="text-sm text-muted-foreground">{u ? tx(lang, u.name) : c.uni} · {tx(lang, { ar: `${c.jobs} وظيفة`, en: `${c.jobs} jobs` })}</span>
                </span>
                <StateBadge tone="sand">{tx(lang, COMPANY_TYPES[c.type])}{sub ? ` · ${tx(lang, sub)}` : ""}</StateBadge>
              </li>
            )
          })}
        </ul>
      </section>
      <h2 className="mb-3 text-lg font-semibold">{tx(lang, { ar: "طلبات الاحتضان", en: "Incubation applications" })}</h2>
      <ul className="flex flex-col gap-3">
        {REQUESTS.incubator.map((r) => (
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
