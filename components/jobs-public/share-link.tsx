"use client"

import { toast } from "@/lib/toast"
import { CopyButton } from "@/components/animate-ui/components/buttons/copy"
import { useT } from "@/components/providers/lang"
import { siteUrl } from "@/lib/sites"

export function ShareLink({ path }: { path: string }) {
  const tr = useT()
  return (
    <CopyButton content={siteUrl("jobs", path)} variant="outline" size="lg" className="size-11 rounded-full" aria-label={tr({ ar: "نسخ الرابط", en: "Copy link" })} onCopiedChange={(c: boolean) => c && toast(tr({ ar: "نُسخ الرابط", en: "Link copied" }))} />
  )
}
