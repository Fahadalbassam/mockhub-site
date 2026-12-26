"use client"

import { SignInButton } from "@/components/auth/sign-in-button"

import { CardFlow } from "@/components/seerah/card-flow"
import { MyStands } from "@/components/seerah/my-stands"
import { useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"

/** "My card" for people, "My stands" for companies and universities. */
export function MyCard() {
  const account = useAccount()
  const tr = useT()
  // Reserve the signed-out card's height until the browser knows who is signed in (no jump).
  if (account === undefined) return <div aria-hidden className="min-h-40 rounded-3xl border bg-card" />
  if (account === null)
    return (
      <div className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-7">
        <h2 className="text-xl font-semibold">{tr({ ar: "سجّل الدخول لإدارة بطاقتك أو ستانداتك", en: "Sign in to manage your card or stands" })}</h2>
        <SignInButton product="seerah" />
      </div>
    )
  if (account.role === "company" || account.role === "university") return <MyStands account={account} />
  return <CardFlow account={account} />
}
