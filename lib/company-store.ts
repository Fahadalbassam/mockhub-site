"use client"

import * as React from "react"
import { useShared, writeShared } from "@/lib/store"
import { CAMPAIGNS, COMPANY_JOBS, jobById, type Campaign, type CampaignState, type CityId, type Level, type WorkType } from "@/lib/data"
import type { Txt } from "@/lib/i18n"

/*
 * The company's own jobs and recruitment campaigns on this browser, kept in the
 * shared store (`mockhub:shared` → drafts) next to the seeded ones. A saved item
 * with a seeded id replaces the seeded one (an edited job, a continued draft).
 */

const DAY = 86_400_000
const daysSince = (at: number) => Math.max(0, Math.floor((Date.now() - at) / DAY))
export const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

/* ---------- Jobs ---------- */

export type JobStatus = (typeof COMPANY_JOBS)[number]["status"]
export type JobForm = { title: string; type: WorkType; level: Level; city: CityId; salary: [number, number]; summary: string; duties: string; requirements: string; skills: string[] }
export const EMPTY_JOB_FORM: JobForm = { title: "", type: "full", level: "mid", city: "riyadh", salary: [10000, 15000], summary: "", duties: "", requirements: "", skills: [] }

export type SavedJob = { id: string; title: Txt; status: JobStatus; form: JobForm; applicants: number; at: number }
export type CompanyJob = { id: string; title: Txt; city: CityId; type: WorkType; status: JobStatus; applicants: number; days: number; saved: boolean }

type JobStore = { companyJobs?: SavedJob[]; companyJobStatus?: Record<string, JobStatus>; companyJobGone?: string[]; job?: JobForm }
type CampaignStore = { companyCampaigns?: SavedCampaign[]; companyCampaignState?: Record<string, CampaignState>; companyCampaignGone?: string[] }
type Store = JobStore & CampaignStore

/** The single draft the form kept before drafts had their own list. */
const LEGACY_JOB = "jdraft"

function readStore(): Store {
  try {
    return (JSON.parse(localStorage.getItem("mockhub:shared") ?? "{}").drafts ?? {}) as Store
  } catch {
    return {}
  }
}

function writeStore(fn: (s: Store) => Partial<Store>) {
  writeShared((s) => ({ ...s, drafts: { ...s.drafts, ...fn(s.drafts as Store) } }))
}

function savedJobs(s: Store): SavedJob[] {
  const list = s.companyJobs ?? []
  if (s.job && !list.some((j) => j.id === LEGACY_JOB)) {
    return [{ id: LEGACY_JOB, title: { ar: s.job.title, en: s.job.title }, status: "draft", form: s.job, applicants: 0, at: Date.now() }, ...list]
  }
  return list
}

/** Everything the company manages: its own saved jobs first, then the seeded ones. */
export function useCompanyJobs(): CompanyJob[] {
  const shared = useShared()
  return React.useMemo(() => {
    const s = shared.drafts as Store
    const mine = savedJobs(s)
    const gone = s.companyJobGone ?? []
    const status = s.companyJobStatus ?? {}
    return [
      ...mine.map<CompanyJob>((j) => ({ id: j.id, title: j.title, city: j.form.city, type: j.form.type, status: j.status, applicants: j.applicants, days: daysSince(j.at), saved: true })),
      ...COMPANY_JOBS.filter((j) => !mine.some((m) => m.id === j.id)).map<CompanyJob>((j) => ({ ...j, status: status[j.id] ?? j.status, saved: false })),
    ].filter((j) => !gone.includes(j.id))
  }, [shared])
}

/** The form's content for a job: a saved one as written, a seeded one from its listing. */
export function jobForm(id: string, lang: "ar" | "en"): JobForm | undefined {
  const saved = savedJobs(readStore()).find((j) => j.id === id)
  if (saved) return saved.form
  const seed = COMPANY_JOBS.find((j) => j.id === id)
  if (!seed) return undefined
  const full = jobById(id)
  const lines = (xs: Txt[] | undefined) => (xs ?? []).map((x) => x[lang]).join("\n")
  return {
    ...EMPTY_JOB_FORM,
    title: seed.title[lang],
    city: seed.city,
    type: seed.type,
    ...(full && { level: full.level, salary: full.salary, summary: full.summary[lang], duties: lines(full.duties), requirements: lines(full.requirements), skills: [...full.skills] }),
  }
}

export function savedJobStatus(id: string): JobStatus | undefined {
  const s = readStore()
  return savedJobs(s).find((j) => j.id === id)?.status ?? s.companyJobStatus?.[id] ?? COMPANY_JOBS.find((j) => j.id === id)?.status
}

