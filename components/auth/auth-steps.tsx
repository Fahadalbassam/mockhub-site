"use client"

import * as React from "react"
import { useLang, useT } from "@/components/providers/lang"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/*
 * Registration steps shown beside the art (docs/design/canvas/SignInJobsSteps):
 * بريدك ← رمز التحقق ← دورك ← ملفك ← جاهز. The code step only exists for
 * university emails. Sign-in and onboarding both report where they are.
 */

export type StepId = "email" | "code" | "role" | "profile" | "ready"

const STEPS: Record<StepId, { label: Txt; why: Txt }> = {
  email: { label: { ar: "بريدك", en: "Your email" }, why: { ar: "بريدك هو حسابك في كل منتجات موك هب، بلا كلمة مرور.", en: "Your email is your account across MockHub, with no password." } },
  code: { label: { ar: "رمز التحقق", en: "Verification code" }, why: { ar: "نتأكد أن البريد الجامعي لك، فتربطك جامعتك تلقائياً.", en: "We check the university email is yours, so your university links you automatically." } },
  role: { label: { ar: "دورك", en: "Your role" }, why: { ar: "نسأل عن دورك لنرتب لك الصفحة الأولى والإشعارات المناسبة.", en: "We ask your role to arrange your first page and the right notifications." } },
  profile: { label: { ar: "ملفك", en: "Your profile" }, why: { ar: "أسئلة قصيرة تبني لوحتك الأولى، ويمكنك تخطي أي منها.", en: "Short questions that build your first dashboard; you can skip any of them." } },
  ready: { label: { ar: "جاهز", en: "Ready" }, why: { ar: "لوحتك جاهزة.", en: "Your dashboard is ready." } },
}

type State = { current: StepId; university: boolean; registering: boolean }
type Ctx = State & { set: (s: Partial<State>) => void }

const StepContext = React.createContext<Ctx>({ current: "email", university: false, registering: false, set: () => {} })

export function AuthStepProvider({ children, initial }: { children: React.ReactNode; initial?: Partial<State> }) {
  const [state, setState] = React.useState<State>({ current: "email", university: false, registering: false, ...initial })
  const set = React.useCallback((s: Partial<State>) => setState((x) => ({ ...x, ...s })), [])
  const value = React.useMemo(() => ({ ...state, set }), [state, set])
  return <StepContext value={value}>{children}</StepContext>
}

export const useAuthSteps = () => React.use(StepContext)

/** The steps that apply to this person, and where they are. */
export function useStepList() {
  const { current, university } = useAuthSteps()
  const ids: StepId[] = university ? ["email", "code", "role", "profile", "ready"] : ["email", "role", "profile", "ready"]
  const index = Math.max(0, ids.indexOf(current))
  return { ids, index, total: ids.length }
}

/** "Step 3 of 5" on the form side. */
export function StepCount({ className }: { className?: string }) {
  const lang = useLang()
  const { registering } = useAuthSteps()
  const { index, total } = useStepList()
  if (!registering) return null
  return <span className={cn("text-sm tabular text-muted-foreground", className)}>{lang === "ar" ? `الخطوة ${index + 1} من ${total}` : `Step ${index + 1} of ${total}`}</span>
}

function Tick() {
  return (
    <svg viewBox="0 0 120 120" className="size-5 shrink-0" aria-hidden>
      <path d="M22 62 L48 88 L100 30" fill="none" stroke="var(--step-done)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** The list under the art: done steps get the green tick, the current one says why it's asked. */
export function StepList({ className }: { className?: string }) {
  const tr = useT()
  const { ids, index } = useStepList()
  return (
    <ol className={cn("flex flex-col gap-3.5", className)} aria-label={tr({ ar: "خطوات التسجيل", en: "Registration steps" })}>
      {ids.map((id, i) => {
        const done = i < index
        const now = i === index
        return (
          <li key={id} className="flex flex-col gap-1" aria-current={now ? "step" : undefined}>
            <span className={cn("flex items-center gap-3", now ? "font-semibold" : done ? "" : "text-[var(--hp-label)]")}>
              {done ? (
                <Tick />
              ) : (
                <span className={cn("grid size-5 shrink-0 place-items-center rounded-full text-[0.7rem] tabular", now ? "border-2 border-current" : "border-[1.5px] border-[var(--hp-label)]")}>{i + 1}</span>
              )}
              <span>{tr(STEPS[id].label)}</span>
              {done && <span className="sr-only">{tr({ ar: "(تم)", en: "(done)" })}</span>}
            </span>
            {now && <span className="ps-8 text-sm leading-relaxed text-[var(--hp-label)]">{tr(STEPS[id].why)}</span>}
          </li>
        )
      })}
    </ol>
  )
}
