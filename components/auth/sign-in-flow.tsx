"use client"

import * as React from "react"
import { useDesktopFocus } from "@/lib/use-desktop-focus"
import { goToSite } from "@/lib/handoff"
import { useRouter } from "next/navigation"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, Building2, BriefcaseBusiness, GraduationCap, Landmark, Presentation, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Spinner } from "@/components/ui/spinner"
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height"
import { useLang, useT } from "@/components/providers/lang"
import { findAccount, signIn, signOut, useAccount, type Account } from "@/lib/account"
import { universityFromEmail, type University } from "@/lib/data"
import { isVerifiedInvestor } from "@/lib/investors"
import { isInvitedUniversityAdmin } from "@/lib/university-admins"
import { isUnlistedEduSa, type SignInUniversity } from "@/lib/data/saudi-universities"
import { portalForRole, portalSite, type Role } from "@/lib/routes"
import { hrefFromHere } from "@/lib/portal-nav"
import { useAuthSteps } from "@/components/auth/auth-steps"
import { MeetingBooking } from "@/components/hub/meeting-booking"
import type { ArtProduct } from "@/components/auth/product-art"
import { siteUrl } from "@/lib/sites"
import { track } from "@/lib/track"
import { cn } from "@/lib/utils"
import type { Txt } from "@/lib/i18n"

type Step = "email" | "code" | "uni-role" | "role" | "investor" | "meeting" | "unlisted"

