"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { useLang, useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/* The city (and its CSS) loads as its own chunk, so it never blocks the first paint; the box below holds its size. */
const JobsCityScene = dynamic(() => import("@/components/scenes/jobs-city").then((m) => m.JobsCityScene), { ssr: false })

/**
 * A hero with the full Jobs city (Jobs home and hub /universities share it on purpose).
 * One copy and one scene, laid out by breakpoint:
 * - desktop: the hero is one screen high (under the top bar) and the whole city fits in it;
 *   wide screens see more of the pale skyline at the sides, and the copy sits over the sky.
 *   The city keeps its height (--city-h) at the bottom, and the copy keeps a space under it as tall
 *   as the university (--city-roof), so the hero grows on short screens instead of the two touching;
 * - phones and tablets: the copy first, then the whole city under it, shrunk to the screen's
 *   width (the board's 1440×900 framing, never cropped and never scrolled sideways).
 * While it rains, the copy steps aside where it sits over the sky (desktop only).
 * A product tower opens its product; a cloud makes it rain.
 */
export function CityHero({ children, className }: { children: React.ReactNode; className?: string }) {
  const lang = useLang()
  const tr = useT()
  const [raining, setRaining] = React.useState(false)
  const label = tr({ ar: "مدينة موك هب: الجامعة وجسرها إلى وظائف موك هب، والمكاتب حولها", en: "MockHub's city: the university and its bridge into MockHub Jobs, with the offices around it" })
  return (
    <section data-city-raining={raining} className={cn("city-hero relative flex flex-col border-b lg:block lg:min-h-[var(--city-h)] lg:overflow-hidden", className)}>
      {/* The copy: over the sky on desktop, above the band on phones */}
      <div className="relative z-10 lg:pointer-events-none">
        <div className="mx-auto flex max-w-7xl justify-start px-5 pb-8 pt-6 md:px-10 lg:pb-[var(--city-roof)] lg:pt-[clamp(2rem,9svh,7rem)]">
          <div className="jc-copy flex w-full flex-col gap-6 lg:pointer-events-auto lg:w-[46%] lg:max-w-xl lg:gap-5 xl:w-[42%] xl:gap-6">{children}</div>
        </div>
      </div>
      {/* The city: the whole drawing at the screen's width on phones, the whole hero on desktop */}
      <div className="relative aspect-[1440/900] w-full lg:absolute lg:inset-0 lg:aspect-auto">
        <JobsCityScene lang={lang} label={label} onRain={setRaining} className="absolute inset-0" />
      </div>
      <p className="px-5 py-3 text-center text-sm text-muted-foreground md:px-10 lg:hidden">{tr({ ar: "المس برجاً لتزور منتجه، أو سحابة لتمطر", en: "Tap a tower to visit its product, or a cloud to make it rain" })}</p>
    </section>
  )
}
