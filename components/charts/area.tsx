"use client"

import { Area, AreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { useLang } from "@/components/providers/lang"

export function AreaTrend({ data, target, targetLabel, unit = "%", height = 260 }: { data: { label: string; value: number }[]; target?: number; targetLabel?: string; unit?: string; height?: number }) {
  const lang = useLang()
  const config: ChartConfig = { value: { label: unit, color: "var(--chart-1)" } }
  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <AreaChart data={data} margin={{ left: 8, right: 8, top: 16 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} reversed={lang === "ar"} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
        <YAxis hide domain={[50, 90]} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel formatter={(v) => `${v}${unit}`} />} />
        {target !== undefined && <ReferenceLine y={target} stroke="var(--stone)" strokeDasharray="6 6" label={{ value: targetLabel, position: "insideTopLeft", fontSize: 12, fill: "var(--muted-foreground)" }} />}
        <Area dataKey="value" type="monotone" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-4)" fillOpacity={0.5} />
      </AreaChart>
    </ChartContainer>
  )
}
