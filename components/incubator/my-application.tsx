"use client"

import { SignInButton } from "@/components/auth/sign-in-button"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { StateBadge } from "@/components/portal/state-badge"
import { useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"

const STAGES = [
  { ar: "أُرسل", en: "Sent" }, { ar: "قيد المراجعة", en: "Under review" }, { ar: "لقاء", en: "Meeting" }, { ar: "قرار", en: "Decision" },
]

export function MyApplication() {
  const account = useAccount()
  const tr = useT()
  // Reserve the signed-out card's height until the browser knows who is signed in (no jump).
  if (account === undefined) return <div aria-hidden className="min-h-40 rounded-3xl border bg-card" />
  if (account === null)
    return <SignInButton product="incubator" />
  if (account.role === "university")
    return (
      <div className="flex flex-col items-start gap-3 rounded-3xl border bg-card p-6">
        <p className="text-lg">{tr({ ar: "تسجّل الجامعة شركاتها الناشئة من بوابتها على وظائف موك هب، وتظهر هنا في المحفظة بعد اعتمادها.", en: "Universities register their startups from their MockHub Jobs portal; they appear in the portfolio once approved." })}</p>
        <Button render={<a href={siteUrl("jobs", "/university/incubator")} />} className="h-11 rounded-full px-6">{tr({ ar: "حاضنة الجامعة", en: "The university's incubator" })}</Button>
      </div>
    )
  const app = account.answers.incubator as Record<string, string> | undefined
  if (!app?.name)
    return (
      <div className="flex flex-col items-start gap-3 rounded-3xl border border-dashed p-8">
        <p className="text-lg">{tr({ ar: "لم تقدّم بعد.", en: "You haven't applied yet." })}</p>
        <Button render={<Link href="/apply" />} className="h-11 rounded-full px-6">{tr({ ar: "قدّم الآن", en: "Apply now" })}</Button>
      </div>
    )
  const submitted = app.submitted === "1"
  const at = submitted ? 1 : -1
  return (
    <div className="flex flex-col gap-5 rounded-3xl border bg-card p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xl font-semibold">{app.name}</span>
        <StateBadge tone={submitted ? "sand" : "outline"}>{submitted ? tr({ ar: "قيد المراجعة", en: "Under review" }) : tr({ ar: "مسودة", en: "Draft" })}</StateBadge>
      </div>
      {submitted ? (
        <ol className="grid grid-cols-4 gap-2">
          {STAGES.map((s, i) => (
            <li key={s.en} className="flex flex-col gap-2">
              <span className={cn("h-1.5 rounded-full", i <= at ? "bg-foreground" : "bg-muted")} />
              <span className={cn("text-sm", i <= at ? "font-medium" : "text-muted-foreground")}>{tr(s)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <Button render={<Link href="/apply" />} className="h-11 w-fit rounded-full px-6">{tr({ ar: "متابعة", en: "Continue" })}</Button>
      )}
    </div>
  )
}
