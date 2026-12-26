import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { AdminHeader } from "@/components/admin/parts"
import { kvConnected } from "@/lib/server/kv"
import { staffList, totpConfigured } from "@/lib/server/admin-auth"
import { STAFF_ROLE_LABELS } from "@/lib/data/admin-roles"

export const metadata = { title: "الإعدادات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("settings"))) return <NotForRole lang={lang} />
  const rows = [
    { k: { ar: "مخزن الأحداث", en: "Event store" }, v: kvConnected ? { ar: "متصل", en: "Connected" } : { ar: "البيانات المباشرة غير متصلة؛ تُعرض بيانات المنصة المحفوظة.", en: "Live data not connected; showing the platform's stored data." } },
    { k: { ar: "التحقق بخطوتين", en: "Two-step sign-in" }, v: totpConfigured() ? { ar: "مفعّل", en: "On" } : { ar: "غير مفعّل", en: "Off" } },
    { k: { ar: "عناوين IP المسموحة", en: "Allowed IP addresses" }, v: { ar: `${(process.env.ADMIN_ALLOWED_IPS ?? "").split(",").filter(Boolean).length} عنوان`, en: `${(process.env.ADMIN_ALLOWED_IPS ?? "").split(",").filter(Boolean).length} address(es)` } },
    { k: { ar: "مدة الجلسة", en: "Session length" }, v: { ar: "ساعتان", en: "Two hours" } },
  ]
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "الإعدادات", en: "Settings" }} />
      <dl className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
        {rows.map((r) => (
          <div key={r.k.en} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:justify-between">
            <dt className="font-medium">{tx(lang, r.k)}</dt>
            <dd className="text-muted-foreground">{tx(lang, r.v)}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mb-3 mt-8 text-lg font-semibold">{tx(lang, { ar: "فريق الإدارة", en: "Admin staff" })}</h2>
      <p className="mb-3 text-sm text-muted-foreground">{tx(lang, { ar: "يُضاف الفريق وأدوارهم من متغير ADMIN_STAFF في Vercel. صاحب ADMIN_EMAIL مدير عام دائماً.", en: "Staff and their roles come from ADMIN_STAFF in Vercel. The ADMIN_EMAIL address is always super admin." })}</p>
      <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
        {staffList().map((m) => (
          <li key={m.email} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
            <span dir="ltr">{m.email}</span>
            <span className="text-sm text-muted-foreground">{tx(lang, STAFF_ROLE_LABELS[m.role])}{m.hash ? ` · ${tx(lang, { ar: "كلمة مرور خاصة", en: "own password" })}` : ""}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
