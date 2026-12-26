"use client"

import { TowersScene } from "@/components/scenes/towers"

/**
 * Older names for the MockHub towers, kept so existing imports work.
 * The scene itself lives in components/scenes/towers.tsx.
 */
export function MockHubTowers({ className, layout = "spread", label }: { className?: string; layout?: "spread" | "packed"; label?: string }) {
  return <TowersScene variant={layout === "spread" ? "hub" : "panel"} className={className} label={label} eager />
}

export const Skyline = ({ className }: { className?: string; towers?: number }) => <MockHubTowers layout="packed" className={className} />
