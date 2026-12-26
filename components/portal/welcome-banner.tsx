"use client"

import * as React from "react"
import { ViewTransition } from "react"
import { X } from "lucide-react"
import { ProductArt, type ArtProduct } from "@/components/auth/product-art"
import { useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"

/*
 * Zoom into home: when registration finishes, the scene beside the form
 * becomes a slim welcome banner on the new dashboard. It is a shared element
 * (React ViewTransition, name "welcome-scene") so the browser morphs it with
 * transform and opacity, about 0.6s, once. Later visits show the small still
 * banner. Phones, reduced motion and browsers without view transitions get
 * the still banner straight away (see globals.css).
 */

import { WELCOME_KEY as KEY } from "@/lib/welcome"

const ZOOM = "mockhub:welcome-zoom"

type Stored = { product: ArtProduct; hidden?: boolean }

/** Called by onboarding right before navigating home. */
export function startWelcomeZoom(navigate: () => void) {
  const product = (new URLSearchParams(location.search).get("p") as ArtProduct) || "jobs"
  localStorage.setItem(KEY, JSON.stringify({ product } satisfies Stored))
  document.documentElement.setAttribute("data-welcome", "1")
  sessionStorage.setItem(ZOOM, "1")
  navigate()
}

const noop = () => () => {}

export function WelcomeBanner() {
  const tr = useT()
  const account = useAccount()
  // Read during render on client navigations, so the banner is in the same
  // commit as the route change and the shared element can morph.
  const raw = React.useSyncExternalStore(noop, () => localStorage.getItem(KEY), () => null)
  const zoomFlag = React.useSyncExternalStore(noop, () => sessionStorage.getItem(ZOOM), () => null)
  const [hidden, setHidden] = React.useState(false)
  const [zoom] = React.useState(() => typeof window !== "undefined" && zoomFlag === "1" && matchMedia("(min-width: 1024px)").matches)
  React.useEffect(() => {
    if (zoomFlag) sessionStorage.removeItem(ZOOM)
  }, [zoomFlag])
  let stored: Stored | null = null
  try {
    stored = raw ? (JSON.parse(raw) as Stored) : null
  } catch {}
  if (stored && hidden) stored = { ...stored, hidden: true }

  if (!stored || stored.hidden || !account) return <div className="welcome-slot" aria-hidden />
  const first = account.name.split(" ")[0]

  const art = <ProductArt product={stored.product} className="absolute inset-0 size-full" crop="band" still />
  return (
    <section aria-label={tr({ ar: "ترحيب", en: "Welcome" })} className="welcome-slot relative mb-6 flex h-24 items-center overflow-hidden rounded-3xl border bg-[var(--hp-bg)] text-[var(--hp-text)]">
      <div className="absolute inset-y-0 end-0 w-1/2 sm:w-2/5">{zoom ? <ViewTransition name="welcome-scene">{art}</ViewTransition> : art}</div>
      <div className="relative flex flex-col gap-0.5 px-5">
        <span className="text-lg font-semibold">{tr({ ar: `أهلاً بك يا ${first}`, en: `Welcome, ${first}` })}</span>
        <span className="text-sm text-[var(--hp-label)]">{tr({ ar: "مساحتك جاهزة. ابدأ من قائمة الإكمال.", en: "Your space is ready. Start with the checklist." })}</span>
      </div>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(KEY, JSON.stringify({ ...stored, hidden: true }))
          setHidden(true)
          document.documentElement.removeAttribute("data-welcome")
        }}
        className="absolute end-2 top-2 grid size-9 place-items-center rounded-full bg-background/80"
        aria-label={tr({ ar: "إخفاء الترحيب", en: "Hide welcome" })}
      >
        <X className="size-4" />
      </button>
    </section>
  )
}
