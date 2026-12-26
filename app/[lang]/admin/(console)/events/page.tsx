import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { AdminHeader, EventList, loadAdmin } from "@/components/admin/parts"

export const metadata = { title: "النشاط المباشر" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("events"))) return <NotForRole lang={lang} />
  const { events, live } = await loadAdmin()
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "النشاط المباشر", en: "Live activity" }} line={live ? { ar: "كل ما يرسله الموقع العام: حسابات، طلبات، حجوزات.", en: "Everything the public site sends: accounts, requests, bookings." } : { ar: "سجل النشاط الأخير.", en: "Recent activity log." }} />
      <EventList lang={lang} events={events} />
    </>
  )
}
