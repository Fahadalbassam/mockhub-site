"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import type { QuickAnswers } from "@/lib/data/education"
import { cn } from "@/lib/utils"

/*
 * The /universities parts that carry data and form code (the value card with its salary
 * tables, the join form with every Saudi university) load when they come within a screen
 * of view, so the page's first load stays light. Each holds its size until then, so the
 * page doesn't move.
 */

const ValueCard = dynamic(() => import("@/components/education/quick-value").then((m) => m.ValueCard), { ssr: false })
const UniversityJoinForm = dynamic(() => import("@/components/education/join-form").then((m) => m.UniversityJoinForm), { ssr: false })

function useNear<T extends Element>() {
  const ref = React.useRef<T>(null)
  const [near, setNear] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!("IntersectionObserver" in window)) return setNear(true)
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: "800px 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, near] as const
}

export function NearValueCard({ answers, headingLevel, className }: { answers: QuickAnswers; headingLevel?: "h2" | "h3"; className?: string }) {
  const [ref, near] = useNear<HTMLDivElement>()
  return (
    <div ref={ref} className={cn(!near && "min-h-[19rem] rounded-[2rem] border bg-card", className)}>
      {near && <ValueCard answers={answers} headingLevel={headingLevel} />}
    </div>
  )
}

/** Keeps the #join anchor (the hero's «سجّل اهتمام جامعتك» lands here) before the form has loaded. */
export function NearJoinForm() {
  const [ref, near] = useNear<HTMLDivElement>()
  return (
    <div ref={ref} id="join" className={cn("scroll-mt-24", !near && "min-h-[42rem] rounded-[2rem] border bg-card md:min-h-[31rem]")}>
      {near && <UniversityJoinForm id="join-form" />}
    </div>
  )
}
