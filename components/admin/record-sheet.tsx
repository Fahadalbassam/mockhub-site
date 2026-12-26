"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Panel } from "@/components/portal/panel"
import { useT } from "@/components/providers/lang"
import { logView } from "@/lib/server/admin-actions"
import type { Txt } from "@/lib/i18n"

export type RecordRow = { k: Txt; v: Txt | string; ltr?: boolean }

/** Writes a "viewed" entry to the audit log the first time a private record is opened in this page view. */
export function useViewLog() {
  const seen = React.useRef(new Set<string>())
  return React.useCallback((target: string) => {
    if (seen.current.has(target)) return
    seen.current.add(target)
    void logView(target)
  }, [])
}

/** A "Details" button that opens a private record in a sheet. Opening it is audit-logged. */
export function RecordSheet({ target, title, description, rows, label }: { target: string; title: Txt | string; description?: Txt; rows: RecordRow[]; label?: Txt }) {
  const tr = useT()
  const log = useViewLog()
  const [open, setOpen] = React.useState(false)
  const show = (v: Txt | string) => (typeof v === "string" ? v : tr(v))
  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="h-9 rounded-full px-3"
        onClick={() => {
          setOpen(true)
          log(target)
        }}
      >
        {tr(label ?? { ar: "التفاصيل", en: "Details" })}
      </Button>
      <Panel open={open} onOpenChange={setOpen} title={show(title)} description={description ? tr(description) : undefined}>
        <div className="flex flex-col gap-4 text-sm">
          <dl className="flex flex-col divide-y overflow-hidden rounded-2xl border">
            {rows.map((r) => (
              <div key={r.k.en} className="flex flex-col gap-0.5 px-4 py-3">
                <dt className="text-muted-foreground">{tr(r.k)}</dt>
                <dd className="font-medium" dir={r.ltr ? "ltr" : undefined}>{show(r.v)}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-muted-foreground">{tr({ ar: "فتح هذا السجل يُسجّل في سجل التدقيق باسمك.", en: "Opening this record is written to the audit log under your name." })}</p>
        </div>
      </Panel>
    </>
  )
}
