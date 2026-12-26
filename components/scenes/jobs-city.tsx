"use client"

import * as React from "react"
import { SceneFrame } from "@/components/scenes/scene-frame"
import { goToSite } from "@/lib/handoff"
import type { Lang } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"
import "./jobs-city.css"

/*
 * The Jobs city (docs/design/README.md): the four product towers, the university with
 * one big bridge into the Jobs tower, smaller offices joined to Jobs by footbridges,
 * people walking, seven clouds. Drawn from board HubTowersUniversity into
 * public/scenes/jobs-city-{ar,en}.svg (colours are theme variables, jobs-city.css);
 * the drawing loads when the hero comes near the screen, so pages stay light.
 * Press any cloud: it rains for 5 seconds under one umbrella.
 * Press a product tower: it opens that product (the Jobs tower opens the job list).
 */

/** Where each product tower leads (data-product in the drawing). */
const TOWER_LINKS: Record<string, () => string> = {
  jobs: () => "/jobs",
  seerah: () => siteUrl("seerah", "/"),
  incubator: () => siteUrl("incubator", "/"),
  rihlati: () => siteUrl("hub", "/rihlati"),
}

export const CITY_RATIO = 1440 / 900

function CityArt({ lang, onRain }: { lang: Lang; onRain?: (raining: boolean) => void }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [raining, setRaining] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    let live = true
    fetch(`/scenes/jobs-city-${lang}.svg`)
      .then((r) => (r.ok ? r.text() : ""))
      .then((svg) => {
        if (live && box.current && svg.startsWith("<svg")) box.current.innerHTML = svg
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [lang])

  const rain = React.useCallback(() => {
    if (timer.current) return
    setRaining(true)
    onRain?.(true)
    timer.current = setTimeout(() => {
      setRaining(false)
      onRain?.(false)
      timer.current = null
    }, 5100)
  }, [onRain])
  React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  // Clouds are buttons inside the drawing (role="button", tabindex="0").
  const fromCloud = (t: EventTarget | null) => t instanceof Element && !!t.closest(".cloud")
  const towerLink = (t: EventTarget | null) => {
    const product = t instanceof Element ? t.closest(".tower[data-product]")?.getAttribute("data-product") : null
    return product ? TOWER_LINKS[product]?.() : undefined
  }
  return (
    <div
      ref={box}
      className="jc"
      data-mirror={lang === "en"}
      data-raining={raining}
      onClick={(e) => {
        if (fromCloud(e.target)) return rain()
        const href = towerLink(e.target)
        if (href) goToSite(href)
      }}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && fromCloud(e.target)) {
          e.preventDefault()
          rain()
        }
      }}
    />
  )
}

export function JobsCityScene({ lang, className, onRain, label, eager = false }: { lang: Lang; className?: string; onRain?: (raining: boolean) => void; label?: string; eager?: boolean }) {
  return (
    <SceneFrame interactive eager={eager} label={label} className={cn("bg-[var(--jc-efeae1)]", className)}>
      <CityArt lang={lang} onRain={onRain} />
    </SceneFrame>
  )
}
