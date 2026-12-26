import { cookies } from "next/headers"
import { PortalShell } from "@/components/shell/portal-shell"

/** The investor space lives on the hub (mockhub.space/investor), in the same portal skeleton as every role. */
export default async function InvestorLayout({ children }: { children: React.ReactNode }) {
  const open = (await cookies()).get("sidebar_state")?.value !== "false"
  return <PortalShell defaultOpen={open}>{children}</PortalShell>
}
