"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Cell, LabelList } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { useLang } from "@/components/providers/lang"
import { num } from "@/lib/i18n"

export type BarDatum = { label: string; value: number; highlight?: boolean }

const FONT = 12
const GAP = 12

/** The widest label in pixels, measured with the page's own font (an estimate on the server). */
function useLabelWidth(labels: string[]) {
  const estimate = Math.max(...labels.map((l) => l.length * 6.6), 40)
  const [w, setW] = React.useState(estimate)
  React.useEffect(() => {
    const ctx = document.createElement("canvas").getContext("2d")
    if (!ctx) return
    ctx.font = `${FONT}px ${getComputedStyle(document.body).fontFamily}`
    setW(Math.ceil(Math.max(...labels.map((l) => ctx.measureText(l).width), 20)))
  }, [labels.join("|")]) // eslint-disable-line react-hooks/exhaustive-deps
  return w
}

/**
 * Bars with a label column. Horizontal charts keep every category name in its own
 * column beside the bars (right-aligned in Arabic, left-aligned in English), sized
 * to the longest label; the bars start at the column's edge.
 */
export function BarsChart({ data, unit, horizontal = false, height = 260, values = false }: { data: BarDatum[]; unit?: string; horizontal?: boolean; height?: number; /** Print each value at the end of its bar. */ values?: boolean }) {
  const lang = useLang()
  const config: ChartConfig = { value: { label: unit ?? "", color: "var(--chart-2)" } }
  const rtl = lang === "ar"
  const labelW = useLabelWidth(data.map((d) => d.label))
  const axisW = Math.min(labelW, 180) + GAP

  /** A category label drawn at the column's outer edge, so it never reaches the bars. */
  const tick = (p: { x?: number | string; y?: number | string; payload?: { value?: string } }) => {
    const x = Number(p.x ?? 0)
    const y = Number(p.y ?? 0)
    // The tick sits on the axis line next to the bars; the column runs away from them.
    const edge = rtl ? x + axisW : x - axisW
    return (
      <text x={edge} y={y} dy="0.35em" textAnchor={rtl ? "end" : "start"} direction="ltr" fontSize={FONT} fill="var(--muted-foreground)">
        {p.payload?.value}
      </text>
    )
  }

  /** A column label wrapped onto up to two lines inside its own slot, so neighbours never overlap on phones. */
  const colTick = (p: { x?: number | string; y?: number | string; width?: number | string; visibleTicksCount?: number; payload?: { value?: string } }) => {
    const x = Number(p.x ?? 0)
    const y = Number(p.y ?? 0)
    const slot = Number(p.width ?? 300) / Math.max(1, p.visibleTicksCount ?? data.length)
    const perLine = Math.max(4, Math.floor((slot - 6) / 6.2))
    const lines: string[] = []
    for (const word of String(p.payload?.value ?? "").split(" ")) {
      const last = lines[lines.length - 1]
      if (last !== undefined && (last + " " + word).length <= perLine) lines[lines.length - 1] = last + " " + word
      else lines.push(word)
    }
    const shown = lines.length > 2 ? [lines[0], lines.slice(1).join(" ")] : lines
    const size = slot < 56 ? 10.5 : FONT
    return (
      <text x={x} y={y + 4} textAnchor="middle" fontSize={size} fill="var(--muted-foreground)">
        {shown.map((l, i) => <tspan key={i} x={x} dy={i === 0 ? "0.71em" : "1.2em"}>{l}</tspan>)}
      </text>
    )
  }

  /** The value at the bar's far end: past the tip of horizontal bars, above vertical ones. */
  const valueText = (v: number) => (unit === "%" ? `${num(lang, v)}%` : num(lang, v))
  const valueLabel = (p: { x?: number | string; y?: number | string; width?: number | string; height?: number | string; value?: unknown }) => {
    const x = Number(p.x ?? 0)
    const y = Number(p.y ?? 0)
    const w = Number(p.width ?? 0)
    const h = Number(p.height ?? 0)
    const text = valueText(Number(p.value ?? 0))
    if (horizontal) {
      const left = Math.min(x, x + w)
      const right = Math.max(x, x + w)
      return <text x={rtl ? left - 6 : right + 6} y={y + h / 2} dy="0.35em" textAnchor={rtl ? "end" : "start"} direction="ltr" fontSize={11} fill="var(--foreground)" className="tabular">{text}</text>
    }
    return <text x={x + w / 2} y={Math.min(y, y + h) - 6} textAnchor="middle" direction="ltr" fontSize={10.5} fill="var(--foreground)" className="tabular">{text}</text>
  }
  const end = values ? Math.max(...data.map((d) => valueText(d.value).length)) * 6.5 + 10 : 4
  const margin = values
    ? horizontal ? { left: rtl ? end : 4, right: rtl ? 4 : end, top: 8 } : { left: 4, right: 4, top: 22 }
    : { left: 4, right: 4, top: 8 }

  return (
    <ChartContainer config={config} className="w-full" style={{ height }}>
      <BarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={margin}>
        <CartesianGrid vertical={horizontal} horizontal={!horizontal} strokeDasharray="3 3" />
        {horizontal ? (
          <>
            <XAxis type="number" hide reversed={rtl} />
            <YAxis type="category" dataKey="label" width={axisW} tickLine={false} axisLine={false} tickSize={0} tickMargin={0} orientation={rtl ? "right" : "left"} tick={tick} interval={0} />
          </>
        ) : (
          <>
            <XAxis dataKey="label" tickLine={false} axisLine={false} reversed={rtl} tick={colTick} interval={0} height={44} />
            <YAxis hide />
          </>
        )}
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel formatter={(v) => `${num(lang, Number(v))}${unit ? " " + unit : ""}`} />} />
        <Bar dataKey="value" radius={8} maxBarSize={44}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.highlight ? "var(--chart-1)" : "var(--chart-4)"} />
          ))}
          {values && <LabelList dataKey="value" content={valueLabel} />}
        </Bar>
      </BarChart>
    </ChartContainer>
  )
}
