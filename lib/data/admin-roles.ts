import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/*
 * MockHub staff roles (docs/PLATFORM-LOGIC.md → Admin). Shared by the server
 * (page and action checks) and the admin navigation (hiding what a role
 * can't use). The server is what enforces it; the nav only follows.
 */

export type StaffRole = "super_admin" | "moderator" | "data_editor" | "support"
export const STAFF_ROLES: StaffRole[] = ["super_admin", "moderator", "data_editor", "support"]

export const STAFF_ROLE_LABELS: Record<StaffRole, Txt> = {
  super_admin: t("مدير عام", "Super admin"),
  moderator: t("مشرف المحتوى والتوثيق", "Moderator"),
  data_editor: t("محرر البيانات", "Data editor"),
  support: t("الدعم", "Support"),
}

export type AdminSection =
  | "overview" | "verification" | "investors" | "events" | "people" | "companies" | "universities" | "moderation"
  | "data-quality" | "market-data" | "placements" | "orders" | "incubator" | "consulting" | "support"
  | "categories" | "reports" | "audit" | "settings" | "message-reports" | "announcements"

/** Who may open each section besides the super admin, who may open everything. */
const SECTION_ROLES: Record<AdminSection, StaffRole[]> = {
  overview: ["moderator", "data_editor", "support"],
  verification: ["moderator"],
  investors: ["moderator"],
  events: ["moderator", "support"],
  people: ["moderator", "support"],
  companies: ["moderator"],
  universities: ["data_editor"],
  moderation: ["moderator"],
  "data-quality": ["data_editor"],
  "market-data": ["data_editor"],
  placements: ["data_editor"],
  orders: ["support"],
  incubator: ["support"],
  consulting: ["support"],
  support: ["support"],
  // Reported messages: moderators only, so as few people as possible read private messages.
  "message-reports": ["moderator"],
  // Support can read what was sent to users; only the super admin sends.
  announcements: ["support"],
  categories: ["data_editor"],
  reports: [],
  audit: [],
  settings: [],
}

export function canSee(role: StaffRole | undefined, section: AdminSection) {
  if (!role) return false
  return role === "super_admin" || SECTION_ROLES[section].includes(role)
}

/** Sections whose decisions a role may take (people is read-only for everyone but the super admin). */
const DECIDES: Partial<Record<AdminSection, StaffRole[]>> = {
  verification: ["moderator"],
  investors: ["moderator"],
  companies: ["moderator"],
  moderation: ["moderator"],
  universities: ["data_editor"],
  "market-data": ["data_editor"],
  categories: ["data_editor"],
  orders: ["support"],
  incubator: ["support"],
  consulting: ["support"],
  support: ["support"],
  "message-reports": ["moderator"],
}

export function canDecide(role: StaffRole | undefined, section: AdminSection) {
  if (!role) return false
  return role === "super_admin" || (DECIDES[section] ?? []).includes(role)
}

/**
 * The section a decision key belongs to, so a role can only decide what its
 * sections hold. Seed job reviews are request:j<number>; everything else
 * under request: is a support, order, incubator or consulting request.
 */
export function sectionOfKey(key: string): AdminSection | null {
  const at = key.indexOf(":")
  const prefix = at < 0 ? key : key.slice(0, at)
  const id = at < 0 ? "" : key.slice(at + 1)
  switch (prefix) {
    case "workspace": case "faculty": case "university": return "verification"
    case "company": return "companies"
    case "investor": return "investors"
    case "job": case "report": return "moderation"
    case "person": return "people"
    case "request": return /^j\d+$/.test(id) ? "moderation" : "support"
    case "thread": return "support"
    case "msgreport": return "message-reports"
    default: return null
  }
}

/** Where each private-view target lives, for the "viewed" audit entries. */
export function sectionOfView(target: string): AdminSection | null {
  const prefix = target.split(":")[0]
  if (prefix === "university") return "universities"
  return sectionOfKey(target)
}
