import { cookies } from "next/headers"
import { PortalShell } from "@/components/shell/portal-shell"

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const open = (await cookies()).get("sidebar_state")?.value !== "false"
  return <PortalShell defaultOpen={open}>{children}</PortalShell>
}
