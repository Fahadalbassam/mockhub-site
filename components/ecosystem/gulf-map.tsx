"use client"

import { useLang } from "@/components/providers/lang"
import { GULF_LABELS, GULF_VB } from "@/lib/data/gulf-map"
import { cn } from "@/lib/utils"

/*
 * The Gulf in grey hexagons, with the routes into Al-Ahsa. The drawing is a
 * text-free SVG; the names are HTML on top, so they keep the site's font and a
 * readable size on phones (where the small cities step back).
 */

const STYLE = {
  country: "text-[0.7rem] font-medium text-[#4A463F] sm:text-sm",
  sea: "text-[0.65rem] text-[#8C877D] sm:text-sm",
  faint: "hidden text-xs text-[#8C877D] sm:block",
  major: "text-xs font-semibold text-[#1F1D1A] sm:text-base",
  sub: "hidden text-xs text-[#4A463F] md:block",
  small: "hidden text-xs font-medium text-[#1F1D1A] md:block",
}
const SHIFT = { start: "-100%", middle: "-50%", end: "0%" }

export function GulfMap({ className }: { className?: string }) {
  const lang = useLang()
  const [x0, y0, w, h] = GULF_VB
  return (
    <figure className={cn("overflow-hidden rounded-3xl bg-[#FAFAF8]", className)}>
      <div className="relative" style={{ aspectRatio: `${w} / ${h}` }} dir="ltr">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/scenes/gulf-map.svg" alt="" width={w} height={h} loading="lazy" decoding="async" className="absolute inset-0 size-full" />
        {GULF_LABELS.map((l) => (
          <span
            key={l.ar + l.x}
            dir={lang === "ar" ? "rtl" : "ltr"}
            className={cn("absolute whitespace-nowrap leading-none [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_4px_#fff]", STYLE[l.k], l.k === "sea" && "[text-shadow:none]", l.en === "Saudi Arabia" && "hidden sm:block")}
            style={{ left: `${((l.x - x0) / w) * 100}%`, top: `${((l.y - y0) / h) * 100}%`, transform: `translate(${SHIFT[l.a]}, -80%)${l.rot ? ` rotate(${l.rot}deg)` : ""}`, transformOrigin: "50% 80%" }}
          >
            {lang === "ar" ? l.ar : l.en}
          </span>
        ))}
      </div>
    </figure>
  )
}
