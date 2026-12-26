"use client"

import * as React from "react"
import { SiteSync } from "@/components/providers/site-sync"
import { ScrollReset } from "@/components/shell/scroll-reset"
import { SignInGateHost } from "@/components/auth/sign-in-gate"
import { CallProvider } from "@/components/messages/call-provider"
import { ThemeProvider } from "next-themes"
import { ThemeColor } from "@/components/providers/theme-color"
import { DirectionProvider } from "@/components/ui/direction"
import { TooltipProvider } from "@/components/ui/tooltip"
import dynamic from "next/dynamic"
import { LangProvider } from "@/components/providers/lang"
import { dirOf, type Lang } from "@/lib/i18n"

/* Toasts only follow something the visitor did, so their library loads once the page is idle (or on the first toast, lib/toast.ts). */
const Toaster = dynamic(() => import("@/components/ui/sonner").then((m) => m.Toaster), { ssr: false })
function useIdle() {
  const [idle, setIdle] = React.useState(false)
  React.useEffect(() => {
    const now = () => setIdle(true)
    window.addEventListener("mockhub:toaster", now)
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(() => setIdle(true), { timeout: 3000 })
    else setTimeout(now, 1500)
    return () => window.removeEventListener("mockhub:toaster", now)
  }, [])
  return idle
}

export function AppProviders({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const dir = dirOf(lang)
  const idle = useIdle()
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ThemeColor />
      <DirectionProvider direction={dir}>
        <LangProvider lang={lang}>
          <TooltipProvider delay={300}>
            <CallProvider>{children}</CallProvider>
            <SiteSync />
            <ScrollReset />
            <SignInGateHost />
            {idle && (
              <Toaster
                position={lang === "ar" ? "bottom-left" : "bottom-right"}
                dir={dir}
                // Phones: above the bottom navigation (its real height, safe area included, set by BottomNav).
                mobileOffset={{ bottom: "calc(max(var(--bottom-nav-h, 0px), env(safe-area-inset-bottom)) + 0.75rem)" }}
              />
            )}
          </TooltipProvider>
        </LangProvider>
      </DirectionProvider>
    </ThemeProvider>
  )
}
