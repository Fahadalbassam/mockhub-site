import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { AdminHeader } from "@/components/admin/parts"
import { SupportInbox } from "@/components/admin/support-inbox"
import { loadSupportThreads } from "@/lib/server/admin-store"
import { canDecide } from "@/lib/data/admin-roles"

export const metadata = { title: "صندوق الدعم" }

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin/support">) {
  const lang = await langOf(params)
  const session = await guardSection("support")
  if (!session) return <NotForRole lang={lang} />
  const t = (await searchParams).t
  const threads = await loadSupportThreads()
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "صندوق الدعم", en: "Support inbox" }} line={{ ar: "محادثات الأفراد والمنشآت والجامعات مع فريق الدعم. كل رد وملاحظة وتغيير يُسجّل في سجل التدقيق.", en: "Conversations people, companies and universities start with support. Every reply, note and change goes to the audit log." }} />
      <SupportInbox initial={threads} me={session.email} canAct={canDecide(session.role, "support")} start={typeof t === "string" ? t : undefined} />
    </>
  )
}
