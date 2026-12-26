"use client"

import * as React from "react"
import { useShared } from "@/lib/store"
import { putRecord, useRecords } from "@/lib/records"
import { INCUBATED, INCUBATOR_FIELDS } from "@/lib/data"
import { VENTURES } from "@/lib/data/incubator"
import { COMPANY_PROFILE, FRAMEWORKS, type CompanyType, type StepState } from "@/lib/data/education"
import { writeCampus } from "@/components/university/campus-store"
import type { Txt } from "@/lib/i18n"

/** One incubated company, as the registration form records it. */
export type CompanyEntry = {
  id: string
  nameAr: string
  nameEn: string
  founder: string
  major: string
  cohort: string
  sector: string
  type: CompanyType
  subtype: string
  activity: string
  products: string
  jobs: number
  funding: number
  standards: string
  curriculum: string
  stage: string
  state: "draft" | "registered" | "archived"
  university?: string
  at?: number
}

const FIELD_TO_SECTOR: Record<string, string> = { agri: "agtech", edtech: "edtech", tourism: "tourism", logistics: "logistics", energy: "energy", health: "health", fintech: "fintech" }

/** The seed companies in the entry shape, in the language being shown. */
export function seedCompanies(tr: (t: Txt) => string): CompanyEntry[] {
  return INCUBATED.map((c) => {
    const p = COMPANY_PROFILE[c.id]
    return {
      id: c.id, nameAr: c.name.ar, nameEn: p?.en ?? c.name.en, founder: tr(c.founder), major: p ? tr(p.major) : "", cohort: c.cohort,
      sector: p?.sector ?? FIELD_TO_SECTOR[c.field] ?? "agtech", type: p?.type ?? "application", subtype: p?.subtype ?? "digital",
      activity: tr(INCUBATOR_FIELDS[c.field] ?? { ar: c.field, en: c.field }), products: tr(c.products), jobs: c.jobs, funding: p?.fundingSar ?? 0,
      standards: p ? tr(p.standards) : "", curriculum: p ? tr(p.curriculum) : "", stage: p ? tr(p.stage) : "", state: c.state, university: "iau",
    }
  })
}

/** The office's companies: the seed list with this browser's registrations and changes on top. */
export function useUniCompanies(tr: (t: Txt) => string) {
  const shared = useShared()
  const list = React.useMemo(() => {
    const saved = ((shared.drafts as { uniCompanies?: CompanyEntry[] }).uniCompanies ?? []) as CompanyEntry[]
    const seed = seedCompanies(tr).filter((s) => !saved.some((x) => x.id === s.id))
    return [...saved, ...seed]
  }, [shared, tr])
  const save = (c: CompanyEntry) => {
    writeCampus((s) => {
      const l = s.uniCompanies ?? []
      return { uniCompanies: l.some((x) => x.id === c.id) ? l.map((x) => (x.id === c.id ? c : x)) : [c, ...l] }
    })
    // Registered companies show on the incubator site's portfolio too.
    // (Seed companies already appear there as MockHub ventures.)
    if (c.state !== "draft" && !/^s\d+$/.test(c.id)) void putRecord("company", { ...c, at: Date.now() })
  }
  return { list, save }
}

/** Incubator site portfolio: MockHub's ventures plus companies universities registered on the platform. */
export function usePortfolioCompanies() {
  return useRecords<CompanyEntry & { id: string }>("company").filter((c) => c.state === "registered" && !VENTURES.some((v) => v.id === c.id))
}

/** The incubation plan with the office's changes applied. */
export function usePlan() {
  const shared = useShared()
  const frameworks = React.useMemo(() => {
    const over = ((shared.drafts as { planSteps?: Record<string, { state?: StepState; value?: string }> }).planSteps ?? {}) as Record<string, { state?: StepState; value?: string }>
    return FRAMEWORKS.map((f) => ({ ...f, steps: f.steps.map((s) => ({ ...s, ...(over[s.id] ?? {}) })) }))
  }, [shared])
  const update = (id: string, patch: { state?: StepState; value?: string }) => writeCampus((s) => ({ planSteps: { ...(s.planSteps ?? {}), [id]: { ...(s.planSteps?.[id] ?? {}), ...patch } } }))
  return { frameworks, update }
}
