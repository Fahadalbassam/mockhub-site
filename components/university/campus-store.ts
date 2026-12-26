"use client"

import * as React from "react"
import { useShared, writeShared } from "@/lib/store"
import { CAMPAIGNS, SEED_EVALUATIONS, SEED_VISITS, THESIS_ORIGIN, type CoopEvaluation, type CoopVisit } from "@/lib/data"
import type { CampaignDraft } from "@/components/campaigns/campaign-builder"
import type { Txt } from "@/lib/i18n"

/*
 * University and faculty records on this browser, kept in the shared store
 * (`mockhub:shared` → drafts) so the office and its supervisors see each other's
 * work: campaigns submitted by faculty, visits, evaluations.
 */

export type ThesisState = "draft" | "review" | "approved" | "rejected" | "closed"

export type SavedThesis = {
  id: string
  draft: CampaignDraft
  state: ThesisState
  dept: string
  /** Who submitted it: a faculty member, or the office itself. */
  by?: Txt
  email?: string
  at: number
}

export type ThesisItem = {
  id: string
  title: Txt
  type: Txt
  typeId?: string
  state: ThesisState
  dept?: string
  by?: Txt
  email?: string
  note?: string
  saved?: SavedThesis
}

type CampusStore = {
  uniCampaigns?: SavedThesis[]
  uniCampaignState?: Record<string, ThesisState>
  uniCampaignGone?: string[]
  uniCampaignNote?: Record<string, string>
  coopVisits?: CoopVisit[]
  coopVisitState?: Record<string, VisitPatch>
  coopEvaluations?: CoopEvaluation[]
  /** Opportunities created from department need: shared with students or proposed to the company. */
  needOpps?: Record<string, "shared" | "proposed">
  /** Incubated companies registered or updated by the office (see components/university/incubator.tsx). */
  uniCompanies?: import("@/components/university/incubator-data").CompanyEntry[]
  /** Incubation plan steps changed by the office. */
  planSteps?: Record<string, { state?: "done" | "doing" | "next"; value?: string }>
  /** The office's answers to the seeded partnership requests. */
  seedRequestState?: Record<string, "sent" | "review" | "accepted" | "declined">
}

function readCampus(): CampusStore {
  try {
    return (JSON.parse(localStorage.getItem("mockhub:shared") ?? "{}").drafts ?? {}) as CampusStore
  } catch {
    return {}
  }
}

export function writeCampus(fn: (s: CampusStore) => Partial<CampusStore>) {
  writeShared((s) => ({ ...s, drafts: { ...s.drafts, ...fn(s.drafts as CampusStore) } }))
}

export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

const seedState = (s: string): ThesisState => (s === "active" ? "approved" : s === "ended" ? "closed" : s === "review" ? "review" : "draft")

/* ---------- Thesis and innovation campaigns ---------- */

/** Every university campaign: saved ones first, then the seeded ones, with the office's decisions applied. */
export function useThesisCampaigns(): ThesisItem[] {
  const shared = useShared()
  return React.useMemo(() => {
    const s = shared.drafts as CampusStore
    const saved = s.uniCampaigns ?? []
    const gone = s.uniCampaignGone ?? []
    const states = s.uniCampaignState ?? {}
    const notes = s.uniCampaignNote ?? {}
    const mine: ThesisItem[] = saved.map((x) => ({ id: x.id, title: { ar: x.draft.title, en: x.draft.title }, type: { ar: "", en: "" }, typeId: x.draft.type, state: states[x.id] ?? x.state, dept: x.dept, by: x.by, email: x.email, note: notes[x.id], saved: x }))
    const seeded: ThesisItem[] = CAMPAIGNS.filter((c) => c.owner === "university" && !saved.some((x) => x.id === c.id)).map((c) => ({
      id: c.id, title: c.title, type: c.type, state: states[c.id] ?? seedState(c.state), dept: THESIS_ORIGIN[c.id]?.dept, by: THESIS_ORIGIN[c.id]?.by, note: notes[c.id],
    }))
    return [...mine, ...seeded].filter((c) => !gone.includes(c.id))
  }, [shared])
}

