import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { AdminHeader, loadAdmin } from "@/components/admin/parts"
import { MessageReports } from "@/components/admin/message-reports"
import { MESSAGE_REPORTS, MESSAGE_REPORT_DECISIONS, type MessageReportDecision } from "@/lib/data/admin-message-reports"
import { canDecide } from "@/lib/data/admin-roles"

export const metadata = { title: "رسائل مُبلَّغ عنها" }

export default async function Page({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const lang = await langOf(params)
  const session = await guardSection("message-reports")
  if (!session) return <NotForRole lang={lang} />
  const r = (await searchParams).r
  const { decisions } = await loadAdmin()
  const decided: Record<string, MessageReportDecision> = {}
  for (const report of MESSAGE_REPORTS) {
    const v = decisions[`msgreport:${report.id}`]
    if ((MESSAGE_REPORT_DECISIONS as readonly string[]).includes(v)) decided[report.id] = v as MessageReportDecision
  }
  // Open reports first, newest first.
  const reports = [...MESSAGE_REPORTS].sort((a, b) => Number(!!decided[a.id]) - Number(!!decided[b.id]) || a.days - b.days)
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "رسائل مُبلَّغ عنها", en: "Reported messages" }} line={{ ar: "رسائل أبلغ عنها أحد طرفي المحادثة. إزالة أو تنبيه أو رفض، وكل قرار يُسجّل في سجل التدقيق.", en: "Messages reported by someone in the conversation. Remove, warn or dismiss; every decision goes to the audit log." }} />
      <MessageReports reports={reports} decisions={decided} canAct={canDecide(session.role, "message-reports")} start={typeof r === "string" ? r : undefined} />
    </>
  )
}
