"use client"

import * as React from "react"
import { useLang } from "@/components/providers/lang"
import { CYCLE_ANCHORS, CYCLE_STATIONS, CYCLE_YEARS } from "@/lib/data/ecosystem"
import { num, sar, tx, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { useAutoStep } from "./use-auto-step"

/*
 * «دورة حياة موك هب»: each year one class goes round the loop, and the next lap
 * starts higher. The scene is a still-life of the district's buildings on three
 * stacked hexagon floors (public/scenes/life-cycle-N.svg, text-free); the labels
 * are live text placed over it. Four headline figures follow the selected year.
 */

type Fig = { label: Txt; line: Txt; value: (i: number) => string; unit?: Txt; series: number[]; lowerIsBetter?: boolean; diff: (d: number) => string }

export function LifeCycle({ className }: { className?: string }) {
  const lang = useLang()
  const [i, setI, ref] = useAutoStep(CYCLE_YEARS.length, 8000, 2)
  const y = CYCLE_YEARS[i]
  const figs: Fig[] = [
    { label: { ar: "نسبة التوظيف خلال سنة", en: "Employed within a year" }, line: { ar: "من خريجي الدفعة. هدف رؤية 2030 للجامعة 80٪.", en: "Of the class. The university's Vision 2030 target is 80%." }, value: (k) => `${CYCLE_YEARS[k].rate}%`, series: CYCLE_YEARS.map((c) => c.rate), diff: (d) => tx(lang, { ar: `${d > 0 ? "+" : "−"}${Math.abs(d)} نقاط`, en: `${d > 0 ? "+" : "−"}${Math.abs(d)} points` }) },
    { label: { ar: "حتى أول وظيفة", en: "Until the first job" }, line: { ar: "انتظار أقصر للخريج، وشاغر يُملأ أسرع للشركة.", en: "A shorter wait for the graduate, a vacancy filled sooner." }, value: (k) => num(lang, CYCLE_YEARS[k].months), unit: { ar: "شهر", en: "months" }, series: CYCLE_YEARS.map((c) => c.months), lowerIsBetter: true, diff: (d) => `${d > 0 ? "+" : "−"}${Math.abs(d).toFixed(1)}` },
    { label: { ar: "الراتب الأول، الوسيط", en: "Median first salary" }, line: { ar: "مما شاركه الخريجون في متابعة الثلاثة أشهر.", en: "From what graduates shared at the three-month check-in." }, value: (k) => sar(lang, CYCLE_YEARS[k].salary), series: CYCLE_YEARS.map((c) => c.salary), diff: (d) => `${d > 0 ? "+" : "−"}${num(lang, Math.abs(d))}` },
    { label: { ar: "توظيفات الشركات الشريكة", en: "Hires by partner companies" }, line: { ar: "من الجامعة نفسها، عبر وظائف موك هب.", en: "From the same university, through MockHub Jobs." }, value: (k) => num(lang, CYCLE_YEARS[k].hires), series: CYCLE_YEARS.map((c) => c.hires), diff: (d) => `${d > 0 ? "+" : "−"}${num(lang, Math.abs(d))}` },
  ]

  return (
    <div ref={ref} className={cn("grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:gap-12", className)}>
      <div className="flex flex-col gap-4">
        <div role="tablist" aria-label={tx(lang, { ar: "السنة", en: "Year" })} className="flex flex-wrap gap-2">
          {CYCLE_YEARS.map((c, k) => (
            <button
              key={c.name.en}
              role="tab"
              type="button"
              aria-selected={k === i}
              onClick={() => setI(k)}
              className={cn("h-10 rounded-full border px-4 text-sm transition-colors", k === i ? "border-foreground bg-foreground text-background" : "bg-card hover:border-stone")}
            >
              {tx(lang, c.name)}
            </button>
          ))}
        </div>
        {/* The scene keeps its light illustration tones in both themes. */}
        <div className="relative overflow-hidden rounded-3xl bg-[#F6F4EF] px-[3%] text-[#1F1D1A] sm:px-[13%]">
          <div className="relative aspect-[900/720]">
            {CYCLE_YEARS.map((c, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={c.name.en}
                src={`/scenes/life-cycle-${k + 1}.svg`}
                alt=""
                width={900}
                height={720}
                loading="lazy"
                decoding="async"
                className={cn("absolute inset-0 size-full transition-opacity duration-500", k === i ? "opacity-100" : "opacity-0")}
              />
            ))}
            <ul className="absolute inset-0 hidden sm:block" aria-label={tx(lang, { ar: "محطات الدورة", en: "Stops on the loop" })}>
              {CYCLE_STATIONS.map((s, k) => {
                const a = CYCLE_ANCHORS[i][k]
                const off = s.k === "uni" || s.k === "grad" ? 7.5 : 5
                return (
                  <li
                    key={s.k}
                    className="absolute flex w-[26%] flex-col transition-[top] duration-500 ease-out"
                    style={{
                      top: `${a.y - 3.2}%`,
                      left: a.side === "right" ? `${a.x + off}%` : undefined,
                      right: a.side === "left" ? `${100 - a.x + off}%` : undefined,
                      textAlign: a.side === "right" ? "left" : "right",
                      direction: lang === "ar" ? "rtl" : "ltr",
                    }}
                  >
                    <span className={cn("text-sm font-semibold leading-tight md:text-base", a.side === "right" ? "text-left" : "text-right")}>{tx(lang, s.name)}</span>
                    <span className={cn("text-xs leading-snug text-[#4A463F] md:text-[0.8rem]", a.side === "right" ? "text-left" : "text-right")}>{tx(lang, s.k === "course" ? y.course : s.line)}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
        {/* Phones: the six stops as a short list under the scene */}
        <ol className="grid grid-cols-2 gap-x-4 gap-y-3 sm:hidden">
          {CYCLE_STATIONS.map((s, k) => (
            <li key={s.k} className="flex gap-2 text-sm">
              <span className="tabular text-muted-foreground">{num(lang, k + 1)}</span>
              <span className="flex flex-col"><span className="font-medium">{tx(lang, s.name)}</span><span className="text-xs text-muted-foreground">{tx(lang, s.k === "course" ? y.course : s.line)}</span></span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border lg:grid-cols-1 lg:rounded-none lg:border-0 lg:bg-transparent">
          {figs.map((f) => {
            const d = i > 0 ? f.series[i] - f.series[i - 1] : null
            const good = d !== null && (f.lowerIsBetter ? d < 0 : d > 0)
            return (
              <div key={f.label.en} className="flex flex-col gap-1 bg-card p-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6 lg:border-t lg:bg-transparent lg:px-0 lg:py-5">
                <div className="flex min-w-0 flex-col gap-1">
                  <dt className="text-sm text-muted-foreground">{tx(lang, f.label)}</dt>
                  <dd className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-2xl font-semibold tabular md:text-4xl">{f.value(i)}</span>
                    {f.unit && <span className="text-sm text-muted-foreground">{tx(lang, f.unit)}</span>}
                    <span className={cn("text-xs", good ? "text-success" : "text-muted-foreground")}>
                      {d === null ? tx(lang, { ar: "نقطة البداية", en: "Starting point" }) : `${f.diff(+d.toFixed(1))} ${tx(lang, { ar: `عن ${CYCLE_YEARS[i - 1].name.ar}`, en: `on ${CYCLE_YEARS[i - 1].name.en.toLowerCase()}` })}`}
                    </span>
                  </dd>
                  <dd className="hidden text-sm leading-relaxed text-muted-foreground lg:block">{tx(lang, f.line)}</dd>
                </div>
                <Spark series={f.series} active={i} />
              </div>
            )
          })}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground lg:border-t lg:pt-4">
          <span className="font-semibold text-foreground">{tx(lang, y.name)}.</span> {tx(lang, y.note)}
        </p>
      </div>
    </div>
  )
}

function Spark({ series, active }: { series: number[]; active: number }) {
  const max = Math.max(...series), min = Math.min(...series)
  const pts = series.map((v, k) => [8 + k * 52, 34 - ((v - min) / (max - min || 1)) * 26])
  return (
    <svg viewBox="0 0 120 40" className="hidden h-10 w-28 shrink-0 lg:block" aria-hidden>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="var(--sand)" strokeWidth="1.6" />
      {pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={k === active ? 4.5 : 3} fill={k === active ? "var(--foreground)" : "var(--sand)"} />)}
    </svg>
  )
}
