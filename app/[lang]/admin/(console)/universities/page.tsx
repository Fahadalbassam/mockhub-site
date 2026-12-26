import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { AdminHeader, loadAdmin } from "@/components/admin/parts"
import { UniversitiesAdmin } from "@/components/admin/universities-admin"
import { MOE_PUBLIC_UNIVERSITY_IDS, SAUDI_UNIVERSITIES, type RegistryUniversity, type UniStatus } from "@/lib/data/saudi-universities"
import { langOf } from "@/lib/page"
import { SEED_JOIN_REQUESTS, type JoinRequest } from "@/lib/data/education"

export const metadata = { title: "الجامعات" }

/** An approval from the verification queue (workspace:<id>, read by the public site) shows here too. */
const FROM_WORKSPACE: Record<string, UniStatus> = { approved: "active", suspended: "paused" }

function list(raw: string | undefined, seed: string[]) {
  if (!raw) return seed
  try {
    const v = JSON.parse(raw)
    return Array.isArray(v) ? v.map(String) : seed
  } catch {
    return seed
  }
}

export default async function UniversitiesPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("universities"))) return <NotForRole lang={lang} />
  const { decisions, events } = await loadAdmin()
  // Join requests from hub /universities (track "verification_request", kind university_join), plus earlier ones.
  const DAY = 86400000
  const live: (JoinRequest & { at: number })[] = events
    .filter((e) => e.type === "verification_request" && e.data.kind === "university_join")
    .map((e) => ({ id: e.id, university: String(e.data.university ?? "other"), otherName: e.data.name ? String(e.data.name) : undefined, email: String(e.data.email ?? ""), contact: String(e.data.contact ?? ""), role: String(e.data.role ?? "other"), message: e.data.message ? String(e.data.message) : undefined, daysAgo: 0, status: "new" as const, at: e.at }))
  const now = Date.UTC(2026, 11, 8, 9)
  const requests = [...live, ...SEED_JOIN_REQUESTS.map((r) => ({ ...r, at: now - r.daysAgo * DAY }))].map((r) => ({ ...r, status: (decisions[`joinreq:${r.id}`] as JoinRequest["status"] | undefined) ?? r.status }))
  // Staff changes (status, domains, admins, added universities) override the seed.
  const extra: RegistryUniversity[] = list(decisions["uniextra"], []).flatMap((s) => {
    try {
      const e = JSON.parse(s) as { id: string; ar: string; en: string; city: string; domain: string }
      return [{ id: e.id, name: { ar: e.ar, en: e.en || e.ar }, short: { ar: e.ar, en: e.en || e.ar }, city: { ar: e.city, en: e.city }, domains: [e.domain], kind: "private" as const, status: "not_on_platform" as UniStatus, verified: false, admins: [] }]
    } catch {
      return []
    }
  })
  const moe = new Set<string>(MOE_PUBLIC_UNIVERSITY_IDS)
  const universities = [...extra, ...SAUDI_UNIVERSITIES].map((u) => ({
    ...u,
    // The Ministry's public list decides public or private here (it includes KAUST).
    kind: moe.has(u.id) ? ("public" as const) : u.kind,
    status: (decisions[`unistatus:${u.id}`] as UniStatus | undefined) ?? FROM_WORKSPACE[decisions[`workspace:${u.id}`] ?? ""] ?? u.status,
    domains: list(decisions[`unidomains:${u.id}`], u.domains),
    admins: list(decisions[`uniadmins:${u.id}`], u.admins),
  }))
  return (
    <>
      <AdminHeader
        lang={lang}
        title={{ ar: "الجامعات", en: "Universities" }}
        line={{ ar: "كل الجامعات السعودية الحكومية والأهلية، ونطاقات بريدها، ومسؤولوها. نطاق الجامعة هو ما يعرّف طلابها ومنسوبيها عند الدخول.", en: "Every Saudi public and private university, its email domains and its admins. The domain is what recognises its students and staff at sign-in." }}
      />
      <UniversitiesAdmin initial={universities} requests={requests} />
    </>
  )
}
