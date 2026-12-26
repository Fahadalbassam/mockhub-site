"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { StateBadge } from "@/components/portal/state-badge"
import { Panel } from "@/components/portal/panel"
import { useT } from "@/components/providers/lang"
import { researchModeration } from "@/lib/server/admin-actions"
import type { Txt } from "@/lib/i18n"

export type ModerationResearch = { id: string; title: Txt; university: Txt; type: Txt; published: boolean; reason?: string }

/** Published research on the incubator site: take it down with a reason (the university is told), or put it back. */
export function ResearchModeration({ items }: { items: ModerationResearch[] }) {
  const tr = useT()
  const [list, setList] = React.useState(items)
  const [removing, setRemoving] = React.useState<ModerationResearch | null>(null)
  const [reason, setReason] = React.useState("")
  const act = async (r: ModerationResearch, value: "removed" | "approved", why?: string) => {
    const res = await researchModeration({ id: r.id, value, reason: why })
    if (!res.ok) return toast(tr({ ar: "تعذّر الحفظ. سجّل الدخول من جديد.", en: "Couldn't save. Sign in again." }))
    setList((l) => l.map((x) => (x.id === r.id ? { ...x, published: value === "approved", reason: why } : x)))
    toast(value === "removed" ? tr({ ar: "أُوقف نشر البحث، وأُبلغت الجامعة بالسبب", en: "Research taken down; the university was told why" }) : tr({ ar: "أُعيد نشر البحث", en: "Research republished" }))
  }
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{tr({ ar: "الأبحاث المنشورة على الحاضنة", en: "Research published on the incubator" })}</h2>
      <ul className="flex flex-col gap-3">
        {list.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-5 md:flex-row md:items-center">
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(r.title)} <StateBadge tone={r.published ? "sand" : "danger"}>{r.published ? tr({ ar: "منشور", en: "Live" }) : tr({ ar: "أُوقف نشره", en: "Taken down" })}</StateBadge></span>
              <span className="text-sm text-muted-foreground">{tr(r.type)} · {tr(r.university)}</span>
              {!r.published && r.reason && <span className="text-sm">{tr({ ar: "السبب: ", en: "Reason: " })}{r.reason}</span>}
            </span>
            {r.published ? (
              <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => { setRemoving(r); setReason("") }}>{tr({ ar: "إيقاف النشر", en: "Take down" })}</Button>
            ) : (
              <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => act(r, "approved")}>{tr({ ar: "إعادة النشر", en: "Republish" })}</Button>
            )}
          </li>
        ))}
      </ul>
      <Panel
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={tr({ ar: "إيقاف نشر البحث", en: "Take the research down" })}
        description={tr({ ar: "يصل السبب إلى مكتب الجامعة، ويُسجّل القرار في سجل التدقيق.", en: "The reason reaches the university office; the decision is audit-logged." })}
        footer={<Button className="h-12 rounded-full" disabled={reason.trim().length < 5} onClick={() => { if (removing) void act(removing, "removed", reason.trim()); setRemoving(null) }}>{tr({ ar: "إيقاف النشر", en: "Take down" })}</Button>}
      >
        <Textarea rows={4} value={reason} onChange={(e) => setReason(e.target.value)} aria-label={tr({ ar: "السبب", en: "Reason" })} placeholder={tr({ ar: "مثال: يحتاج الملف إلى موافقة الجهة الممولة قبل العرض.", en: "For example: the file needs the funder's approval before it is shown." })} />
      </Panel>
    </section>
  )
}
