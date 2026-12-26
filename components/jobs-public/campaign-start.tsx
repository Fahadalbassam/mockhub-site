"use client"

import { useSignInGate } from "@/components/auth/sign-in-gate"
import { useT } from "@/components/providers/lang"
import { portalForRole } from "@/lib/routes"

/** «أطلق حملة»: signed out, the sign-in sheet opens here; then the campaign builder opens in the person's workspace. */
export function CampaignStart() {
  const tr = useT()
  const gate = useSignInGate("jobs")
  return (
    <button
      type="button"
      onClick={() => gate.require((a) => location.assign(`${portalForRole(a.role).base}/campaigns`), { title: { ar: "سجّل الدخول لإطلاق حملة", en: "Sign in to launch a campaign" } })}
      className="flex min-h-11 w-fit items-center rounded-full bg-primary px-5 text-primary-foreground"
    >
      {tr({ ar: "أطلق حملة", en: "Launch a campaign" })}
    </button>
  )
}
