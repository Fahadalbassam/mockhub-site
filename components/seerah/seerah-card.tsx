"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { MotionScope } from "@/components/providers/motion-scope"
import { Nfc, RotateCcw } from "lucide-react"
import { Tilt, TiltContent } from "@/components/animate-ui/primitives/effects/tilt"
import { SeerahMark } from "@/components/brand/logos"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

type CardPerson = { name: string; headline: string; city: string }

function Front({ p }: { p: CardPerson }) {
  return (
    <div className="card-face absolute inset-0 flex flex-col justify-between rounded-[1.4rem] border bg-[var(--seerah-card)] p-6 text-[var(--seerah-card-text)] shadow-[0_30px_60px_-30px_rgba(31,29,26,0.55)]">
      <div className="flex items-start justify-between">
        <SeerahMark className="size-9 text-[#D8C9AE]" />
        <Nfc className="size-6 text-[#8C877D]" aria-hidden />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-2xl font-semibold">{p.name}</span>
        <span className="text-sm text-[#C9C2B6]">{p.headline}</span>
        <span className="text-xs text-[#8C877D]">{p.city}</span>
      </div>
    </div>
  )
}

function Back({ qr, label }: { qr: string; label: string }) {
  return (
    <div className="card-face card-back absolute inset-0 flex items-center justify-between gap-4 rounded-[1.4rem] border bg-[#F5F2EC] p-6 text-[#1F1D1A]">
      <div className="flex h-full flex-col justify-between">
        <span className="text-sm font-semibold">{label}</span>
        <span className="flex items-center gap-2 text-xs text-[#4A463F]"><Nfc className="size-5" /> NFC</span>
      </div>
      <div className="aspect-square h-full overflow-hidden rounded-xl bg-[#FBF9F5] p-1.5" dangerouslySetInnerHTML={{ __html: qr }} />
    </div>
  )
}

/** Tilts with the pointer, flips on tap to the QR / NFC back. Still under reduced motion (flip is instant). */
function SeerahCardInner({ person, qr, className }: { person: CardPerson; qr: string; className?: string }) {
  const tr = useT()
  const reduce = useReducedMotion()
  const [flipped, setFlipped] = React.useState(false)
  const card = (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={flipped ? tr({ ar: "اعرض وجه البطاقة", en: "Show the front of the card" }) : tr({ ar: "اقلب البطاقة لرؤية رمز QR", en: "Flip the card to see the QR code" })}
      className="card-3d relative block aspect-[1.586] w-full rounded-[1.4rem] text-start [perspective:1000px]"
      data-flipped={flipped}
    >
      <Front p={person} />
      <Back qr={qr} label={tr({ ar: "سيرة موك هب · امسح أو المس", en: "MockHub Seerah · scan or tap" })} />
    </button>
  )
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div className="w-full max-w-sm">
        {reduce ? card : (
          <Tilt maxTilt={9} perspective={900}>
            <TiltContent>{card}</TiltContent>
          </Tilt>
        )}
      </div>
      <button type="button" onClick={() => setFlipped((f) => !f)} className="flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <RotateCcw className="size-4" /> {flipped ? tr({ ar: "الوجه الأمامي", en: "Front" }) : tr({ ar: "اقلب البطاقة", en: "Flip the card" })}
      </button>
    </div>
  )
}

/** The card's tilt loads Motion with the card only. */
export function SeerahCard(props: { person: CardPerson; qr: string; className?: string }) {
  return (
    <MotionScope>
      <SeerahCardInner {...props} />
    </MotionScope>
  )
}
