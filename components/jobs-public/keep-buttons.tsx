"use client"

import { useSignInGate } from "@/components/auth/sign-in-gate"
import { toast } from "@/lib/toast"
import { Bookmark, BookmarkCheck, Check, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useKeptIds } from "@/components/jobs-public/use-kept"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/** Saved posts live on the account. */
export function useSavedPosts() {
  return useKeptIds("savedPosts")
}

/** Followed companies live on the account. */
export function useFollowing() {
  return useKeptIds("following")
}

/** Signed out: the sign-in sheet opens on the same page, then the action runs. */
function useSignInPrompt() {
  const gate = useSignInGate("jobs")
  return (line: { ar: string; en: string }, run: () => void) => gate.require(run, { title: line })
}

export function SavePostButton({ id, withLabel = false, className }: { id: string; withLabel?: boolean; className?: string }) {
  const tr = useT()
  const { account, has, toggle } = useSavedPosts()
  const ask = useSignInPrompt()
  const on = !!account && has(id)
  const label = on ? tr({ ar: "محفوظ", en: "Saved" }) : tr({ ar: "احفظ", en: "Save" })
  const Icon = on ? BookmarkCheck : Bookmark
  const click = () => {
    if (account === undefined) return
    if (account === null) return ask({ ar: "سجّل الدخول لحفظ المقالات والعودة إليها", en: "Sign in to save posts and come back to them" }, () => { toggle(id); toast(tr({ ar: "حُفظ في محفوظاتك", en: "Saved to your list" })) })
    const now = toggle(id)
    toast(now ? tr({ ar: "حُفظ في محفوظاتك", en: "Saved to your list" }) : tr({ ar: "أُزيل من المحفوظات", en: "Removed from saved" }), { action: { label: tr({ ar: "تراجع", en: "Undo" }), onClick: () => toggle(id) } })
  }
  return withLabel ? (
    <Button type="button" variant={on ? "secondary" : "outline"} aria-pressed={on} onClick={click} className={cn("h-11 rounded-full px-4", className)}>
      <Icon className="size-4" />{label}
    </Button>
  ) : (
    <Button type="button" variant="ghost" size="icon" aria-pressed={on} aria-label={on ? tr({ ar: "إلغاء الحفظ", en: "Unsave" }) : tr({ ar: "احفظ المقال", en: "Save post" })} onClick={click} className={cn("size-10 rounded-full", className)}>
      <Icon className="size-5" />
    </Button>
  )
}

export function FollowButton({ id, className }: { id: string; className?: string }) {
  const tr = useT()
  const { account, has, toggle } = useFollowing()
  const ask = useSignInPrompt()
  const on = !!account && has(id)
  return (
    <Button
      type="button"
      variant={on ? "secondary" : "outline"}
      aria-pressed={on}
      className={cn("h-10 rounded-full px-4", className)}
      onClick={() => {
        if (account === undefined) return
        if (account === null) return ask({ ar: "سجّل الدخول لمتابعة الشركة", en: "Sign in to follow this company" }, () => { toggle(id); toast(tr({ ar: "تتابع الشركة الآن. نخبرك عند نشر وظيفة.", en: "You're following this company. We'll tell you when it posts a job." })) })
        const now = toggle(id)
        toast(now ? tr({ ar: "تتابع الشركة الآن. نخبرك عند نشر وظيفة.", en: "You're following this company. We'll tell you when it posts a job." }) : tr({ ar: "ألغيت المتابعة", en: "Unfollowed" }))
      }}
    >
      {on ? <Check className="size-4" /> : <Plus className="size-4" />}
      {on ? tr({ ar: "تتابعها", en: "Following" }) : tr({ ar: "متابعة", en: "Follow" })}
    </Button>
  )
}
