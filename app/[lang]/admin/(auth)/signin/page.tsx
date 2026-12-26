import { redirect } from "next/navigation"
import { AdminSignInForm } from "@/components/admin/sign-in-form"
import { readAdminSession, readSecondStep } from "@/lib/server/admin-auth"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const dynamic = "force-dynamic"

export default async function AdminSignIn({ params, searchParams }: PageProps<"/[lang]/admin/signin">) {
  const lang = await langOf(params)
  if (await readAdminSession()) redirect("/")
  const wantsCode = (await searchParams).step === "code"
  const step = wantsCode && (await readSecondStep()) ? "code" : "password"
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold">
        {step === "code" ? tx(lang, { ar: "الخطوة الثانية", en: "Second step" }) : tx(lang, { ar: "تسجيل الدخول", en: "Sign in" })}
      </h1>
      {step === "code" && (
        <p className="text-sm leading-relaxed text-muted-foreground">{tx(lang, { ar: "اكتب الرمز المكوّن من 6 أرقام من تطبيق المصادقة.", en: "Enter the 6-digit code from your authenticator app." })}</p>
      )}
      <AdminSignInForm step={step} />
    </div>
  )
}
