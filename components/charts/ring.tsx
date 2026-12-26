"use client"

import { PolarAngleAxis, RadialBar, RadialBarChart } from "recharts"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"

export function ReadinessRing({ value, label }: { value: number; label: string }) {
  const config: ChartConfig = { value: { label, color: "var(--chart-1)" } }
  return (
    <ChartContainer config={config} className="relative aspect-square size-36">
      <RadialBarChart data={[{ value }]} innerRadius="78%" outerRadius="100%" startAngle={90} endAngle={-270}>
        <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
        <RadialBar dataKey="value" background={{ fill: "var(--muted)" }} fill="var(--chart-1)" cornerRadius={20} />
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground text-2xl font-semibold">{value}%</text>
      </RadialBarChart>
    </ChartContainer>
  )
}
