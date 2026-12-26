import Link from "next/link"
import { Lock } from "lucide-react"
import { readAdminSession } from "@/lib/server/admin-auth"
import { STAFF_ROLE_LABELS } from "@/lib/data/admin-roles"
import { tx, type Lang } from "@/lib/i18n"

/** What a staff member sees on a section their role doesn't cover. Calm, no error tone. */
export async function NotForRole({ lang }: { lang: Lang }) {
  const session = await readAdminSession()
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border bg-card px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-muted"><Lock className="size-5 text-muted-foreground" /></span>
      <h1 className="text-xl font-semibold">{tx(lang, { ar: "هذا القسم غير متاح لدورك", en: "This section isn't available for your role" })}</h1>
      <p className="leading-relaxed text-muted-foreground">
        {session
          ? tx(lang, { ar: `دورك في الإدارة: ${STAFF_ROLE_LABELS[session.role].ar}. إن احتجت هذا القسم فاطلبه من المدير العام.`, en: `Your admin role: ${STAFF_ROLE_LABELS[session.role].en}. If you need this section, ask the super admin.` })
          : tx(lang, { ar: "انتهت جلستك. سجّل الدخول من جديد.", en: "Your session has ended. Sign in again." })}
      </p>
      <Link href={session ? "/" : "/signin"} className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium hover:bg-muted">
        {session ? tx(lang, { ar: "العودة إلى النظرة العامة", en: "Back to the overview" }) : tx(lang, { ar: "تسجيل الدخول", en: "Sign in" })}
      </Link>
    </div>
  )
}
