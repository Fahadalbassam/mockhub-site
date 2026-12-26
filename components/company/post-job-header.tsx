"use client"

import * as React from "react"
import { PageHeader } from "@/components/page-header"
import { SetCrumb } from "@/components/shell/crumbs"
import { useT } from "@/components/providers/lang"

const noop = () => () => {}

/** "Post a job", or "Edit job" when the form opened an existing job (?edit=<id>). */
export function PostJobHeader() {
  const tr = useT()
  const editing = React.useSyncExternalStore(noop, () => new URLSearchParams(location.search).has("edit"), () => false)
  const title = editing ? { ar: "تعديل وظيفة", en: "Edit job" } : { ar: "نشر وظيفة", en: "Post a job" }
  return (
    <>
      <SetCrumb title={title} />
      <PageHeader
        title={tr(title)}
        description={tr(editing ? { ar: "خمس خطوات قصيرة. التعديلات تُراجع قبل أن تظهر.", en: "Five short steps. Changes are reviewed before they show." } : { ar: "خمس خطوات قصيرة. ما تكتبه يُحفظ كمسودة تلقائياً.", en: "Five short steps. What you write is kept as a draft automatically." })}
      />
    </>
  )
}
