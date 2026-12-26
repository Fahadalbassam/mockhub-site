"use client"

import * as React from "react"
import { useRecords, putRecord } from "@/lib/records"
import { useShared } from "@/lib/store"
import { RESEARCH, researchById, TRL_LINES, type ResearchDetail, type ResearchType } from "@/lib/data/education"
import { PARTNERSHIP_REQUESTS, type PartnershipKind } from "@/lib/data/org-extra"
import { CAMPAIGNS, companyById } from "@/lib/data"
import { writeCampus, useThesisCampaigns, type ThesisItem } from "@/components/university/campus-store"
import type { Txt } from "@/lib/i18n"

/* ---------- Published research, shared across products ---------- */

/** What the university office publishes to the incubator site (and can take down). */
export type ResearchRecord = {
  id: string
  at: number
  published: boolean
  reason?: string
  title?: string
  type?: ResearchType
  summary?: string
  trl?: number
  dept?: string
  by?: Txt
  university?: string
}

const TYPE_OF: Record<string, ResearchType> = { master: "masters", phd: "phd", patent: "patent", project: "project" }

/** A detail page for research that has no seed detail (submitted by faculty on this platform). */
export function detailFrom(base: { id: string; title: string | Txt; type?: ResearchType; summary?: string; trl?: number; dept?: string; by?: Txt; university?: string }): ResearchDetail {
  const title = typeof base.title === "string" ? { ar: base.title, en: base.title } : base.title
  const summary = { ar: base.summary ?? "", en: base.summary ?? "" }
  const trl = Math.min(9, Math.max(1, base.trl ?? 4))
  return {
    id: base.id, type: base.type ?? "project", title, university: base.university ?? "iau",
    researcher: base.by ?? { ar: "فريق البحث", en: "The research team" }, researcherUnit: { ar: "", en: "" },
    supervisor: { ar: "", en: "" }, supervisorUnit: { ar: "", en: "" }, dept: base.dept ?? "",
    trl, trlLine: TRL_LINES[trl - 1], approved: true, summary, tags: [], views: 0, enquiries: 0, offers: 0, publishedDays: 0, fitsNeed: true,
    sections: { overview: summary },
  }
}

/** Research the incubator site shows: seed research that is approved, plus what offices published here. */
export function usePublishedResearch(): ResearchDetail[] {
  const records = useRecords<ResearchRecord>("research")
  return React.useMemo(() => {
    const over = new Map(records.map((r) => [r.id, r]))
    const seed = RESEARCH.filter((r) => (over.has(r.id) ? over.get(r.id)!.published : r.approved))
    const extra = records.filter((r) => r.published && !RESEARCH.some((x) => x.id === r.id) && r.title).map((r) => detailFrom({ ...r, title: r.title! }))
    return [...extra, ...seed]
  }, [records])
}

/** One piece of research: seed detail, a published record, or (in the university portal) a campaign saved on this browser. */
export function useResearch(id: string): { item: ResearchDetail | null; record?: ResearchRecord; thesis?: ThesisItem; ready: boolean } {
  const records = useRecords<ResearchRecord>("research")
  const theses = useThesisCampaigns()
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => setReady(true), [])
  const record = records.find((r) => r.id === id)
  const thesis = theses.find((t) => t.id === id)
  const seed = researchById(id)
  let item: ResearchDetail | null = seed ?? null
  if (!item && thesis?.saved) item = detailFrom({ id, title: thesis.saved.draft.title, type: TYPE_OF[thesis.saved.draft.type], summary: thesis.saved.draft.summary, trl: thesis.saved.draft.trl, dept: thesis.dept, by: thesis.by })
  if (!item && record?.title) item = detailFrom({ ...record, title: record.title })
  return { item, record, thesis, ready }
}

/** Publish (or take down) research on the incubator site. */
export function publishResearch(t: ThesisItem, published: boolean, reason?: string) {
  const d = t.saved?.draft
  return putRecord("research", {
    id: t.id,
    published,
    reason,
    university: "iau",
    ...(d ? { title: d.title, type: TYPE_OF[d.type] ?? "project", summary: d.summary, trl: d.trl, dept: t.dept, by: t.by } : {}),
  })
}

/* ---------- Partnership requests ---------- */

export type RequestKind = "partnership" | "sponsor" | "licence" | "trial"
export type RequestState = "sent" | "review" | "accepted" | "declined"

export type PartnershipRecord = {
  id: string
  at: number
  research: string
  title: Txt
  university: string
  kind: RequestKind
  org: string
  contact: string
  email: string
  budget?: number
  details?: string
  state: RequestState
}

export type RequestRow = PartnershipRecord & { seeded?: boolean }

/** Seeded requests are dated from 8 Dec 2026. */
const SEED_AT = Date.UTC(2026, 11, 8)
const SEED_KIND: Record<PartnershipKind, RequestKind> = { partnership: "partnership", sponsor: "sponsor", licence: "licence", trial: "trial" }

/** The university's «طلبات الشراكة»: earlier requests plus those sent from the incubator site. */
export function usePartnershipRequests(university = "iau") {
  const records = useRecords<PartnershipRecord>("partnership")
  const shared = useShared()
  const rows = React.useMemo<RequestRow[]>(() => {
    const seedState = ((shared.drafts as { seedRequestState?: Record<string, RequestState> }).seedRequestState ?? {}) as Record<string, RequestState>
    const seeded: RequestRow[] = PARTNERSHIP_REQUESTS.map((r, i) => {
      const c = companyById(r.from)
      const camp = CAMPAIGNS.find((x) => x.id === r.campaign)
      return { id: r.id, at: SEED_AT - (i + 2) * 86400000, research: r.campaign, title: camp?.title ?? { ar: "", en: "" }, university, kind: SEED_KIND[r.kind], org: c.name.ar, contact: "", email: "", details: r.note.ar, state: seedState[r.id] ?? r.state, seeded: true }
    })
    return [...records.filter((r) => r.university === university), ...seeded]
  }, [records, shared, university])
  const answer = (row: RequestRow, state: RequestState) => {
    if (row.seeded) writeCampus((c) => ({ seedRequestState: { ...(c.seedRequestState ?? {}), [row.id]: state } }))
    else void putRecord("partnership", { id: row.id, state })
  }
  return { rows, answer }
}

export function sendPartnershipRequest(r: Omit<PartnershipRecord, "id" | "at" | "state">) {
  const id = `rq-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
  void putRecord("partnership", { ...r, id, at: Date.now(), state: "sent" })
  return id
}
