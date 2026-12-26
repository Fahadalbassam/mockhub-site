import type { Txt } from "@/lib/i18n"
import { t, CITIES, JOBS, COMPANIES, PEOPLE, TEAMS, CONVERSATIONS, companyById } from "@/lib/data"
import { flatten, JOBS_NAME, JOBS_PUBLIC, navFor, portalForRole, type Role } from "@/lib/routes"

export type SearchEntry = {
  id: string
  title: Txt
  /** Where it lives, e.g. وظائف موك هب › بوابة الشركة › التوظيف */
  trail: Txt[]
  group: Txt
  href: string
  keywords?: string
}

const GROUPS = {
  pages: t("الصفحات", "Pages"),
  public: t("صفحات وظائف موك هب", "MockHub Jobs pages"),
  jobs: t("الوظائف", "Jobs"),
  companies: t("الشركات", "Companies"),
  people: t("الكفاءات", "Talent"),
  teams: t("الفرق", "Teams"),
  messages: t("الرسائل", "Messages"),
}

export function buildIndex(role: Role | null): SearchEntry[] {
  const entries: SearchEntry[] = []
  if (role) {
    const portal = portalForRole(role)
    for (const { node, trail } of flatten(navFor(portal, role))) {
      entries.push({
        id: node.id, title: node.title, href: node.href!, group: GROUPS.pages,
        trail: [JOBS_NAME, portal.title, ...trail],
        keywords: node.keywords ? `${node.keywords.ar} ${node.keywords.en}` : undefined,
      })
    }
  }
  for (const node of JOBS_PUBLIC) {
    entries.push({ id: node.id, title: node.title, href: node.href!, group: GROUPS.public, trail: [JOBS_NAME], keywords: node.keywords ? `${node.keywords.ar} ${node.keywords.en}` : undefined })
  }
  const jobBase = role === "individual" || role === "student" ? "/me/jobs" : "/jobs"
  for (const j of JOBS) {
    const c = companyById(j.company)
    entries.push({
      id: j.id, title: j.title, href: `${jobBase}/${j.id}`, group: GROUPS.jobs,
      trail: [JOBS_NAME, t("الوظائف", "Jobs"), c.name],
      keywords: `${j.skills.join(" ")} ${c.name.ar} ${c.name.en} ${CITIES[j.city].ar} ${CITIES[j.city].en}`,
    })
  }
  for (const c of COMPANIES) {
    entries.push({ id: c.id, title: c.name, href: `/companies/${c.id}`, group: GROUPS.companies, trail: [JOBS_NAME, t("الشركات", "Companies")], keywords: `${CITIES[c.city].ar} ${CITIES[c.city].en}` })
  }
  for (const p of PEOPLE) {
    const href = role === "company" ? `/company/talent?p=${p.id}` : `/portfolio/${p.username}`
    entries.push({ id: p.id, title: p.name, href, group: GROUPS.people, trail: [JOBS_NAME, t("الكفاءات", "Talent"), p.headline], keywords: p.skills.join(" ") })
  }
  for (const team of TEAMS) {
    entries.push({ id: team.id, title: team.name, href: `/teams/${team.id}`, group: GROUPS.teams, trail: [JOBS_NAME, t("الفرق", "Teams"), team.field], keywords: team.skills.join(" ") })
  }
  if (role) {
    const base = portalForRole(role).base
    for (const m of CONVERSATIONS) {
      entries.push({ id: m.id, title: m.with, href: `${base}/messages?c=${m.id}`, group: GROUPS.messages, trail: [JOBS_NAME, t("الرسائل", "Messages")], keywords: `${m.last.ar} ${m.last.en}` })
    }
  }
  return entries
}
