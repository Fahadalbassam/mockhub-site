import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { AdminHeader } from "@/components/admin/parts"
import { AnnouncementsAdmin } from "@/components/admin/announcements-admin"
import { listAnnouncements } from "@/lib/server/admin-store"
import { canDecide } from "@/lib/data/admin-roles"

export const metadata = { title: "الإعلانات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const session = await guardSection("announcements")
  if (!session) return <NotForRole lang={lang} />
  const sent = await listAnnouncements()
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "الإعلانات", en: "Announcements" }} line={{ ar: "إشعار قصير يصل إلى أدوار مختارة في منتج واحد أو في كل المنتجات. كل إرسال يُسجّل في سجل التدقيق.", en: "A short notice to chosen roles on one product or all of them. Every send goes to the audit log." }} />
      <AnnouncementsAdmin initial={sent} canSend={canDecide(session.role, "announcements")} />
    </>
  )
}
