import { notFound, redirect } from "next/navigation"
import QRCode from "qrcode"
import { newTotpSecret } from "@/lib/server/totp"
import { readSecondStep, totpConfigured } from "@/lib/server/admin-auth"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const dynamic = "force-dynamic"

/**
 * One-time authenticator setup. Only exists while ADMIN_TOTP_SECRET is unset;
 * once the secret is saved in Vercel, this page returns 404.
 */
export default async function AdminSetup({ params }: PageProps<"/[lang]/admin/setup">) {
  const lang = await langOf(params)
  if (totpConfigured()) notFound()
  // Only right after a correct email and password.
  if (!(await readSecondStep())) redirect("/signin")
  const secret = newTotpSecret()
  const label = encodeURIComponent(`MockHub admin:${process.env.ADMIN_EMAIL ?? "staff"}`)
  const uri = `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent("MockHub")}&algorithm=SHA1&digits=6&period=30`
  const svg = await QRCode.toString(uri, { type: "svg", margin: 1, color: { dark: "#1F1D1A", light: "#FFFFFF" } })
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold">{tx(lang, { ar: "إعداد تطبيق المصادقة", en: "Set up your authenticator" })}</h1>
      <ol className="flex list-decimal flex-col gap-2 ps-5 text-sm leading-relaxed text-muted-foreground">
        <li>{tx(lang, { ar: "امسح الرمز بتطبيق المصادقة.", en: "Scan the code with your authenticator app." })}</li>
        <li>{tx(lang, { ar: "انسخ المفتاح إلى متغير ADMIN_TOTP_SECRET في Vercel ثم أعد النشر.", en: "Copy the key into ADMIN_TOTP_SECRET in Vercel, then redeploy." })}</li>
        <li>{tx(lang, { ar: "بعدها تختفي هذه الصفحة، ويطلب الدخول الرمز في كل مرة.", en: "This page then disappears, and sign-in asks for the code every time." })}</li>
      </ol>
      <div className="mx-auto w-52 overflow-hidden rounded-2xl border" dangerouslySetInnerHTML={{ __html: svg }} />
      <code className="block select-all break-all rounded-xl bg-muted p-3 text-center text-sm" dir="ltr">{secret}</code>
      <p className="text-xs text-muted-foreground">{tx(lang, { ar: "يتغير المفتاح عند تحديث الصفحة. استخدم الأخير الذي مسحته.", en: "The key changes if you reload. Use the last one you scanned." })}</p>
    </div>
  )
}
