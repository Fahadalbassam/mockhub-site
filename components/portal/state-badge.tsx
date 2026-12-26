import { cn } from "@/lib/utils"

const TONES = {
  neutral: "bg-muted text-foreground",
  sand: "bg-secondary text-secondary-foreground",
  ink: "bg-primary text-primary-foreground",
  success: "bg-success-soft text-success",
  danger: "bg-destructive-soft text-destructive",
  outline: "border text-muted-foreground",
} as const

export type Tone = keyof typeof TONES

export function StateBadge({ tone = "neutral", children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-medium", TONES[tone], className)}>{children}</span>
}

/** One mapping from lifecycle states to tones, used everywhere. */
export function toneOf(state: string): Tone {
  switch (state) {
    case "active": case "published": case "approved": case "running": case "registered": case "scheduled": case "submitted":
      return "sand"
    case "hired": case "done":
      return "success"
    case "rejected": case "returned": case "declined": case "cancelled":
      return "danger"
    case "interview": case "shortlisted":
      return "ink"
    case "draft": case "review": case "requested": case "paused":
      return "outline"
    default:
      return "neutral"
  }
}
