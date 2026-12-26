"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import "./scenes.css"

/*
 * Every illustrated scene (towers, office, Seerah stand, plane, incubator
 * cells) sits in one SceneFrame:
 * - the box keeps its size from the first paint (aspect ratio), so nothing shifts;
 * - the art mounts only when it comes near the screen (scenes below the fold load late);
 * - all CSS animation inside pauses while off screen (data-playing="false");
 * - prefers-reduced-motion stops it entirely (see scenes.css).
 * Scenes animate transform and opacity only, with eased curves.
 */

export function SceneFrame({
  ratio,
  className,
  eager = false,
  label,
  interactive = false,
  children,
}: {
  /** The scene holds its own buttons (clouds, plane, towers): keep it in the accessibility tree. */
  interactive?: boolean
  /** width / height of the art, e.g. 600 / 900 */
  ratio?: number
  className?: string
  /** Mount immediately (scenes visible on first paint, like sign-in panels). */
  eager?: boolean
  /** Accessible description; without it the scene is decorative. */
  label?: string
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [near, setNear] = React.useState(eager)
  const [playing, setPlaying] = React.useState(false)

  // A slot can become the visible one after first render (e.g. phone vs desktop art).
  React.useEffect(() => {
    if (eager) setNear(true)
  }, [eager])

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setPlaying(e.isIntersecting)
        if (e.isIntersecting) setNear(true)
      },
      { rootMargin: "200px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      data-scene=""
      data-playing={playing}
      role={interactive ? undefined : label ? "img" : undefined}
      aria-label={interactive ? undefined : label}
      aria-hidden={interactive || label ? undefined : true}
      className={cn("relative overflow-hidden", className)}
      style={ratio ? { aspectRatio: String(ratio) } : undefined}
    >
      {near ? children : null}
    </div>
  )
}
