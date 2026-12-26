"use client"

import { Nfc } from "lucide-react"
import { SeerahMark } from "@/components/brand/logos"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/** The card's front as it will be printed, following the name typed. */
export function CardPreview({ name, line, className }: { name: string; line?: string; className?: string }) {
  const tr = useT()
  return (
    <div className={cn("flex aspect-[1.586] w-full max-w-sm flex-col justify-between rounded-[1.4rem] border bg-[var(--seerah-card)] p-6 text-[var(--seerah-card-text)] shadow-[0_30px_60px_-34px_rgba(31,29,26,0.55)]", className)} aria-label={tr({ ar: `معاينة البطاقة باسم ${name}`, en: `Card preview for ${name}` })} role="img">
      <div className="flex items-start justify-between">
        <SeerahMark className="size-9 text-[#D8C9AE]" />
        <Nfc className="size-6 text-[#8C877D]" aria-hidden />
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-2xl font-semibold">{name}</span>
        <span className="truncate text-xs text-[#A39D92]">{line ?? tr({ ar: "سيرة موك هب", en: "MockHub Seerah" })}</span>
      </div>
    </div>
  )
}
