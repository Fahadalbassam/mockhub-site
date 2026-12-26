"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "@/lib/toast"
import { Check } from "lucide-react"
import {
  Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireChoices,
  QuestionnaireDescription, QuestionnaireInput, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireSkip,
  QuestionnaireSubmit, QuestionnaireTitle,
} from "@/components/ui/questionnaire"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { Button } from "@/components/ui/button"
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height"
import { useLang, useT } from "@/components/providers/lang"
import { companyWorkspaceId, updateAccount, useAccount, type Workspace } from "@/lib/account"
import { universityById } from "@/lib/data"
import { ONBOARDING } from "@/lib/onboarding"
import { portalForRole, ROLE_LABELS } from "@/lib/routes"
import { hrefFromHere } from "@/lib/portal-nav"
import { goToSite } from "@/lib/handoff"
import { track } from "@/lib/track"
import { useAuthSteps } from "@/components/auth/auth-steps"
import { useStepReveal } from "@/lib/use-step-reveal"
import { startWelcomeZoom } from "@/components/portal/welcome-banner"

type Phase = "questions" | "review" | "approved"

export function OnboardingFlow() {
  const account = useAccount()
  const router = useRouter()
  const tr = useT()
  const lang = useLang()
  const [item, setItem] = React.useState<string | undefined>(undefined)
  const [phase, setPhase] = React.useState<Phase>("questions")
  const steps = useAuthSteps()
  // Each question (and the review) starts in view, with focus on its title; typing keeps the keyboard up.
  const ref = useStepReveal(phase === "questions" ? item : phase, { keepTyping: true })
  React.useEffect(() => {
    steps.set({ current: phase === "questions" ? "profile" : "ready", registering: true, university: !!account?.university })
  }, [phase, account?.university]) // eslint-disable-line react-hooks/exhaustive-deps
  // Each role lands on its own first dashboard; the investor space is on the hub.
  const goHome = (path: string) => {
    const href = hrefFromHere(path)
    if (/^https?:\/\//.test(href)) return goToSite(href)
    startWelcomeZoom(() => router.push(href, { transitionTypes: ["welcome"] }))
  }

  React.useEffect(() => {
    if (account === null) router.replace("/signin")
    else if (account?.onboarded && phase === "questions") {
      const href = hrefFromHere(portalForRole(account.role).base)
      if (/^https?:\/\//.test(href)) goToSite(href)
      else router.replace(href)
    }
  }, [account, phase, router])

  if (!account) return <div className="flex justify-center py-20"><Spinner /></div>

  const config = ONBOARDING[account.role]
  const questions = config.questions
  const index = Math.max(0, questions.findIndex((q) => q.name === item))
  const uni = account.university ? universityById(account.university) : undefined
  const needsReview = account.role === "company" || account.role === "university" || account.role === "faculty"
  // Came from an action that needed an account (e.g. the full market value): return there after onboarding.
  const base = portalForRole(account.role).base
  const asked = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("next")
  const home = asked && asked.startsWith(base) && !asked.startsWith("//") ? asked : base

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const answers: Record<string, unknown> = {}
    for (const q of questions) {
      const values = data.getAll(q.name).map(String).filter(Boolean)
      if (values.length) answers[q.name] = q.kind === "multi" ? values : values[0]
    }
    const name = (answers.name as string) || account.name
    const cr = typeof answers.cr === "string" ? answers.cr.replace(/\D/g, "") : ""
    const workspace: Workspace | undefined =
      account.role === "company"
        ? {
            kind: "company", role: "owner", status: "review", ...account.workspace,
            name: String(answers.company ?? account.workspace?.name ?? "").trim(),
            id: companyWorkspaceId({ email: account.email, name: String(answers.company ?? ""), cr, current: account.workspace?.id }),
          }
        : account.workspace ?? (uni && (account.role === "university" || account.role === "faculty")
          ? { kind: "university", id: uni.id, name: tr(uni.name), role: account.role === "faculty" ? "faculty" : "admin", status: "review" }
          : undefined)
    updateAccount({ name, answers, workspace })
    track("onboarding_done", { role: account.role })
    if (needsReview) {
      // Everything the admin queue needs to decide, and the key the public site reads the decision from.
      const domain = account.email.split("@")[1] ?? ""
      const city = typeof answers.city === "string" ? answers.city : account.role !== "company" && uni ? uni.city : undefined
      track("verification_request", {
        key: account.role === "faculty" ? `faculty:${account.email}` : `workspace:${workspace?.id ?? ""}`,
        id: workspace?.id,
        kind: account.role,
        name: account.role === "faculty" ? name : workspace?.name,
        ...(account.role === "company" ? { cr: cr || undefined, sector: answers.sector } : { domain, university: account.university }),
        ...(account.role === "faculty" ? { department: answers.department } : {}),
        email: account.email,
        city,
        person: name,
      })
      setPhase("review")
      setTimeout(() => setPhase("approved"), 2600)
    } else {
      updateAccount({ onboarded: true })
      toast(tr({ ar: "جاهز. هذه لوحتك الأولى.", en: "All set. Here's your first dashboard." }))
      goHome(home)
    }
  }

  if (phase !== "questions") {
    const review = phase === "review"
    const who =
      account.role === "company" ? tr({ ar: "منشأتك", en: "your company" })
      : account.role === "university" ? tr({ ar: "جامعتك", en: "your university" })
      : tr({ ar: "طلب انضمامك", en: "your join request" })
    return (
      <AutoHeight deps={[phase]}>
        <div ref={ref} className="flex flex-col items-start gap-5 p-0.5">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-muted">
            {review ? <Spinner className="size-6" /> : <Check className="size-7 text-success" />}
          </span>
          <h1 className="text-[1.75rem] font-semibold leading-tight">
            {review ? tr({ ar: "قيد المراجعة", en: "Under review" }) : tr({ ar: "تمت الموافقة", en: "Approved" })}
          </h1>
          <p className="leading-relaxed text-muted-foreground">
            {review
              ? tr({ ar: `يراجع فريق ${account.role === "faculty" ? "مكتب الجامعة" : "موك هب"} بيانات ${who}. يمكنك البدء بإعداد المسودات أثناء ذلك.`, en: `${account.role === "faculty" ? "The university office" : "MockHub's team"} is reviewing ${who}. You can start on drafts meanwhile.` })
              : tr({ ar: `تم توثيق ${who}، ومساحتك جاهزة.`, en: `${who[0].toUpperCase() + who.slice(1)} is verified and your workspace is ready.` })}
          </p>
          <Button
            className="h-12 rounded-full px-7 text-base"
            onClick={() => {
              updateAccount((a) => ({ onboarded: true, workspace: a.workspace ? { ...a.workspace, status: review ? "review" : "approved" } : undefined }))
              goHome(home)
            }}
          >
            {tr({ ar: "افتح لوحتي", en: "Open my dashboard" })}
          </Button>
        </div>
      </AutoHeight>
    )
  }

  return (
    <div ref={ref} className="flex flex-col gap-7">
      <div className="flex flex-col gap-3">
        <span className="w-fit rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
          {tr(ROLE_LABELS[account.role])}
          {uni ? ` · ${tr(uni.short)}` : ""}
        </span>
        <p className="leading-relaxed text-muted-foreground">{tr(config.intro)}</p>
        <div className="flex items-center gap-3">
          <Progress value={((index + 1) / questions.length) * 100} className="h-1.5 flex-1" aria-label={tr({ ar: "التقدم", en: "Progress" })} />
          <span className="text-sm tabular text-muted-foreground">
            {lang === "ar" ? `${index + 1} من ${questions.length}` : `${index + 1} of ${questions.length}`}
          </span>
        </div>
      </div>
      <AutoHeight deps={[item]}>
        <Questionnaire item={item} onItemChange={setItem} onSubmit={onSubmit} className="p-0.5">
          {questions.map((q) => (
            <QuestionnaireItem key={q.name} name={q.name} required={q.required} multiple={q.kind === "multi"}>
              <QuestionnaireTitle className="text-[1.6rem] font-semibold leading-snug">{tr(q.title)}</QuestionnaireTitle>
              {q.description && <QuestionnaireDescription className="text-base">{tr(q.description)}</QuestionnaireDescription>}
              {q.kind === "text" ? (
                <QuestionnaireInput
                  defaultValue={q.name === "name" ? (account.name.includes(" ") ? account.name : "") : undefined}
                  placeholder={q.placeholder ? tr(q.placeholder) : undefined}
                  inputMode={q.inputMode}
                  autoComplete={q.autoComplete}
                  enterKeyHint="next"
                  className="h-12 rounded-xl text-base"
                />
              ) : (
                <QuestionnaireChoices className={q.choices.length > 4 ? "sm:grid-cols-2" : undefined}>
                  {q.choices.map((c) => (
                    <QuestionnaireChoice key={c.value} value={c.value} className="min-h-12 rounded-xl text-base">
                      {tr(c.label)}
                      {c.hint && <QuestionnaireChoiceDescription className="text-sm">{tr(c.hint)}</QuestionnaireChoiceDescription>}
                    </QuestionnaireChoice>
                  ))}
                </QuestionnaireChoices>
              )}
            </QuestionnaireItem>
          ))}
          <QuestionnaireActions className="mt-4">
            <QuestionnairePrevious className="h-11 rounded-full px-5">{tr({ ar: "السابق", en: "Back" })}</QuestionnairePrevious>
            <QuestionnaireSkip variant="ghost" className="h-11 rounded-full px-4">{tr({ ar: "تخطّ", en: "Skip" })}</QuestionnaireSkip>
            <QuestionnaireNext className="h-11 rounded-full px-6">{tr({ ar: "التالي", en: "Next" })}</QuestionnaireNext>
            <QuestionnaireSubmit className="h-11 rounded-full px-6">{tr({ ar: "إنهاء", en: "Finish" })}</QuestionnaireSubmit>
          </QuestionnaireActions>
        </Questionnaire>
      </AutoHeight>
    </div>
  )
}
