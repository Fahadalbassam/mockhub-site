import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { GroupMark } from "@/components/brand/logos"
import { AdminNav } from "@/components/admin/admin-nav"
import { LangToggle } from "@/components/shell/lang-toggle"
import { ThemeToggle } from "@/components/shell/theme-toggle"
import { PREVIEW_EMAIL, readAdminSession } from "@/lib/server/admin-auth"
import { AdminSignOut } from "@/components/admin/sign-out"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { STAFF_ROLE_LABELS } from "@/lib/data/admin-roles"
import { loadAdmin } from "@/components/admin/parts"
import { waitingCounts } from "@/lib/server/admin-queues"

export const metadata: Metadata = { title: { default: "إدارة موك هب", template: "%s · إدارة موك هب" }, robots: { index: false, follow: false } }
export const dynamic = "force-dynamic"

export default async function AdminConsoleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const session = await readAdminSession()
  if (!session) redirect("/signin")
  // Small counts beside the queues that wait on this role, from the rows the pages show.
  const { events, decisions } = await loadAdmin()
  const counts = await waitingCounts(session.role, events, decisions)
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 flex h-16 print:hidden items-center gap-3 border-b bg-background/95 px-4 pt-safe md:px-6">
        <GroupMark className="size-8" />
        <span className="font-semibold">{tx(lang, { ar: "إدارة موك هب", en: "MockHub admin" })}</span>
        <span className="ms-auto hidden flex-col items-end text-sm leading-tight sm:flex">
          <span className="text-muted-foreground" dir={session.email === PREVIEW_EMAIL ? undefined : "ltr"}>{session.email === PREVIEW_EMAIL ? tx(lang, { ar: "معاينة مفتوحة", en: "Open preview" }) : session.email}</span>
          <span className="text-xs text-muted-foreground">{tx(lang, STAFF_ROLE_LABELS[session.role])}</span>
        </span>
        <ThemeToggle className="size-10 rounded-full" />
        <LangToggle className="h-10" />
        {session.email !== PREVIEW_EMAIL && <AdminSignOut label={tx(lang, { ar: "تسجيل الخروج", en: "Sign out" })} />}
      </header>
      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="contents print:hidden"><AdminNav role={session.role} counts={counts} /></div>
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  )
}
