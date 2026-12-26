"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { portalUrl } from "@/lib/portal-nav"

/** Sign-in button, or the person's avatar linking to their workspace. */
export function HubAccountButton({ size = "default" }: { size?: "default" | "lg" }) {
  const account = useAccount()
  const tr = useT()
  // Before the browser knows who is signed in, keep the button's space so nothing jumps.
  if (account === undefined) return <span className="block h-11 w-32" aria-hidden />
  if (account) {
    return (
      <a href={portalUrl(account.role)} className="flex min-h-11 items-center gap-2 rounded-full ps-1 pe-3 text-sm font-medium hover:bg-muted">
        <UserAvatar name={account.name} className="size-9" />
        <span className="hidden max-w-32 truncate sm:inline">{tr({ ar: "مساحتي", en: "My workspace" })}</span>
      </a>
    )
  }
  return (
    <Button render={<Link href="/signin" />} size={size} className="h-11 rounded-full px-5 text-[0.95rem]">
      {tr({ ar: "تسجيل الدخول", en: "Sign in" })}
    </Button>
  )
}
