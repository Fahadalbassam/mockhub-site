"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { ViewTransition } from "react"
import { SceneFrame } from "@/components/scenes/scene-frame"
import { useAuthSteps, useStepList } from "@/components/auth/auth-steps"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/*
 * The art beside the one sign-in form, per product (docs/design/README.md,
 * "One sign-in per product"). Each scene is its own chunk, so a page only
 * loads the art it shows.
 */

export type ArtProduct = "hub" | "jobs" | "seerah" | "incubator"

const Towers = dynamic(() => import("@/components/scenes/towers").then((m) => m.TowersScene))
const Office = dynamic(() => import("@/components/scenes/office").then((m) => m.OfficeScene))
const Stand = dynamic(() => import("@/components/scenes/seerah-stand").then((m) => m.SeerahStandScene))
const Cells = dynamic(() => import("@/components/scenes/incubator-cells").then((m) => m.IncubatorCellsScene))

type Crop = "band" | "strip" | undefined

export function ProductArt({
  product,
  className,
  crop,
  still = false,
  playKey,
  named = false,
}: {
  product: ArtProduct
  className?: string
  crop?: Crop
  /** Phones: no running loops. */
  still?: boolean
  /** Bump to play the scene's moment (rain, card tap). */
  playKey?: number
  /** Carries the "welcome-scene" name for the zoom into home. */
  named?: boolean
}) {
  const tr = useT()
  const { registering } = useAuthSteps()
  const { index } = useStepList()
  const progress = registering ? index : 0

  let art: React.ReactNode
  if (product === "hub") {
    art = <Towers variant="panel" crop={crop ?? "full"} mobile={still} rainKey={playKey} progress={progress} eager={named} className="size-full" label={tr({ ar: "أبراج منتجات موك هب", en: "MockHub's product towers" })} />
  } else {
    const scene =
      product === "jobs" ? <Office crop={crop} still={still} progress={progress} playKey={playKey} />
      : product === "seerah" ? <Stand crop={crop} still={still} progress={progress} playKey={playKey} />
      : <Cells crop={crop} still={still} />
    art = (
      <SceneFrame eager={named} className="size-full" label={tr(product === "jobs" ? { ar: "مكتب وظائف موك هب", en: "The MockHub Jobs office" } : product === "seerah" ? { ar: "ستاند موك هب يقرأ بطاقة سيرة", en: "The MockHub Stand reading a Seerah card" } : { ar: "خلايا حاضنة موك هب الرقمية", en: "The MockHub Digital Incubator cells" })}>
        {scene}
      </SceneFrame>
    )
  }

  const box = <div className={cn("size-full", className)}>{art}</div>
  return named ? <ViewTransition name="welcome-scene">{box}</ViewTransition> : box
}
