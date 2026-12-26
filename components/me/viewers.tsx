"use client"

import * as React from "react"
import Link from "next/link"
import { BadgeCheck, Eye, EyeOff, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Section } from "@/components/page-header"
import { CompanyMark } from "@/components/jobs/job-row"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { exampleFor } from "@/lib/data"
import { ago, companyById, SECTORS } from "@/lib/data"
import { PROFILE_VIEWS, PROFILE_VIEWS_WEEK, type ProfileView } from "@/lib/data/student"
import { num } from "@/lib/i18n"

/** Whether this person sees their viewers (Settings → Privacy, on by default). */
export function useShowsViewers() {
  const account = useAccount()
  return (account?.answers?.showViews as boolean | undefined) ?? true
}

export function ProfileViewers() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const shows = useShowsViewers()
  const [range, setRange] = React.useState<"week" | "month">("week")
  if (!account) return null
  const visibility = ((account.answers.profile as { visibility?: string } | undefined)?.visibility ?? "companies") as "companies" | "public"

  // A new account: nobody has viewed it yet (example accounts in lib/data/examples.ts come with views).
  if (!exampleFor(account.email)) {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4 rounded-3xl border bg-card p-6">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-muted"><Eye className="size-5" /></span>
        <div className="flex flex-col gap-1">
          <span className="text-lg font-semibold">{tr({ ar: "لم يشاهد أحد ملفك بعد", en: "Nobody has viewed your profile yet" })}</span>
          <p className="leading-relaxed text-muted-foreground">{tr({ ar: "حين تفتح شركة أو جامعة ملفك يظهر هنا اسمها ومن أين وصلت إليه. الملف المكتمل يظهر أكثر في البحث.", en: "When a company or university opens your profile, its name and how it found you show here. A complete profile shows up more in search." })}</p>
        </div>
        <Button render={<Link href="/me/profile" />} variant="outline" className="h-11 rounded-full px-5">{tr({ ar: "أكمل ملفك", en: "Complete your profile" })}</Button>
      </div>
    )
  }

  if (!shows) {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4 rounded-3xl border bg-card p-6">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-muted"><EyeOff className="size-5" /></span>
        <div className="flex flex-col gap-1">
          <span className="text-lg font-semibold">{tr({ ar: "أوقفت «من شاهد ملفي»", en: "You turned off \"Who viewed my profile\"" })}</span>
          <p className="leading-relaxed text-muted-foreground">{tr({ ar: "لا ترى من فتح ملفك، ولا تظهر زيارتك لملفات الآخرين. ما زلت ترى العدد الأسبوعي فقط.", en: "You don't see who opened your profile, and your visits to others don't show. You still see the weekly count." })}</p>
          <p className="text-sm text-muted-foreground tabular">{lang === "ar" ? `${num(lang, PROFILE_VIEWS_WEEK)} مشاهدة هذا الأسبوع` : `${num(lang, PROFILE_VIEWS_WEEK)} views this week`}</p>
        </div>
        <Button render={<Link href="/me/settings" />} variant="outline" className="h-11 rounded-full px-5">{tr({ ar: "تغيير في الإعدادات", en: "Change in settings" })}</Button>
      </div>
    )
  }

  const list = PROFILE_VIEWS.filter((v) => (range === "week" ? v.days < 7 : v.days < 30))
  const named = list.filter((v) => !v.private).length
  const companies = list.filter((v) => v.company && companyById(v.company).verified).length

  const who = (v: ProfileView) => {
    if (v.company) {
      const c = companyById(v.company)
      return { title: tr(c.name), mark: tr(c.name), verified: c.verified, sector: tr(SECTORS[c.sector]) }
    }
    return { title: v.org ? tr(v.org) : tr(v.viewer), mark: v.org ? tr(v.org) : "", verified: false, sector: "" }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs value={range} onValueChange={(v) => setRange(v as "week" | "month")}>
            <TabsList className="h-11">
              <TabsTrigger value="week" className="h-9 px-4">{tr({ ar: "هذا الأسبوع", en: "This week" })}</TabsTrigger>
              <TabsTrigger value="month" className="h-9 px-4">{tr({ ar: "آخر 30 يوماً", en: "Last 30 days" })}</TabsTrigger>
            </TabsList>
          </Tabs>
          <span className="text-sm text-muted-foreground">
            {range === "week"
              ? tr({ ar: `${PROFILE_VIEWS_WEEK} مشاهدة، منها ${companies} شركات موثقة`, en: `${PROFILE_VIEWS_WEEK} views, including ${companies} verified companies` })
              : tr({ ar: `${named} جهات بالاسم خلال الشهر`, en: `${named} named viewers this month` })}
          </span>
        </div>

        <Section>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {list.map((v) => {
              const w = who(v)
              return (
                <li key={v.id} className="flex items-start gap-3 px-4 py-4 md:px-5">
                  {v.private ? (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted" aria-hidden><Lock className="size-4 text-muted-foreground" /></span>
                  ) : (
                    <CompanyMark name={w.mark || w.title} />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-1.5 font-medium">
                      {v.private ? tr(v.viewer) : v.company ? <Link href={`/companies/${v.company}`} className="rounded-sm hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">{w.title}</Link> : w.title}
                      {w.verified && <BadgeCheck className="size-4 text-muted-foreground" aria-label={tr({ ar: "منشأة موثقة", en: "Verified company" })} />}
                    </span>
                    {!v.private && <span className="text-sm text-ink-soft">{tr(v.viewer)}{w.sector ? ` · ${w.sector}` : ""}</span>}
                    <span className="text-sm text-muted-foreground">{tr(v.via)}</span>
                  </div>
                  <span className="shrink-0 text-sm text-muted-foreground tabular">{tr(ago(v.days))}</span>
                </li>
              )
            })}
          </ul>
          {range === "week" && (
            <p className="px-2 text-sm text-muted-foreground">
              {tr({ ar: `و${PROFILE_VIEWS_WEEK - list.length} مشاهدة أخرى من أعضاء على موك هب لا تظهر أسماؤهم، تُحسب في المجموع فقط.`, en: `Plus ${PROFILE_VIEWS_WEEK - list.length} more views from MockHub members whose names don't show; they count in the total only.` })}
            </p>
          )}
        </Section>
      </div>

      <aside className="flex flex-col gap-3 rounded-3xl border bg-card p-5 lg:sticky lg:top-24 lg:self-start">
        <span className="font-semibold">{tr({ ar: "كيف تعمل هذه القائمة", en: "How this list works" })}</span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {visibility === "public"
            ? tr({ ar: "ملفك عام: من يفتحه دون حساب يُحسب في المجموع ولا يظهر اسمه.", en: "Your profile is public: people without an account count in the total but aren't named." })
            : tr({ ar: "ملفك للشركات الموثقة فقط، فكل من يظهر هنا منشأة أو جهة على موك هب.", en: "Your profile is for verified companies only, so everyone here is a company or organisation on MockHub." })}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "بعض الشركات تتصفح بخصوصية، فترى قطاعها فقط. وزيارتك لملفات الآخرين تظهر لهم بالطريقة نفسها.", en: "Some companies browse privately, so you see only their sector. Your visits to others show to them the same way." })}</p>
        <Button render={<Link href="/me/settings" />} variant="ghost" className="h-11 rounded-full">{tr({ ar: "إعدادات الخصوصية", en: "Privacy settings" })}</Button>
      </aside>
    </div>
  )
}
