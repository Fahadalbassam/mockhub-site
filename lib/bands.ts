"use client"

import * as React from "react"
import { SALARY_BANDS_TABLE, type SalaryBand } from "@/lib/data/education"

type Row = Omit<SalaryBand, "label">
let cache: Row[] | null = null
let pending: Promise<Row[]> | null = null

/** The salary bands, with any table the data team saved in the admin on top of the published one. */
export function useBands(): SalaryBand[] {
  const [rows, setRows] = React.useState<Row[] | null>(cache)
  React.useEffect(() => {
    if (cache) return
    pending ??= fetch("/api/bands").then((r) => (r.ok ? r.json() : { bands: [] })).then((d: { bands?: Row[] }) => (cache = d.bands ?? [])).catch(() => (cache = []))
    let live = true
    pending.then((r) => live && setRows(r))
    return () => {
      live = false
    }
  }, [])
  return React.useMemo(() => SALARY_BANDS_TABLE.map((b) => ({ ...b, ...(rows?.find((r) => r.major === b.major) ?? {}) })), [rows])
}
