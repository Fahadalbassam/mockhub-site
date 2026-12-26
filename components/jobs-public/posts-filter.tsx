"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SavePostButton, useSavedPosts } from "@/components/jobs-public/keep-buttons"
import { useLang, useT } from "@/components/providers/lang"
import type { Post } from "@/lib/data/posts"
import { ago } from "@/lib/data/core"
import { readTime } from "@/lib/count"
import { UserAvatar } from "@/components/shell/user-avatar"
import { cn } from "@/lib/utils"

const AUD = [
  { id: "all", label: { ar: "الكل", en: "All" } },
  { id: "universities", label: { ar: "الجامعات", en: "Universities" } },
  { id: "companies", label: { ar: "الشركات", en: "Companies" } },
  { id: "researchers", label: { ar: "الباحثون", en: "Researchers" } },
]

export function PostsFilter({ posts }: { posts: Post[] }) {
  const tr = useT()
  const lang = useLang()
  const [aud, setAud] = React.useState("all")
  const { account, ids: saved } = useSavedPosts()
  const shown = posts.filter((p) => (aud === "saved" ? saved.includes(p.id) : aud === "all" || p.audience === aud))
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {AUD.map((a) => <button key={a.id} type="button" aria-pressed={aud === a.id} onClick={() => setAud(a.id)} className={cn("h-11 rounded-full border px-4 text-sm", aud === a.id ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>{tr(a.label)}</button>)}
        {account && (
          <button type="button" aria-pressed={aud === "saved"} onClick={() => setAud("saved")} className={cn("h-11 rounded-full border px-4 text-sm", aud === "saved" ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>
            {tr({ ar: "المحفوظة", en: "Saved" })}{saved.length > 0 && <span className="tabular"> · {saved.length}</span>}
          </button>
        )}
      </div>
      {aud === "saved" && shown.length === 0 && (
        <p className="rounded-3xl border border-dashed p-10 text-center text-muted-foreground">{tr({ ar: "لم تحفظ مقالات بعد. اضغط علامة الحفظ على أي مقال لتجده هنا.", en: "No saved posts yet. Press the bookmark on any post to find it here." })}</p>
      )}
      {shown.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((p, i) => {
            const lead = i === 0 && shown.length > 2
            return (
              <li key={p.id} className={cn("relative", lead && "md:col-span-2 lg:col-span-3")}>
                <Link href={`/posts/${p.id}`} className={cn("group flex h-full flex-col gap-3 rounded-3xl border bg-card p-6 transition-colors hover:border-stone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", lead && "md:p-8")}>
                  <span className="pe-10 text-sm text-muted-foreground">{tr(p.kind)} · <span className="tabular">{readTime(lang, p.minutes)}</span></span>
                  <span className={cn("font-semibold leading-snug group-hover:underline group-hover:decoration-stone group-hover:underline-offset-4", lead ? "max-w-[30ch] text-2xl md:text-3xl" : "text-xl")}>{tr(p.title)}</span>
                  <span className={cn("leading-relaxed text-ink-soft", lead ? "max-w-[65ch] text-lg" : "line-clamp-3")}>{tr(p.excerpt)}</span>
                  <span className="mt-auto flex items-center gap-2.5 pt-2 text-sm">
                    <UserAvatar name={tr(p.author)} className="size-7" />
                    <span className="font-medium">{tr(p.author)}</span>
                    <span className="text-muted-foreground">· {tr(ago(p.days))}</span>
                  </span>
                </Link>
                <SavePostButton id={p.id} className="absolute end-3 top-3" />
              </li>
            )
          })}
        </ul>
      )}
      <form className="flex flex-col gap-3 rounded-3xl bg-paper-muted p-6 md:flex-row md:items-center" onSubmit={(e) => { e.preventDefault(); toast(tr({ ar: "اشتركت في النشرة الشهرية", en: "You're subscribed to the monthly newsletter" })); (e.currentTarget as HTMLFormElement).reset() }}>
        <div className="flex flex-1 flex-col gap-1">
          <span className="font-semibold">{tr({ ar: "النشرة الشهرية", en: "The monthly newsletter" })}</span>
          <span className="text-sm text-muted-foreground">{tr({ ar: "تقرير الرواتب وأهم الأبحاث، مرة في الشهر.", en: "The salary report and the best research, once a month." })}</span>
        </div>
        <Input type="email" required dir="ltr" inputMode="email" autoComplete="email" placeholder="name@example.com" className="h-11 md:w-72" aria-label={tr({ ar: "البريد الإلكتروني", en: "Email" })} />
        <Button type="submit" className="h-11 rounded-full px-6">{tr({ ar: "اشتراك", en: "Subscribe" })}</Button>
      </form>
    </div>
  )
}
