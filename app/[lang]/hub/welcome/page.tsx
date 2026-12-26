import type { Metadata } from "next"
import { AuthShell } from "@/components/auth/auth-shell"
import { OnboardingFlow } from "@/components/auth/onboarding-flow"

export const metadata: Metadata = { title: "أهلاً بك" }

/** Onboarding on the hub, for the roles whose workspace lives here (investors), so they never pass through MockHub Jobs. */
export default function HubWelcomePage() {
  return (
    <AuthShell product="hub">
      <OnboardingFlow />
    </AuthShell>
  )
}
