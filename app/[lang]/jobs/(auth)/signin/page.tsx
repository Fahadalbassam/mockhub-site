import type { Metadata } from "next"
import { SignInFlow } from "@/components/auth/sign-in-flow"

export const metadata: Metadata = { title: "تسجيل الدخول" }

export default function SignInPage() {
  return (
      <SignInFlow product="jobs" />
  )
}
