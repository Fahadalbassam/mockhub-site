"use client"

import * as React from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { useT } from "@/components/providers/lang"
import type { Txt } from "@/lib/i18n"

export type Bucket = "drafts" | "active" | "ended" | "archived"

export const BUCKET_LABELS: Record<Bucket, Txt> = {
  drafts: { ar: "المسودات", en: "Drafts" },
  active: { ar: "النشطة", en: "Active" },
  ended: { ar: "المنتهية", en: "Ended" },
  archived: { ar: "المؤرشفة", en: "Archived" },
}

/** Same four tabs, same order, on every list whose items have states. */
export function LifecycleTabs({ value, onChange, labels }: { value: Bucket; onChange: (b: Bucket) => void; labels?: Partial<Record<Bucket, Txt>> }) {
  const tr = useT()
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as Bucket)}>
      <TabsList className="h-11 w-full justify-start scroll-strip sm:w-fit">
        {(["drafts", "active", "ended", "archived"] as Bucket[]).map((b) => (
          <TabsTrigger key={b} value={b} className="h-9 px-4">{tr(labels?.[b] ?? BUCKET_LABELS[b])}</TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

export function BucketEmpty({ bucket, what }: { bucket: Bucket; what: Txt }) {
  const tr = useT()
  const lines: Record<Bucket, Txt> = {
    drafts: { ar: `لا ${what.ar} غير مكتملة. ما تبدأه ولا تنهيه يُحفظ هنا.`, en: `No unfinished ${what.en}. Anything you start and leave is kept here.` },
    active: { ar: `لا ${what.ar} نشطة الآن.`, en: `No active ${what.en} right now.` },
    ended: { ar: `لا ${what.ar} منتهية بعد.`, en: `No ended ${what.en} yet.` },
    archived: { ar: `الأرشيف فارغ. ما تؤرشفه يبقى هنا للرجوع إليه.`, en: `The archive is empty. Whatever you archive stays here for reference.` },
  }
  return (
    <Empty className="rounded-3xl border border-dashed py-14">
      <EmptyHeader>
        <EmptyMedia>
          <svg viewBox="0 0 64 64" className="size-12 text-stone" aria-hidden><path d="M18 34 L28 44 L46 22" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </EmptyMedia>
        <EmptyTitle>{tr(BUCKET_LABELS[bucket])}</EmptyTitle>
        <EmptyDescription>{tr(lines[bucket])}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
