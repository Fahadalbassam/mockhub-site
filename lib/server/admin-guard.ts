import "server-only"
import { readAdminSession, type AdminSession } from "@/lib/server/admin-auth"
import { canDecide, canSee, type AdminSection } from "@/lib/data/admin-roles"

/** The session when its role may open this section, otherwise null (the page shows "not available for your role"). */
export async function guardSection(section: AdminSection): Promise<AdminSession | null> {
  const session = await readAdminSession()
  return session && canSee(session.role, section) ? session : null
}

/** The session when its role may take decisions in this section. Every server action checks this. */
export async function guardDecision(section: AdminSection): Promise<AdminSession | null> {
  const session = await readAdminSession()
  return session && canDecide(session.role, section) ? session : null
}
