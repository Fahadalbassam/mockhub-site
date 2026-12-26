"use client"

import * as React from "react"
import { updateAccount, useAccount, type Account } from "@/lib/account"

/**
 * A value kept on the signed-in account (in its answers), so it stays with that
 * account on this browser and another account doesn't see it.
 */
export function useKept<T>(key: string, fallback: T): { account: Account | null | undefined; value: T; set: (next: T | ((prev: T) => T)) => void } {
  const account = useAccount()
  const stored = account?.answers?.[key] as T | undefined
  const value = stored ?? fallback
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      updateAccount((a) => {
        const prev = (a.answers?.[key] as T | undefined) ?? fallback
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next
        return { answers: { ...a.answers, [key]: v } }
      })
    },
    [key, fallback],
  )
  return { account, value, set }
}

/** A list of ids kept on the account, with a toggle. */
export function useKeptIds(key: string) {
  const { account, value, set } = useKept<string[]>(key, EMPTY)
  const toggle = React.useCallback((id: string) => {
    let on = false
    set((prev) => {
      on = !prev.includes(id)
      return on ? [...prev, id] : prev.filter((x) => x !== id)
    })
    return on
  }, [set])
  return { account, ids: value, has: (id: string) => value.includes(id), toggle }
}

const EMPTY: string[] = []
