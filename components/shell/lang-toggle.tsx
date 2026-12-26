"use client"

import { switchLang, useLang } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

export function LangToggle({ className }: { className?: string }) {
  const lang = useLang()
  const next = lang === "ar" ? "en" : "ar"
  return (
    <button
      type="button"
      onClick={() => switchLang(next)}
      lang={next}
      className={cn("h-11 min-w-11 rounded-full border border-input px-4 text-[0.95rem] transition-colors hover:bg-muted", className)}
    >
      {next === "en" ? "EN" : "ع"}
    </button>
  )
}
