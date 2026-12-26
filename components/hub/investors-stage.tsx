"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { MeetingBooking } from "@/components/hub/meeting-booking"
import { useT } from "@/components/providers/lang"

const Towers = dynamic(() => import("@/components/scenes/towers").then((m) => m.TowersScene))

/**
 * Investors: full width like the Jobs city. The sky runs edge to edge (the section's colour, the
 * same as the towers' own), the towers stand at the end side, and the meeting card sits at the start
 * side, never over them. Phones: the whole scene at the screen's width above the card.
 */
export function InvestorsStage({ title, line }: { title: string; line: string }) {
  const tr = useT()
  const [phone, setPhone] = React.useState<boolean | null>(null)
  // The towers mount once the page is idle: the heading and the form come first.
  React.useEffect(() => {
    const show = () => setPhone(matchMedia("(max-width: 1023px)").matches)
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(show, { timeout: 1500 })
    else setTimeout(show, 600)
  }, [])
  return (
    <section className="relative overflow-hidden border-b bg-[var(--hero-sky)]">
      <div className="relative h-[min(100vw,26rem)] lg:absolute lg:inset-y-0 lg:end-0 lg:h-auto lg:w-[44%]">
        {phone !== null && (
          <Towers
            variant="hub"
            touch={phone}
            eager
            className="size-full"
            label={tr({ ar: "أبراج منتجات موك هب", en: "MockHub's product towers" })}
          />
        )}
      </div>
      <div className="relative mx-auto flex max-w-7xl px-4 py-10 md:px-8 lg:min-h-[48rem] lg:items-center lg:py-16">
        <div className="flex w-full flex-col gap-6 lg:w-[54%] lg:max-w-2xl">
          <div className="flex flex-col gap-3">
            <h1 className="text-3xl font-semibold leading-tight md:text-[2.75rem]">{title}</h1>
            <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">{line}</p>
          </div>
          <MeetingBooking />
        </div>
      </div>
    </section>
  )
}
