"use client"

import { Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/**
 * The top-bar launcher. The assistant panel itself loads only when it is first opened.
 * `compact`: the phone's icon-only version, the same size as the bar's other icons.
 */
export function AssistantButton({ onOpen, open, compact, className }: { onOpen: () => void; open?: boolean; compact?: boolean; className?: string }) {
  const tr = useT()
  const name = tr({ ar: "المساعد المهني", en: "Career assistant" })
  if (compact)
    return (
      <Button variant="ghost" size="icon" className={cn("size-10 rounded-full pointer-coarse:size-11", open && "bg-muted", className)} onClick={onOpen} aria-label={name} title={name} aria-expanded={open} aria-controls={open ? "career-assistant" : undefined}>
        <Compass className="size-5" aria-hidden />
      </Button>
    )
  return (
    <Button variant="ghost" className={cn("h-10 gap-2 rounded-full px-3 text-sm", open && "bg-muted", className)} onClick={onOpen} aria-expanded={open} aria-controls={open ? "career-assistant" : undefined}>
      <Compass className="size-4" aria-hidden />
      <span>{name}</span>
    </Button>
  )
}
