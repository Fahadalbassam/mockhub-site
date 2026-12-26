"use client"

import * as React from "react"
import { Check, Nfc } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StandFigure } from "@/components/brand/figures"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/** The card meets the stand: an NFC pulse, then the profile opens on MockHub Jobs. */
export function TapDemo() {
  const tr = useT()
  const [phase, setPhase] = React.useState<"idle" | "tap" | "shown">("idle")
  const [onScreen, setOnScreen] = React.useState(false)
  const [tapKey, setTapKey] = React.useState(0)
  const box = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<number | undefined>(undefined)
  const run = React.useCallback(() => {
    window.clearTimeout(timer.current)
    setTapKey((k) => k + 1)
    setPhase("tap")
    timer.current = window.setTimeout(() => setPhase("shown"), 1500)
  }, [])
  // The rings play only while the demo is on screen: once when it first comes into view, then on each tap.
  React.useEffect(() => {
    const el = box.current
    if (!el) return
    let played = false
    const io = new IntersectionObserver(([e]) => {
      setOnScreen(e.isIntersecting)
      if (e.isIntersecting && !played && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        played = true
        run()
      }
    }, { threshold: 0.5 })
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer.current)
    }
  }, [run])
  return (
    <div ref={box} data-onscreen={onScreen} className="grid items-center gap-8 rounded-[2rem] border bg-card p-6 md:grid-cols-2 md:p-10">
      <div className="relative flex h-72 items-end justify-center">
        <button type="button" onClick={run} disabled={phase === "tap"} className="relative rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label={tr({ ar: "المس البطاقة بالستاند", en: "Tap the card on the stand" })}>
          <StandFigure className="size-56" active />
          {phase === "tap" && (
            <span key={tapKey} className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2" aria-hidden>
              {[0, 1, 2].map((i) => <span key={i} className="nfc-ring absolute left-1/2 top-1/2 -ml-10 -mt-10 size-20 rounded-full border-2 border-foreground/50" />)}
            </span>
          )}
        </button>
        <div
          aria-hidden
          className={cn(
            "absolute h-16 w-24 rounded-lg bg-[var(--seerah-card)] shadow-lg transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            phase === "idle" ? "end-2 top-2 rotate-6" : "left-1/2 top-[30%] -translate-x-1/2 rotate-0",
          )}
        >
          <Nfc className="m-2 size-5 text-[#8C877D]" />
        </div>
      </div>
      <div className="flex flex-col gap-4" aria-live="polite">
        <h3 className="text-2xl font-semibold">{tr({ ar: "المسها بالستاند", en: "Tap it on the stand" })}</h3>
        {phase === "shown" ? (
          <div className="flex flex-col gap-3 rounded-2xl bg-muted p-4">
            <span className="flex items-center gap-2 text-sm text-success"><Check className="size-4" /> {tr({ ar: "قُرئت البطاقة", en: "Card read" })}</span>
            <div className="flex items-center gap-3">
              <UserAvatar name={tr({ ar: "سارة الغامدي", en: "Sara Alghamdi" })} />
              <div className="flex flex-col">
                <span className="font-semibold">{tr({ ar: "سارة الغامدي", en: "Sara Alghamdi" })}</span>
                <span className="text-sm text-muted-foreground">{tr({ ar: "مطورة واجهات أمامية · الخبر", en: "Front-end developer · Khobar" })}</span>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">{tr({ ar: "انتقل ملفها إلى متقدمي نماء الرقمية بعلامة «قابلناها في المعرض».", en: "Her profile went to Namaa Digital's applicants, marked \"met at the career fair\"." })}</span>
          </div>
        ) : (
          <p className="leading-relaxed text-muted-foreground">{tr({ ar: "في معرض التوظيف، يلمس الطالب بطاقته بستاند الشركة، فيظهر ملفه على وظائف موك هب ويصل إلى قائمة متقدميها.", en: "At a career fair, a student taps their card on the company's stand; their profile opens on MockHub Jobs and lands in the company's applicants." })}</p>
        )}
        <Button className="h-11 w-fit rounded-full px-6" onClick={phase === "shown" ? () => setPhase("idle") : run} disabled={phase === "tap"}>
          {phase === "shown" ? tr({ ar: "مرة أخرى", en: "Again" }) : tr({ ar: "جرّب اللمسة", en: "Try a tap" })}
        </Button>
      </div>
    </div>
  )
}
