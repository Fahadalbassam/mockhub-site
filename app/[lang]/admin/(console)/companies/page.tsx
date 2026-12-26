import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { AdminHeader, formatTime, loadAdmin } from "@/components/admin/parts"
import { CompaniesAdmin } from "@/components/admin/companies-admin"
import { ADMIN_COMPANIES, type AdminCompany, type CompanyStatus } from "@/lib/data/admin-companies"
import { CITIES, COMPANIES, SECTORS, t, type CityId, type SectorId } from "@/lib/data"
import type { StoredEvent } from "@/lib/server/events"
import type { Lang } from "@/lib/i18n"
import { langOf } from "@/lib/page"

export const metadata = { title: "المنشآت" }

/** workspace:<id> is the canonical key (shared with the public site and the verification queue); company:<id> is older. */
const FROM_WORKSPACE: Record<string, CompanyStatus> = { approved: "verified", info_requested: "info_requested", suspended: "suspended", rejected: "suspended" }
const FROM_LEGACY: Record<string, CompanyStatus> = { verified: "verified", active: "verified", info_requested: "info_requested", suspended: "suspended" }

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined)
const ID = /^[a-z0-9-]{2,40}$/

/** Company verification requests from the public site (onboarding-flow) → company rows, newest first, one per workspace. */
function liveCompanies(events: StoredEvent[], known: Set<string>): AdminCompany[] {
  const out: AdminCompany[] = []
  for (const e of [...events].filter((x) => x.type === "verification_request" && x.data.kind === "company").sort((a, b) => b.at - a.at)) {
    const d = e.data
    const id = (str(d.id) ?? str(d.key)?.replace(/^workspace:/, ""))?.toLowerCase()
    if (!id || !ID.test(id) || id === "new" || known.has(id)) continue
    known.add(id)
    const cityId = str(d.city) as CityId | undefined
    const sector = str(d.sector) as SectorId | undefined
    const cr = str(d.cr) ?? ""
    const name = str(d.name) ?? str(d.person) ?? id
    const person = str(d.person) ?? name
    const email = str(d.email) ?? ""
    const when = (lang: Lang) => formatTime(lang, e.at)
    out.push({
      id,
      live: true,
      name: t(name, name),
      cr: cr || "—",
      city: cityId && CITIES[cityId] ? CITIES[cityId] : cityId ? t(cityId, cityId) : t("لم تُحدد", "Not given"),
      status: "pending",
      owner: { name: t(person, person), email },
      members: 1,
      team: [{ name: t(person, person), email, role: "owner" }],
      plan: sector && SECTORS[sector] ? t(`تجربة المنصة · ${SECTORS[sector].ar}`, `Platform trial · ${SECTORS[sector].en}`) : t("تجربة المنصة", "Platform trial"),
      billing: t("لم يُدفع بعد", "Not paid yet"),
      jobs: { active: 0, review: 0, closed: 0 },
      applicants: 0,
      hires: 0,
      reports: [],
      documents: cr ? [{ name: `cr-${cr}.pdf`, state: t("بانتظار المطابقة", "Awaiting match") }] : [],
      history: [{ text: t("طلب التوثيق من الموقع", "Verification requested on the site"), date: t(when("ar"), when("en")) }],
    })
  }
  return out
}

export default async function CompaniesPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("companies"))) return <NotForRole lang={lang} />
  const { decisions, events } = await loadAdmin()
  const known = new Set(ADMIN_COMPANIES.map((c) => c.id))
  // New workspaces from the public site first; staff decisions (verify, ask for more, suspend, restore) override every status.
  const companies = [...liveCompanies(events, known), ...ADMIN_COMPANIES].map((c) => {
    const status = FROM_WORKSPACE[decisions[`workspace:${c.id}`] ?? ""] ?? FROM_LEGACY[decisions[`company:${c.id}`] ?? ""]
    return status ? { ...c, status } : c
  })
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "المنشآت", en: "Companies" }} line={{ ar: "التوثيق بالسجل التجاري، والإيقاف والإعادة. كل قرار وكل فتح لملف منشأة يُسجّل في سجل التدقيق.", en: "Verification by commercial registration, suspension and restoring. Every decision and every company file opened goes to the audit log." }} />
      <CompaniesAdmin initial={companies} publicIds={COMPANIES.map((c) => c.id)} />
    </>
  )
}
