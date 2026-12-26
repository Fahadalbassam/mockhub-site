import type { Metadata } from "next"
import { AuthShell } from "@/components/auth/auth-shell"
import { SignInFlow } from "@/components/auth/sign-in-flow"

export const metadata: Metadata = { title: "تسجيل الدخول" }

/** The one MockHub sign-in, with this product's art beside it. */
export default function SignInPage() {
  return (
    <AuthShell product="incubator">
      <SignInFlow product="incubator" />
    </AuthShell>
  )
}
