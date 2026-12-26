import type { Metadata } from "next"
import { OnboardingFlow } from "@/components/auth/onboarding-flow"

export const metadata: Metadata = { title: "أهلاً بك" }

export default function WelcomePage() {
  return <OnboardingFlow />
}
