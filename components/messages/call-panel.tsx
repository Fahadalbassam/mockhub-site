"use client"

import Link from "next/link"
import { Maximize2, Mic, MicOff, PhoneOff, PictureInPicture2, Video, VideoOff } from "lucide-react"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useT } from "@/components/providers/lang"
import { useCall, useTick, clock } from "@/components/messages/call-provider"
import { cn } from "@/lib/utils"

export function CallPanel({ mode }: { mode: "inline" | "floating" | "pip" }) {
  const tr = useT()
  const ctx = useCall()
  useTick(!!ctx?.call)
  if (!ctx?.call) return null
  const { call, muted, camera } = ctx
  const time = clock(call)
  const big = mode === "inline"
  const btn = cn("flex items-center justify-center rounded-full transition-colors", big ? "size-14" : "size-11")
  return (
    <div
      role="region"
      aria-label={tr({ ar: "مكالمة جارية", en: "Call in progress" })}
      className={cn(
        "flex flex-col items-center justify-between bg-[var(--call-bg)] text-[var(--call-text)]",
        big ? "absolute inset-0 z-20 px-6 py-8" : "size-full gap-3 px-4 py-4",
      )}
    >
      <span className="text-center text-xs text-[#C9C2B6]">
        {call.video ? tr({ ar: "مكالمة مرئية", en: "Video call" }) : tr({ ar: "مكالمة صوتية", en: "Voice call" })} · {tr({ ar: "مشفرة داخل المملكة", en: "Encrypted, inside the Kingdom" })}
      </span>
      <div className="flex flex-col items-center gap-3">
        <div className={cn("rounded-full p-1.5", !time && "animate-pulse")}>
          <UserAvatar name={call.name} className={big ? "size-28 text-3xl [&_[data-slot=avatar-fallback]]:text-3xl" : "size-16 text-xl [&_[data-slot=avatar-fallback]]:text-xl"} />
        </div>
        <span className={cn("font-semibold", big ? "text-xl" : "text-base")}>{call.name}</span>
        <span className="tabular text-sm text-[#C9C2B6]" aria-live="polite">{time ?? tr({ ar: "يتصل…", en: "Calling…" })}</span>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={ctx.toggleMute} aria-pressed={muted} aria-label={muted ? tr({ ar: "إلغاء الكتم", en: "Unmute" }) : tr({ ar: "كتم", en: "Mute" })} className={cn(btn, muted ? "bg-[#F5F2EC] text-[#1A1816]" : "bg-[#2E2B27] hover:bg-[#3A3631]")}>
          {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
        </button>
        <button type="button" onClick={ctx.toggleCamera} aria-pressed={!camera} aria-label={camera ? tr({ ar: "إيقاف الكاميرا", en: "Camera off" }) : tr({ ar: "تشغيل الكاميرا", en: "Camera on" })} className={cn(btn, !camera ? "bg-[#F5F2EC] text-[#1A1816]" : "bg-[#2E2B27] hover:bg-[#3A3631]")}>
          {camera ? <Video className="size-5" /> : <VideoOff className="size-5" />}
        </button>
        {mode !== "pip" && ctx.canPopOut && (
          <button type="button" onClick={() => void ctx.popOut()} aria-label={tr({ ar: "افتح في نافذة عائمة", en: "Pop out to a floating window" })} className={cn(btn, "bg-[#2E2B27] hover:bg-[#3A3631]")}>
            <PictureInPicture2 className="size-5" />
          </button>
        )}
        <button type="button" onClick={ctx.end} aria-label={tr({ ar: "إنهاء المكالمة", en: "End call" })} className={cn(btn, "bg-[#9A3B33] text-white hover:bg-[#86322B]")}>
          <PhoneOff className="size-5" />
        </button>
      </div>
    </div>
  )
}

/** Anywhere else on the site: a small card in the corner, above the phone navigation, with a way back to the chat. */
export function CallFloating() {
  const tr = useT()
  const ctx = useCall()
  if (!ctx?.call) return null
  return (
    <div className="fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] end-4 z-[60] w-[17rem] overflow-hidden rounded-3xl shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] lg:bottom-6">
      <div className="h-[15.5rem]"><CallPanel mode="floating" /></div>
      <Link href={ctx.call.href} className="flex min-h-11 items-center justify-center gap-2 bg-[#24211E] text-sm text-[#F5F2EC] hover:bg-[#2E2B27]">
        <Maximize2 className="size-4" /> {tr({ ar: "العودة إلى المحادثة", en: "Back to the chat" })}
      </Link>
    </div>
  )
}