/** Staff decisions from the admin (verified or invited investors). */
async function investorStatus(email: string) {
  try {
    const res = await fetch("/api/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: `investor:${email}` }) })
    const { status } = (await res.json()) as { status: string | null }
    return status === "verified" || status === "invited"
  } catch {
    return false
  }
}

/** University office is by invitation only: the seed list, or an admin's invite read back from the store. */
async function invitedUniversityAdmin(email: string) {
  if (isInvitedUniversityAdmin(email)) return true
  try {
    const res = await fetch("/api/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: `uniadmin:${email}` }) })
    const { status } = (await res.json()) as { status: string | null }
    return status === "invited"
  } catch {
    return false
  }
}

/**
 * The university registry with staff changes (domains added or removed,
 * paused universities), from GET /api/universities. Fetched once per page,
 * on idle or at the latest on submit; null means "use the seed".
 */
let registryRequest: Promise<SignInUniversity[] | null> | null = null
function loadRegistry() {
  registryRequest ??= fetch("/api/universities")
    .then((res) => (res.ok ? (res.json() as Promise<{ universities?: SignInUniversity[] }>) : null))
    .then((data) => (Array.isArray(data?.universities) ? data.universities : null))
    .catch(() => {
      registryRequest = null
      return null
    })
  return registryRequest
}
/** The registry, but never wait more than `ms` for it: the seed answers instead. */
function registryWithin(ms: number) {
  return Promise.race([loadRegistry(), new Promise<null>((r) => setTimeout(() => r(null), ms))])
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Choice = { role: Role; title: Txt; line: Txt; icon: React.ComponentType<{ className?: string }> }

const UNI_CHOICES: Choice[] = [
  { role: "student", title: { ar: "طالب أو خريج", en: "Student or graduate" }, line: { ar: "فرص جامعتك أولاً، والتدريب التعاوني، والقيمة السوقية", en: "Your university's openings first, co-op and market value" }, icon: GraduationCap },
  { role: "faculty", title: { ar: "عضو هيئة تدريس", en: "Faculty member" }, line: { ar: "الإشراف على المتدربين والزيارات والسجلات", en: "Supervise trainees, visits and logs" }, icon: Presentation },
  { role: "university", title: { ar: "مكتب الجامعة", en: "University office" }, line: { ar: "مؤشرات التوظيف والطلاب والتوثيق", en: "Employment KPIs, students and verification" }, icon: Landmark },
]

const OTHER_CHOICES: Choice[] = [
  { role: "individual", title: { ar: "فرد", en: "Individual" }, line: { ar: "باحث عن عمل أو صاحب خبرة أو مستقل", en: "Job seeker, professional or freelancer" }, icon: UserRound },
  { role: "company", title: { ar: "منشأة", en: "Company" }, line: { ar: "انشر الوظائف وتابع المتقدمين وابحث عن الكفاءات", en: "Post jobs, track applicants and find talent" }, icon: Building2 },
  { role: "investor", title: { ar: "مستثمر", en: "Investor" }, line: { ar: "متابعة استثماراتك مع موك هب", en: "Follow your investments with MockHub" }, icon: BriefcaseBusiness },
]

function RoleCards({ choices, value, onChange }: { choices: Choice[]; value: Role | null; onChange: (r: Role) => void }) {
  const tr = useT()
  return (
    <div role="radiogroup" className="flex flex-col gap-2.5">
      {choices.map((c) => (
        <button
          key={c.role}
          type="button"
          role="radio"
          aria-checked={value === c.role}
          onClick={() => onChange(c.role)}
          className={cn(
            "flex min-h-16 items-center gap-4 rounded-2xl border bg-card px-4 py-3 text-start transition-colors hover:border-stone",
            value === c.role && "border-foreground bg-secondary-soft",
          )}
        >
          <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted", value === c.role && "bg-primary text-primary-foreground")}>
            <c.icon className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium">{tr(c.title)}</span>
            <span className="text-sm leading-snug text-muted-foreground">{tr(c.line)}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

function UniversityBadge({ uni }: { uni: University }) {
  const tr = useT()
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-muted px-4 py-3">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
        {uni.short.en.slice(0, 4)}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="font-medium leading-snug">{tr(uni.name)}</span>
        <span className="text-xs text-muted-foreground" dir="ltr">@{uni.domain}</span>
      </span>
    </div>
  )
}

const noopSubscribe = () => () => {}

/**
 * The one sign-in. On its own page it moves on to the workspace or onboarding;
 * inside the sign-in sheet (`onDone`) it signs in where the person is and hands
 * back the account, so they stay on the same spot with what they typed.
 */
export function SignInFlow({ product = "jobs", onDone, initialEmail, preferRole, intro }: { product?: ArtProduct; onDone?: (account: Account) => void; initialEmail?: string; preferRole?: "company" | "individual"; intro?: React.ReactNode }) {
  const embedded = !!onDone
  const H = embedded ? "h2" : "h1"
  const emailRef = useDesktopFocus<HTMLInputElement>()
  const tr = useT()
  const lang = useLang()
  const router = useRouter()
  const current = useAccount()
  // Read the query without useSearchParams, so the form is rendered on the server (fast first paint).
  const search = React.useSyncExternalStore(noopSubscribe, () => window.location.search, () => "")
  const params = React.useMemo(() => new URLSearchParams(search), [search])
  const next = embedded ? null : params.get("next")
  const as = preferRole ?? (embedded ? null : params.get("as"))
  const [step, setStep] = React.useState<Step>("email")
  React.useEffect(() => {
    if (params.get("investor") === "1" && product === "hub") setStep("meeting")
  }, [params, product])
  const [email, setEmail] = React.useState(initialEmail ?? "")
  const [error, setError] = React.useState<string | null>(null)
  const [code, setCode] = React.useState("")
  const [role, setRole] = React.useState<Role | null>(null)
  // The hub's "Where do you start?" choice carries over (?as=), so the role step opens with it already chosen.
  React.useEffect(() => {
    if (as === "company") setRole("company")
    if (as === "individual") setRole("individual")
  }, [as])
  const [busy, setBusy] = React.useState(false)
  // Seed until the registry arrives; it refines the match on submit.
  const [registry, setRegistry] = React.useState<SignInUniversity[] | undefined>(undefined)
  React.useEffect(() => {
    let live = true
    const start = () => loadRegistry().then((list) => live && list && setRegistry(list))
    const idle = typeof window.requestIdleCallback === "function"
    const handle = idle ? window.requestIdleCallback(start, { timeout: 3000 }) : window.setTimeout(start, 1500)
    return () => {
      live = false
      if (idle) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
    }
  }, [])
  const [officeAllowed, setOfficeAllowed] = React.useState(false)
  React.useEffect(() => {
    if (step !== "uni-role") return
    let live = true
    invitedUniversityAdmin(email).then((ok) => {
      if (!live) return
      setOfficeAllowed(ok)
      // Came from "I'm a university": invited office staff land on the office choice.
      if (ok && as === "university") setRole("university")
    })
    return () => {
      live = false
    }
  }, [step, email, as])
  const steps = useAuthSteps()
  React.useEffect(() => {
    const map: Record<string, "email" | "code" | "role"> = { email: "email", code: "code", "uni-role": "role", role: "role", investor: "role", unlisted: "role" }
    steps.set({ current: map[step] ?? "email", registering: step !== "email" && step !== "meeting", university: !!universityFromEmail(email, registry) })
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps

  /** New accounts finish onboarding where their workspace lives (MockHub Jobs; the hub for investors), keeping this product's art. */
  const toWelcome = (r: Role) => {
    const site = portalSite(portalForRole(r))
    const here = product === "hub" ? "hub" : product === "jobs" ? "jobs" : null
    if (here === site) router.push(`/welcome?p=${product}`)
    else goToSite(siteUrl(site, `/welcome?p=${product}`))
  }
  /** Signed-in people go to their own workspace: MockHub Jobs for most roles, the hub for investors. */
  const toHome = (path: string) => {
    const href = hrefFromHere(path)
    if (/^https?:\/\//.test(href)) goToSite(href)
    else router.push(href)
  }
  const uni = universityFromEmail(email, registry)
  const Back = lang === "ar" ? ArrowRight : ArrowLeft

  const finish = (r: Role) => {
    setBusy(true)
    const account = signIn({
      email,
      role: r,
      university: uni?.id,
      workspace:
        r === "company" ? { kind: "company", id: "new", name: "", role: "owner", status: "review" }
        : r === "university" && uni ? { kind: "university", id: uni.id, name: uni.name[lang], role: "admin", status: "review" }
        : r === "faculty" && uni ? { kind: "university", id: uni.id, name: uni.name[lang], role: "faculty", status: "review" }
        : undefined,
    })
    track("signup", { role: r, university: uni?.id })
    if (onDone) return onDone(account)
    if (account.onboarded) toHome(next ?? portalForRole(account.role).base)
    else toWelcome(account.role)
  }

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    const value = email.trim().toLowerCase()
    if (!EMAIL.test(value)) {
      setError(tr({ ar: "اكتب بريداً إلكترونياً صحيحاً، مثل name@example.com", en: "Enter a valid email, like name@example.com" }))
      return
    }
    setError(null)
    setEmail(value)
    const existing = findAccount(value)
    if (existing) {
      setBusy(true)
      const account = signIn({ email: value, role: existing.role })
      toast(tr({ ar: `أهلاً بعودتك، ${existing.name}`, en: `Welcome back, ${existing.name}` }))
      if (onDone) return onDone(account)
      if (existing.onboarded) toHome(next ?? portalForRole(existing.role).base)
      else toWelcome(existing.role)
      return
    }
    // Refine the seed match with staff changes before choosing the path.
    let list = registry
    // Only a university-looking address waits for the latest list; everyone else moves on at once.
    const domain = value.split("@")[1] ?? ""
    const maybeUniversity = /\.edu(\.sa)?$/i.test(domain) || !!universityFromEmail(value, undefined)
    if (!list && maybeUniversity) {
      setBusy(true)
      list = (await registryWithin(2500)) ?? undefined
      setBusy(false)
      if (list) setRegistry(list)
    }
    if (universityFromEmail(value, list)) setStep("code")
    else if (isUnlistedEduSa(value, list)) {
      // Not on MockHub yet: continue as an individual, and let MockHub's team know the university asked.
      track("verification_request", { kind: "university_unlisted", domain: value.split("@")[1] })
      setStep("unlisted")
    } else setStep("role")
  }

  // Already signed in (e.g. pressed «أنشئ حسابك» again): say so, instead of asking for an email as if they weren't.
  if (!embedded && current && step === "email" && !busy && params.get("investor") !== "1") {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <H className="text-[2.25rem] font-semibold leading-tight">{tr({ ar: "أنت مسجّل الدخول", en: "You're signed in" })}</H>
          <p className="leading-relaxed text-muted-foreground">
            {tr({ ar: "بحساب ", en: "With " })}<span dir="ltr" className="font-medium text-foreground">{current.email}</span>
            {tr({ ar: "، حساب واحد لكل منتجات موك هب.", en: ", one account for every MockHub product." })}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button className="h-12 flex-1 rounded-full text-base" onClick={() => toHome(next ?? portalForRole(current.role).base)}>{tr({ ar: "اذهب إلى مساحتك", en: "Go to your workspace" })}</Button>
          <Button variant="outline" className="h-12 flex-1 rounded-full text-base" onClick={() => signOut()}>{tr({ ar: "استخدم بريداً آخر", en: "Use another email" })}</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-7">
      <AutoHeight deps={[step, error]}>
        <div className="flex flex-col gap-7 p-0.5">
          {step !== "email" && (
            <button type="button" onClick={() => { setStep(step === "uni-role" ? "code" : "email"); setBusy(false) }} className="flex min-h-11 w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
              <Back className="size-4" /> {tr({ ar: "رجوع", en: "Back" })}
            </button>
          )}

          {step === "meeting" && (
            <div className="flex flex-col gap-4">
              <H className="text-[1.75rem] font-semibold leading-tight">{tr({ ar: "احجز اجتماعاً مع موك هب", en: "Book a meeting with MockHub" })}</H>
              <MeetingBooking />
            </div>
          )}

          {step === "email" && (
            <form onSubmit={submitEmail} className="flex flex-col gap-5" noValidate>
              <div className="flex flex-col gap-2">
                {!embedded && <H className="text-[2.25rem] font-semibold leading-tight">{tr({ ar: "تسجيل الدخول", en: "Sign in" })}</H>}
                {intro ?? (
                  <p className="leading-relaxed text-muted-foreground">
                    {tr({ ar: "حساب واحد لكل منتجات موك هب، بلا كلمة مرور.", en: "One account for every MockHub product, no password." })}
                  </p>
                )}
              </div>
              <Field data-invalid={!!error}>
                <FieldLabel htmlFor="email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  dir="ltr"
                  inputMode="email"
                  autoComplete="email"
                  enterKeyHint="go"
                  ref={emailRef}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  aria-invalid={!!error}
                  className="h-13 rounded-xl bg-card text-base rtl:text-right"
                />
                {error ? <FieldError>{error}</FieldError> : (
                  <FieldDescription>{as === "university" ? tr({ ar: "استخدم بريد جامعتك، فنتعرف عليها تلقائياً. مساحة مكتب الجامعة بدعوة من فريق موك هب.", en: "Use your university email and we'll recognise it. The university office space is by invitation from MockHub's team." }) : tr({ ar: "طالب أو عضو هيئة تدريس؟ استخدم بريد جامعتك وسنتعرف عليها تلقائياً.", en: "A student or faculty member? Use your university email and we'll recognise it." })}</FieldDescription>
                )}
              </Field>
              <Button type="submit" className="h-13 rounded-xl text-base" disabled={busy}>
                {busy ? <Spinner /> : tr({ ar: "متابعة", en: "Continue" })}
              </Button>
              <div className="my-1 h-px bg-border" />
              <a href={product === "hub" ? "/signin?investor=1" : siteUrl("hub", "/signin?investor=1")} onClick={(e) => { if (product === "hub") { e.preventDefault(); setStep("meeting") } }} className="flex min-h-11 items-center justify-between text-[0.95rem] hover:underline hover:underline-offset-4">
                <span>{tr({ ar: "مستثمر؟ احجز اجتماعاً مع موك هب", en: "An investor? Book a meeting with MockHub" })}</span>
                <Back className="size-4 rotate-180" aria-hidden />
              </a>
            </form>
          )}

          {step === "code" && uni && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (code.length === 6) setStep("uni-role")
              }}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <H className="text-[1.75rem] font-semibold leading-tight">{tr({ ar: "تحقق من بريدك الجامعي", en: "Check your university email" })}</H>
                <p className="leading-relaxed text-muted-foreground">
                  {tr({ ar: "أرسلنا رمزاً من 6 أرقام إلى ", en: "We sent a 6-digit code to " })}
                  <span dir="ltr" className="font-medium text-foreground">{email}</span>
                </p>
              </div>
              <UniversityBadge uni={uni} />
              <Field>
                <FieldLabel htmlFor="otp">{tr({ ar: "رمز التحقق", en: "Verification code" })}</FieldLabel>
                <div dir="ltr" className="flex justify-center sm:justify-start">
                  <InputOTP id="otp" maxLength={6} value={code} onChange={(v) => { setCode(v); if (v.length === 6) setTimeout(() => setStep("uni-role"), 250) }} inputMode="numeric" autoComplete="one-time-code" autoFocus>
                    <InputOTPGroup>
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <InputOTPSlot key={i} index={i} className="size-12 text-lg" />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <FieldDescription>
                  {tr({ ar: "لم يصلك؟ تحقق من البريد غير المرغوب، أو ", en: "Didn't get it? Check your junk folder, or " })}
                  <button type="button" className="underline underline-offset-4" onClick={() => toast(tr({ ar: "أرسلنا رمزاً جديداً", en: "We sent a new code" }))}>
                    {tr({ ar: "أعد الإرسال", en: "resend it" })}
                  </button>
                </FieldDescription>
              </Field>
              <Button type="submit" className="h-12 rounded-full text-base" disabled={code.length < 6}>
                {tr({ ar: "تحقق", en: "Verify" })}
              </Button>
            </form>
          )}

          {step === "uni-role" && uni && (
            <div className="flex flex-col gap-6">
              <H className="text-[1.75rem] font-semibold leading-tight">{tr({ ar: "كيف ستستخدم موك هب؟", en: "How will you use MockHub?" })}</H>
              <div className="flex flex-col gap-3 rounded-2xl border bg-card p-3">
                <UniversityBadge uni={uni} />
                <RoleCards choices={officeAllowed ? UNI_CHOICES : UNI_CHOICES.filter((c) => c.role !== "university")} value={role} onChange={setRole} />
                {!officeAllowed && (
                  <p className="px-1 text-sm leading-relaxed text-muted-foreground">
                    {tr({ ar: "حساب مكتب الجامعة بدعوة فقط: يدعوه فريق موك هب أو مالك مساحة الجامعة.", en: "University office accounts are by invitation: MockHub's team or the university's owner sends it." })}
                  </p>
                )}
              </div>
              <Button className="h-12 rounded-full text-base" disabled={!role || busy} onClick={() => role && finish(role)}>
                {busy ? <Spinner /> : tr({ ar: "متابعة", en: "Continue" })}
              </Button>
            </div>
          )}

          {step === "unlisted" && (
            <div className="flex flex-col gap-5">
              <H className="text-[1.75rem] font-semibold leading-tight">{tr({ ar: "جامعتك ليست على موك هب بعد", en: "Your university isn't on MockHub yet" })}</H>
              <p className="leading-relaxed text-muted-foreground">
                {tr({
                  ar: "أبلغنا فريق موك هب بطلبك، وسنتواصل مع جامعتك. إلى ذلك الحين، أكمل بحساب فرد وتصلك فرص العمل والقيمة السوقية كاملة، وتنتقل إلى مساحة جامعتك حين تنضم.",
                  en: "We've told MockHub's team, and we'll reach out to your university. Meanwhile, continue with an individual account and get jobs and market value in full; you'll move into your university's space when it joins.",
                })}
              </p>
              <span className="w-fit rounded-full bg-muted px-3 py-1 text-sm" dir="ltr">@{email.split("@")[1]}</span>
              <Button className="h-12 rounded-full text-base" disabled={busy} onClick={() => finish("individual")}>
                {busy ? <Spinner /> : tr({ ar: "المتابعة كفرد", en: "Continue as an individual" })}
              </Button>
            </div>
          )}

          {step === "role" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <H className="text-[1.75rem] font-semibold leading-tight">{tr({ ar: "أهلاً بك في موك هب", en: "Welcome to MockHub" })}</H>
                <p className="leading-relaxed text-muted-foreground">
                  {tr({ ar: "حساب جديد لـ ", en: "A new account for " })}
                  <span dir="ltr" className="font-medium text-foreground">{email}</span>
                  {tr({ ar: ". من أنت؟", en: ". Who are you?" })}
                </p>
              </div>
              <RoleCards choices={OTHER_CHOICES} value={role} onChange={setRole} />
              <Button
                className="h-12 rounded-full text-base"
                disabled={!role || busy}
                onClick={async () => {
                  if (role === "investor") {
                    setBusy(true)
                    const verified = isVerifiedInvestor(email) || (await investorStatus(email))
                    setBusy(false)
                    if (verified) finish("investor")
                    else setStep("investor")
                  } else if (role) finish(role)
                }}
              >
                {busy ? <Spinner /> : tr({ ar: "متابعة", en: "Continue" })}
              </Button>
            </div>
          )}

          {step === "investor" && (
            <div className="flex flex-col gap-5">
              <H className="text-[1.75rem] font-semibold leading-tight">{tr({ ar: "نبدأ مع المستثمرين باجتماع", en: "With investors, we start with a meeting" })}</H>
              <p className="leading-relaxed text-muted-foreground">
                {tr({
                  ar: "مساحة المستثمر تُفتح بعد أن نلتقي ونتفق على الاستثمار. احجز اجتماعاً مع فريق موك هب، وسنرسل لك دعوة على هذا البريد عند الاتفاق.",
                  en: "The investor space opens once we've met and agreed on an investment. Book a meeting with MockHub's team and we'll send an invitation to this email when we agree.",
                })}
              </p>
              <Button render={<a href={siteUrl("hub", "/signin?investor=1")} />} className="h-12 rounded-full text-base">
                {tr({ ar: "احجز اجتماعاً مع موك هب", en: "Book a meeting with MockHub" })}
              </Button>
            </div>
          )}
        </div>
      </AutoHeight>
    </div>
  )
}