export function saveThesis(rec: SavedThesis) {
  writeCampus((s) => {
    const list = s.uniCampaigns ?? []
    const states = { ...(s.uniCampaignState ?? {}) }
    delete states[rec.id]
    return { uniCampaigns: list.some((x) => x.id === rec.id) ? list.map((x) => (x.id === rec.id ? rec : x)) : [rec, ...list], uniCampaignState: states }
  })
}

export function setThesisState(id: string, state: ThesisState, note?: string) {
  writeCampus((s) => ({
    uniCampaignState: { ...(s.uniCampaignState ?? {}), [id]: state },
    ...(note !== undefined ? { uniCampaignNote: { ...(s.uniCampaignNote ?? {}), [id]: note } } : {}),
  }))
}

export function deleteThesis(id: string) {
  writeCampus((s) => ({ uniCampaignGone: [...(s.uniCampaignGone ?? []), id] }))
}

export function restoreThesis(id: string) {
  writeCampus((s) => ({ uniCampaignGone: (s.uniCampaignGone ?? []).filter((x) => x !== id) }))
}

/* ---------- Co-op visits ---------- */

export function useCoopVisits(): CoopVisit[] {
  const shared = useShared()
  return React.useMemo(() => {
    const s = shared.drafts as CampusStore
    const over = s.coopVisitState ?? {}
    return [...(s.coopVisits ?? []), ...SEED_VISITS].map((v) => ({ ...v, ...(over[v.id] ?? {}) }))
  }, [shared])
}

export function addVisits(list: CoopVisit[]) {
  writeCampus((s) => ({ coopVisits: [...list, ...(s.coopVisits ?? [])] }))
}

export type VisitPatch = Partial<Pick<CoopVisit, "state" | "outcome" | "when" | "at" | "reason" | "kind">>

export function updateVisit(id: string, patch: VisitPatch) {
  const s = readCampus()
  if ((s.coopVisits ?? []).some((v) => v.id === id)) {
    writeCampus((x) => ({ coopVisits: (x.coopVisits ?? []).map((v) => (v.id === id ? { ...v, ...patch } : v)) }))
  } else {
    writeCampus((x) => ({ coopVisitState: { ...(x.coopVisitState ?? {}), [id]: { ...(x.coopVisitState?.[id] ?? {}), ...patch } } }))
  }
}

/* ---------- Co-op evaluations ---------- */

export function useCoopEvaluations(): CoopEvaluation[] {
  const shared = useShared()
  return React.useMemo(() => {
    const saved = (shared.drafts as CampusStore).coopEvaluations ?? []
    return [...saved, ...SEED_EVALUATIONS.filter((e) => !saved.some((x) => x.id === e.id))]
  }, [shared])
}

export function saveEvaluation(e: CoopEvaluation) {
  writeCampus((s) => {
    const list = s.coopEvaluations ?? []
    return { coopEvaluations: list.some((x) => x.id === e.id) ? list.map((x) => (x.id === e.id ? e : x)) : [e, ...list] }
  })
}

/* ---------- Dates ---------- */

/** One date and time written in both languages, so a record reads right whichever language opens it. */
export function whenText(d: Date): Txt {
  const opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  return {
    ar: `${d.toLocaleDateString("ar-SA-u-nu-latn-ca-gregory", opts)}، ${time}`,
    en: `${d.toLocaleDateString("en-GB", opts)}, ${time}`,
  }
}

export function todayText(): Txt {
  const d = new Date()
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }
  return { ar: d.toLocaleDateString("ar-SA-u-nu-latn-ca-gregory", opts), en: d.toLocaleDateString("en-GB", opts) }
}
