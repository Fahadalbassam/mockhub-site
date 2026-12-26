"use client"

import dynamic from "next/dynamic"
import { SceneFrame } from "@/components/scenes/scene-frame"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

/* Their code loads when they come near the screen (SceneFrame). Ratios match OFFICE_RATIO and INCUBATOR_CELLS_RATIO (600 / 640). */
const Office = dynamic(() => import("@/components/scenes/office").then((m) => m.OfficeScene))
const Cells = dynamic(() => import("@/components/scenes/incubator-cells").then((m) => m.IncubatorCellsScene))

/** The Jobs office, for «للشركات» on Jobs home. */
export function OfficeCard({ className }: { className?: string }) {
  const tr = useT()
  return (
    <SceneFrame ratio={600 / 640} label={tr({ ar: "مكتب وظائف موك هب", en: "The MockHub Jobs office" })} className={cn("rounded-[2rem]", className)}>
      <Office />
    </SceneFrame>
  )
}

/**
 * The incubator home's hero field: no frame. The grid runs off the page edge at the footer's
 * cell size and fades toward the copy and the bottom (mirrored in English). On phones it is a
 * band under the copy, like the other heroes: the trio and its name centred at a readable cell
 * size with the flipping cells around it, fading into the page above and below.
 */
export function IncubatorCellsField({ className }: { className?: string }) {
  const tr = useT()
  return (
    <SceneFrame label={tr({ ar: "خلايا حاضنة موك هب الرقمية", en: "The MockHub Digital Incubator cells" })} className={cn("ic-field", className)}>
      <div className="absolute inset-0 hidden lg:block"><Cells field /></div>
      <div className="absolute inset-0 lg:hidden"><Cells crop="phone" /></div>
    </SceneFrame>
  )
}
