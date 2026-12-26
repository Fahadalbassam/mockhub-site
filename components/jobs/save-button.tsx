"use client"

import { Bookmark } from "lucide-react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { cn } from "@/lib/utils"

export function SaveButton({ job, className, withLabel = false }: { job: string; className?: string; withLabel?: boolean }) {
  const account = useAccount()
  const gate = useSignInGate("jobs")
  const tr = useT()
  const saved = !!account?.saved.includes(job)
  const label = saved ? tr({ ar: "محفوظة", en: "Saved" }) : tr({ ar: "حفظ", en: "Save" })
  return (
    <Button
      variant={withLabel ? "outline" : "ghost"}
      size={withLabel ? "default" : "icon"}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : label}
      className={cn(withLabel ? "h-11 rounded-full px-5" : "size-10 rounded-full", className)}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        gate.require(
          (a) => {
            const was = a.saved.includes(job)
            updateAccount((x) => ({ saved: was ? x.saved.filter((y) => y !== job) : [...x.saved, job] }))
            toast(was ? tr({ ar: "أُزيلت من المحفوظة", en: "Removed from saved" }) : tr({ ar: "حُفظت الوظيفة", en: "Job saved" }))
          },
          { title: { ar: "سجّل الدخول لحفظ الوظيفة", en: "Sign in to save this job" } },
        )
      }}
    >
      <Bookmark className={cn("size-5", saved && "fill-current")} />
      {withLabel && label}
    </Button>
  )
}
