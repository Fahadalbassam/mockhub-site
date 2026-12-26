"use client"

import Link from "next/link"
import { UserAvatar } from "@/components/shell/user-avatar"
import { Button } from "@/components/ui/button"
import { useT } from "@/components/providers/lang"
import { useProfile, usernameOf } from "@/components/me/profile"
import { PROFILE, type Entry } from "@/lib/data/personal"

/**
 * The public page of someone who joined in this browser (they aren't in the
 * seed list). It is built from their own account, so "Preview public profile"
 * always opens something. Anyone else sees the normal "not found" message.
 */
export function OwnPortfolio({ username }: { username: string }) {
  const tr = useT()
  const { account, stored } = useProfile()
  if (account === undefined) return <div aria-hidden className="mx-auto min-h-[60dvh] max-w-4xl" />
  if (!account || usernameOf(account.email) !== username)
    return (
      <div className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-2xl font-semibold">{tr({ ar: "لم نجد هذا الملف", en: "We couldn't find this profile" })}</h1>
        <p className="text-muted-foreground">{tr({ ar: "ربما غيّر صاحبه رابطه أو جعله خاصاً.", en: "Its owner may have changed the link or made it private." })}</p>
        <Button render={<Link href="/" />} className="h-11 rounded-full px-6">{tr({ ar: "العودة للرئيسية", en: "Back to home" })}</Button>
      </div>
    )
  const s = stored as { bio?: string; skills?: string[]; lists?: Partial<Record<"experience" | "education", Entry[]>> }
  const skills = s.skills ?? PROFILE.skills
  const experience = s.lists?.experience ?? PROFILE.experience
  const education = s.lists?.education ?? PROFILE.education
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10 px-4 py-10 md:px-8 md:py-14">
      <header className="flex flex-col gap-5 md:flex-row md:items-center">
        <UserAvatar name={account.name} className="size-24 [&_[data-slot=avatar-fallback]]:text-2xl" />
        <div className="flex flex-1 flex-col gap-2">
          <h1 className="text-3xl font-semibold">{account.name}</h1>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">{s.bio ?? tr(PROFILE.bio)}</p>
        </div>
      </header>
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{tr({ ar: "المهارات", en: "Skills" })}</h2>
        <ul className="flex flex-wrap gap-2">{skills.map((x) => <li key={x} className="rounded-full border px-3 py-1.5 text-sm" dir="ltr">{x}</li>)}</ul>
      </section>
      {[{ t: { ar: "الخبرة", en: "Experience" }, list: experience }, { t: { ar: "التعليم", en: "Education" }, list: education }].map((g) => g.list.length > 0 && (
        <section key={g.t.en} className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{tr(g.t)}</h2>
          <ul className="flex flex-col gap-3">
            {g.list.map((e) => (
              <li key={e.id} className="rounded-3xl border bg-card p-5">
                <span className="font-medium">{tr(e.title)}</span>
                <span className="block text-muted-foreground">{tr(e.org)} · {tr(e.period)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm text-muted-foreground">{tr({ ar: "هذه معاينة ملفك كما تراه الشركات الموثقة.", en: "This is your profile as verified companies see it." })}</p>
    </div>
  )
}
