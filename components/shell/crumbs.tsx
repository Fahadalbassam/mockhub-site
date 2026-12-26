"use client"

import * as React from "react"
import type { Txt } from "@/lib/i18n"

/** Detail pages add their own last crumb (e.g. a job title) to the trail. */
const CrumbContext = React.createContext<{ extra: Txt | null; setExtra: (t: Txt | null) => void }>({ extra: null, setExtra: () => {} })

export function CrumbProvider({ children }: { children: React.ReactNode }) {
  const [extra, setExtra] = React.useState<Txt | null>(null)
  const value = React.useMemo(() => ({ extra, setExtra }), [extra])
  return <CrumbContext value={value}>{children}</CrumbContext>
}

export const useCrumbExtra = () => React.use(CrumbContext).extra

export function SetCrumb({ title }: { title: Txt }) {
  const { setExtra } = React.use(CrumbContext)
  React.useEffect(() => {
    setExtra(title)
    return () => setExtra(null)
  }, [setExtra, title.ar, title.en]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
