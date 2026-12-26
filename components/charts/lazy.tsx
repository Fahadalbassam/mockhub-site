"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Skeleton } from "@/components/ui/skeleton"
import { useNearScreen } from "@/hooks/use-near-screen"
import type { BarsChart as BarsChartType } from "./bars"
import type { AreaTrend as AreaTrendType } from "./area"
import type { ReadinessRing as ReadinessRingType } from "./ring"

type Hold = { ref?: React.Ref<HTMLDivElement> }
const Loading = ({ ref }: Hold = {}) => <Skeleton ref={ref} className="h-64 w-full rounded-2xl" />
const RingLoading = ({ ref }: Hold = {}) => <Skeleton ref={ref} className="size-36 rounded-full" />

/*
 * Charts load only when needed, so recharts stays out of the first load: the
 * chart code is fetched when its place comes within a screen of view, and until
 * then the same skeleton holds its space (nothing moves when it arrives).
 */
const Bars = dynamic(() => import("./bars").then((m) => m.BarsChart), { ssr: false, loading: () => <Loading /> })
const Area = dynamic(() => import("./area").then((m) => m.AreaTrend), { ssr: false, loading: () => <Loading /> })
const Ring = dynamic(() => import("./ring").then((m) => m.ReadinessRing), { ssr: false, loading: () => <RingLoading /> })

function nearScreen<P extends object>(Chart: React.ComponentType<P>, Placeholder: (p: Hold) => React.ReactElement) {
  function NearChart(props: P) {
    const [ref, near] = useNearScreen<HTMLDivElement>()
    if (near) return <Chart {...props} />
    return <Placeholder ref={ref} />
  }
  return NearChart
}

export const BarsChart = nearScreen(Bars as unknown as typeof BarsChartType, Loading)
export const AreaTrend = nearScreen(Area as unknown as typeof AreaTrendType, Loading)
export const ReadinessRing = nearScreen(Ring as unknown as typeof ReadinessRingType, RingLoading)
