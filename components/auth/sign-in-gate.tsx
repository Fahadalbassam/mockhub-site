"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { useAccount, type Account } from "@/lib/account"
import type { ArtProduct } from "@/components/auth/product-art"
import type { GateOptions } from "@/components/auth/sign-in-sheet"

/*
 * Anything that saves or sends to someone else needs an account. Pressing such an
 * action signed out opens the sign-in sheet instead of leaving the page; after
 * sign-in the action runs right where the person was, with what they typed kept.
 *
 *   const gate = useSignInGate()
 *   <Button onClick={() => gate.require(() => send())}>Send</Button>
 *
 * One host per page (in AppProviders) holds the sheet; its code loads on first use.
 */

const EVENT = "mockhub:signin-gate"
let pending: ((a: Account) => void) | null = null

type Request = GateOptions & { product: ArtProduct }

export function useSignInGate(product: ArtProduct = "jobs") {
  const account = useAccount()
  const require = React.useCallback(
    (action: (a: Account) => void, options: GateOptions = {}) => {
      if (account) return action(account)
      if (account === undefined) return
      pending = action
      window.dispatchEvent(new CustomEvent<Request>(EVENT, { detail: { ...options, product } }))
    },
    [account, product],
  )
  return { account, require }
}

const SignInSheet = dynamic(() => import("@/components/auth/sign-in-sheet").then((m) => m.SignInSheet), { ssr: false })

export function SignInGateHost() {
  const [req, setReq] = React.useState<Request | null>(null)
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    const on = (e: Event) => {
      setReq((e as CustomEvent<Request>).detail)
      setOpen(true)
    }
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  if (!req) return null
  return (
    <SignInSheet
      open={open}
      product={req.product}
      options={req}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) pending = null
      }}
      onDone={(a) => {
        setOpen(false)
        const run = pending
        pending = null
        // Let the sheet close first, so a following sheet (apply, request) opens cleanly.
        if (run) window.setTimeout(() => run(a), 250)
      }}
    />
  )
}
