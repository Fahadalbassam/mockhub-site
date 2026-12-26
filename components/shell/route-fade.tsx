"use client"

import { usePublicPath } from "@/lib/use-public-path"
import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Gentle fade between pages. The first page of a visit renders still, so a
 * hard refresh never makes the content move; nothing under reduced motion.
 */
export function RouteFade({ children, className }: { children: React.ReactNode; className?: string }) {
  const path = usePublicPath()
  const [first] = React.useState(path)
  const animate = path !== first
  return (
    <div key={path} className={cn(animate && "animate-in fade-in-0 duration-200 ease-out motion-reduce:animate-none", className)}>
      {children}
    </div>
  )
}
