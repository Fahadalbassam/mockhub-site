"use client"

import * as React from "react"
import Link from "next/link"
import { GroupMark, IncubatorMark, JobsMark, SeerahMark } from "@/components/brand/logos"
import { LangToggle } from "@/components/shell/lang-toggle"
import { ThemeToggle } from "@/components/shell/theme-toggle"
import { AuthStepProvider, StepCount, StepList, useAuthSteps } from "@/components/auth/auth-steps"
import { ProductArt, type ArtProduct } from "@/components/auth/product-art"
import { useLang, useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"
import { onStepChange } from "@/lib/use-step-reveal"

/*
 * One sign-in for every product (docs/design/README.md, "One sign-in per
 * product"): the same form and the same MockHub account; only the product in
 * the top corner and the art beside the form change. Registration and
 * onboarding keep this layout, with the steps under the art.
 */

const PRODUCTS: Record<ArtProduct, { name: { ar: string; en: string }; mark: React.ComponentType<{ className?: string }>; wide?: boolean }> = {
  hub: { name: { ar: "مجموعة موك هب", en: "MockHub Group" }, mark: GroupMark },
  jobs: { name: { ar: "وظائف موك هب", en: "MockHub Jobs" }, mark: JobsMark },
  seerah: { name: { ar: "سيرة موك هب", en: "MockHub Seerah" }, mark: SeerahMark },
  incubator: { name: { ar: "حاضنة موك هب الرقمية", en: "MockHub Digital Incubator" }, mark: IncubatorMark, wide: true },
}

const PROMISES = [
  { ar: "حساب واحد للوظائف وسيرة والحاضنة", en: "One account for Jobs, Seerah and the Incubator" },
  { ar: "بياناتك ومحادثاتك داخل المملكة", en: "Your data and conversations stay in the Kingdom" },
  { ar: "جامعتك تتعرف عليك من بريدك", en: "Your university recognises you by your email" },
]

function useWide() {
  const [wide, setWide] = React.useState<boolean | null>(null)
  React.useEffect(() => {
    const mq = matchMedia("(min-width: 1024px)")
    const on = () => setWide(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return wide
}

function Aside({ product, named }: { product: ArtProduct; named: boolean }) {
  const tr = useT()
  const { registering } = useAuthSteps()
  const [play, setPlay] = React.useState(0)
  // The towers carry their own buttons (clouds); the office and the Stand play their moment on a press.
  const pressable = product === "jobs" || product === "seerah"
  const art = <ProductArt product={product} className="absolute inset-0 size-full" named={named} playKey={pressable ? play : undefined} />
  return (
    <aside className="relative hidden flex-col overflow-hidden bg-[var(--hp-bg)] text-[var(--hp-text)] lg:flex">
      <div className="relative min-h-0 flex-1">
        {pressable ? (
          <button
            type="button"
            onClick={() => setPlay((n) => n + 1)}
            className="absolute inset-0 size-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            aria-label={tr({ ar: "حرّك المشهد", en: "Play the scene" })}
          >
            {art}
          </button>
        ) : (
          art
        )}
      </div>
      <div className="relative flex flex-col gap-5 bg-[var(--hp-bg)] px-14 pb-12 pt-6">
        {registering ? (
          <StepList />
        ) : (
          <>
            <h2 className="text-[2rem] font-semibold leading-tight">{tr({ ar: "منصة سعودية للعمل والمواهب والنمو", en: "A Saudi platform for work, talent and growth" })}</h2>
            <ul className="flex flex-col gap-3">
              {PROMISES.map((p) => (
                <li key={p.en} className="flex items-center gap-3">
                  <span className="size-2 shrink-0 rounded-full bg-[var(--hp-label)]" aria-hidden />
                  {tr(p)}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </aside>
  )
}

/** True while the on-screen keyboard is open (visual viewport, with a focus fallback). */
function useKeyboardOpen() {
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    const vv = window.visualViewport
    const base = { h: window.innerHeight }
    let focused = false
    const typingNow = () => {
      const el = document.activeElement as HTMLElement | null
      return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA") && !/^(radio|checkbox|button|submit|hidden)$/.test((el as HTMLInputElement).type ?? "") && matchMedia("(pointer: coarse)").matches
    }
    const check = () => {
      const shrunk = vv ? base.h - vv.height > 140 : false
      setOpen(shrunk || focused)
    }
    let later: ReturnType<typeof setTimeout> | undefined
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement
      const typing = e.type === "focusin" && (el.tagName === "INPUT" || el.tagName === "TEXTAREA") && matchMedia("(pointer: coarse)").matches
      clearTimeout(later)
      if (typing) {
        focused = true
        check()
        return
      }
      // Leaving a field: wait before the band grows back. Tapping "Continue" first
      // takes focus off the field; growing at once moved the button out from under
      // the finger and the tap missed.
      later = setTimeout(() => {
        focused = typingNow()
        check()
      }, 450)
    }
    // A new step can replace the field without a focusout (the field just disappears); look again
    // once the step has settled, so a choice step after a text step gets the full band back.
    const onStep = () => {
      clearTimeout(later)
      later = setTimeout(() => {
        focused = typingNow()
        check()
      }, 450)
    }
    const offStep = onStepChange(onStep)
    const onResize = () => {
      if (!vv) return
      if (vv.height > base.h) base.h = vv.height
      check()
    }
    vv?.addEventListener("resize", onResize)
    document.addEventListener("focusin", onFocus)
    document.addEventListener("focusout", onFocus)
    return () => {
      clearTimeout(later)
      offStep()
      vv?.removeEventListener("resize", onResize)
      document.removeEventListener("focusin", onFocus)
      document.removeEventListener("focusout", onFocus)
    }
  }, [])
  return open
}

/**
 * Phones and tablets: the art gets its own band under the top bar, never
 * behind the form. It shrinks to a 56px strip with the step count while the
 * keyboard is open. No running loops here; tapping the band plays the scene's
 * moment (rain, plane).
 */
function MobileBand({ product, named }: { product: ArtProduct; named: boolean }) {
  const tr = useT()
  const keyboard = useKeyboardOpen()
  const { current } = useAuthSteps()
  const [play, setPlay] = React.useState(0)
  return (
    <div className={cn("relative -mx-5 overflow-hidden bg-[var(--hp-bg)] md:-mx-12 lg:hidden", keyboard ? "h-14" : "h-[15.5rem]")}>
      <button
        type="button"
        onClick={() => setPlay((n) => n + 1)}
        className="absolute inset-0 size-full"
        aria-label={tr({ ar: "حرّك المشهد", en: "Play the scene" })}
      >
        <ProductArt product={product} className="absolute inset-0 size-full" crop={keyboard ? "strip" : "band"} still playKey={play} named={named} />
      </button>
      {/* During the profile questions the questionnaire shows its own count; one counter is enough. */}
      {current !== "profile" && <StepCount className="pointer-events-none absolute bottom-2 start-5 rounded-full bg-background/90 px-3 py-1 text-foreground" />}
    </div>
  )
}

const noop = () => () => {}
const PRODUCT_KEYS = ["hub", "jobs", "seerah", "incubator"]

/** Onboarding on MockHub Jobs keeps the art of the product where registration started (?p=). */
function useProduct(fallback: ArtProduct): ArtProduct {
  const p = React.useSyncExternalStore(noop, () => new URLSearchParams(location.search).get("p"), () => null)
  return p && PRODUCT_KEYS.includes(p) ? (p as ArtProduct) : fallback
}

function Shell({ product: base, children }: { product: ArtProduct; children: React.ReactNode }) {
  const product = useProduct(base)
  const lang = useLang()
  const tr = useT()
  const wide = useWide()
  const P = PRODUCTS[product]
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)]">
      <div className="flex min-w-0 flex-col px-5 pt-safe pb-safe md:px-12 lg:px-[4.5rem]">
        <header className="flex h-20 items-center justify-between lg:h-24">
          <Link href="/" className="flex min-h-11 items-center gap-2.5">
            <P.mark className={P.wide ? "h-7 w-14" : "size-8"} />
            <span className="text-xl font-semibold">{tr(P.name)}</span>
          </Link>
          <div className="flex items-center gap-2">
            <LangToggle className="h-11 rounded-[10px] border-border px-3.5 text-sm" />
            <ThemeToggle className="size-11 rounded-[10px] border" />
          </div>
        </header>
        {/* Both are always in the page so nothing shifts; a hidden scene never mounts its art. */}
        <MobileBand product={product} named={wide === false} />
        <main className="flex flex-1 items-start justify-center py-8 md:items-center">
          <div className="flex w-full max-w-[26.25rem] flex-col gap-5">
            <StepCount className="hidden lg:block" />
            {children}
          </div>
        </main>
        <footer className="pb-6 text-[0.8125rem] text-muted-foreground" lang={lang}>
          {tr({ ar: "بالمتابعة توافق على الشروط وسياسة الخصوصية.", en: "By continuing you agree to the terms and privacy policy." })}
        </footer>
      </div>
      <Aside product={product} named={wide === true} />
    </div>
  )
}

export function AuthShell({ product, children, className }: { product: ArtProduct; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(className)}>
      <AuthStepProvider>
        <Shell product={product}>{children}</Shell>
      </AuthStepProvider>
    </div>
  )
}
