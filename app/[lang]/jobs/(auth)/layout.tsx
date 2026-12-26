import { AuthShell } from "@/components/auth/auth-shell"

/** MockHub Jobs sign-in and onboarding: the office scene beside the one form. */
export default function JobsAuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell product="jobs">{children}</AuthShell>
}
