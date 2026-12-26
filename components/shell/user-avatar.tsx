import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

export function nameInitials(name: string) {
  const parts = name.replace(/^(د\.|م\.|أ\.)\s*/, "").split(/\s+/).filter(Boolean)
  if (!parts.length) return "؟"
  return parts.slice(0, 2).map((p) => p.replace(/^ال(?=..)/, "")[0]).join("").toUpperCase()
}

/** Initials on sand: we never show stock photos of people. */
export function UserAvatar({ name, className, tone = "sand" }: { name: string; className?: string; tone?: "sand" | "ink" | "muted" }) {
  return (
    <Avatar className={cn("size-9", className)}>
      <AvatarFallback
        className={cn(
          "text-[0.8rem] font-semibold",
          tone === "sand" && "bg-sand text-[#1F1D1A]",
          tone === "ink" && "bg-primary text-primary-foreground",
          tone === "muted" && "bg-muted text-foreground",
        )}
      >
        {nameInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
