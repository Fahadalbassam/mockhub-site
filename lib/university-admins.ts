/*
 * University office access is by invitation only (docs/PLATFORM-LOGIC.md):
 * a MockHub admin or the university's owner invites the official address. This
 * seed covers the workspaces already on MockHub; admin invitations are stored
 * as `uniadmin:<email>` decisions and read through POST /api/status.
 */
import { SAUDI_UNIVERSITIES } from "@/lib/data/saudi-universities"

export const INVITED_UNIVERSITY_ADMINS = SAUDI_UNIVERSITIES.flatMap((u) => u.admins)

export function isInvitedUniversityAdmin(email: string) {
  return INVITED_UNIVERSITY_ADMINS.includes(email.trim().toLowerCase())
}