/** Save the form under an id. Keeps the bilingual title when it wasn't changed. */
export function saveJob(id: string, form: JobForm, status: JobStatus) {
  writeStore((s) => {
    const list = savedJobs(s)
    const prev = list.find((j) => j.id === id)
    const seed = COMPANY_JOBS.find((j) => j.id === id)
    const base = prev?.title ?? seed?.title
    const title = base && (base.ar === form.title || base.en === form.title) ? base : { ar: form.title, en: form.title }
    const next: SavedJob = { id, title, status, form, applicants: prev?.applicants ?? seed?.applicants ?? 0, at: status === "draft" || !prev ? Date.now() : prev.at }
    return { companyJobs: [next, ...list.filter((j) => j.id !== id)], ...(id === LEGACY_JOB && { job: undefined }) }
  })
}

export function setJobStatus(id: string, status: JobStatus) {
  writeStore((s) => {
    const list = savedJobs(s)
    if (list.some((j) => j.id === id)) return { companyJobs: list.map((j) => (j.id === id ? { ...j, status, at: status === "active" ? Date.now() : j.at } : j)) }
    return { companyJobStatus: { ...s.companyJobStatus, [id]: status } }
  })
}

export function removeJob(id: string) {
  writeStore((s) => ({
    companyJobs: savedJobs(s).filter((j) => j.id !== id),
    companyJobGone: COMPANY_JOBS.some((j) => j.id === id) ? [...(s.companyJobGone ?? []), id] : s.companyJobGone,
    ...(id === LEGACY_JOB && { job: undefined }),
  }))
}

/** A new draft with the same content. Returns its id. */
export function duplicateJob(id: string, lang: "ar" | "en") {
  const form = jobForm(id, lang)
  if (!form) return undefined
  const source = savedJobs(readStore()).find((j) => j.id === id)?.title ?? COMPANY_JOBS.find((j) => j.id === id)?.title
  const copy = newId("jx")
  writeStore((s) => ({ companyJobs: [{ id: copy, title: source ?? { ar: form.title, en: form.title }, status: "draft", form, applicants: 0, at: Date.now() }, ...savedJobs(s)] }))
  return copy
}

/* ---------- Recruitment campaigns ---------- */

export type CampaignDraftData = { type: string; title: string; summary: string; audience: string[]; weeks: number }
export type SavedCampaign = Campaign & { at: number; draft?: CampaignDraftData }
export type CompanyCampaign = Campaign & { saved: boolean; draft?: CampaignDraftData }

export function useCompanyCampaigns(): CompanyCampaign[] {
  const shared = useShared()
  return React.useMemo(() => {
    const s = shared.drafts as Store
    const mine = s.companyCampaigns ?? []
    const gone = s.companyCampaignGone ?? []
    const state = s.companyCampaignState ?? {}
    return [
      ...mine.map<CompanyCampaign>((c) => ({ ...c, days: daysSince(c.at), saved: true })),
      ...CAMPAIGNS.filter((c) => c.owner === "company" && !mine.some((m) => m.id === c.id)).map<CompanyCampaign>((c) => ({ ...c, state: state[c.id] ?? c.state, saved: false })),
    ].filter((c) => !gone.includes(c.id))
  }, [shared])
}

export function saveCampaign(c: Omit<SavedCampaign, "at" | "owner">) {
  writeStore((s) => {
    const list = s.companyCampaigns ?? []
    const prev = list.find((x) => x.id === c.id)
    const seed = CAMPAIGNS.find((x) => x.id === c.id)
    const next: SavedCampaign = { ...seed, ...prev, ...c, owner: "company", at: prev?.at ?? Date.now() }
    return { companyCampaigns: [next, ...list.filter((x) => x.id !== c.id)] }
  })
}

export function setCampaignState(id: string, state: CampaignState) {
  writeStore((s) => {
    const list = s.companyCampaigns ?? []
    if (list.some((c) => c.id === id)) return { companyCampaigns: list.map((c) => (c.id === id ? { ...c, state, at: state === "active" && c.state === "draft" ? Date.now() : c.at } : c)) }
    return { companyCampaignState: { ...s.companyCampaignState, [id]: state } }
  })
}

export function removeCampaign(id: string) {
  writeStore((s) => ({
    companyCampaigns: (s.companyCampaigns ?? []).filter((c) => c.id !== id),
    companyCampaignGone: CAMPAIGNS.some((c) => c.id === id) ? [...(s.companyCampaignGone ?? []), id] : s.companyCampaignGone,
  }))
}

export function isSavedCampaignId(id: string) {
  return (readStore().companyCampaigns ?? []).some((c) => c.id === id)
}

/** A new draft with the same title, type and audience. Returns its id. */
export function duplicateCampaign(c: CompanyCampaign) {
  const copy = newId("cpx")
  writeStore((s) => ({
    companyCampaigns: [{ id: copy, owner: "company", type: c.type, title: c.title, state: "draft", reach: 0, responses: 0, days: 0, at: Date.now(), draft: c.draft }, ...(s.companyCampaigns ?? [])],
  }))
  return copy
}
