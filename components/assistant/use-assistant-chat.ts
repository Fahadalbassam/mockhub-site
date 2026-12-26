"use client"

import * as React from "react"
import { updateAccount, useAccount, type Account } from "@/lib/account"
import { useMyApplications } from "@/lib/store"
import { exampleFor, companyById, universityById, type MvAnswers } from "@/lib/data"
import type { Txt } from "@/lib/i18n"
import type { Role } from "@/lib/routes"
import { greeting, replyLength, respond, type ChatMsg, type Ctx, type Flow, type Reply } from "@/components/assistant/replies"

/*
 * The conversation behind the career assistant. It lives in the portal shell,
 * so it survives moving between pages, and is saved on the account
 * (answers.assistant) so a reload brings back the last messages.
 */

type Stored = { msgs: ChatMsg[]; flow: Flow }
const KEEP = 60

let seq = 0
const nextId = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`

function orgFor(account: Account | null | undefined, role: Role): Txt {
  const ws = account?.workspace?.name
  if (role === "company") return ws ? { ar: ws, en: ws } : companyById("namaa").name
  const uni = account?.university ? universityById(account.university) : undefined
  if (uni) return uni.short
  return ws ? { ar: ws, en: ws } : { ar: "جامعتكم", en: "your university" }
}

export function useAssistantChat(role: Role) {
  const account = useAccount()
  const apps = useMyApplications(account?.email)
  const [conv, setConv] = React.useState<Stored>({ msgs: [], flow: null })
  const [typing, setTyping] = React.useState(false)
  const [loadedFor, setLoadedFor] = React.useState<string | null>(null)
  const state = React.useRef<Stored>(conv)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  // Bring back this account's conversation once it is known (and again if the account changes).
  const email = account?.email ?? null
  if (email && loadedFor !== email) {
    const stored = account?.answers?.assistant as Stored | undefined
    setLoadedFor(email)
    setConv({ msgs: Array.isArray(stored?.msgs) ? stored.msgs : [], flow: stored?.flow ?? null })
  }
  React.useEffect(() => {
    state.current = conv
  }, [conv])

  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const ctx: Ctx = React.useMemo(() => {
    const answers = (account?.answers ?? {}) as Record<string, unknown>
    const mv = answers.mv as { answers?: Partial<MvAnswers> } | undefined
    const cv = answers.cv as { fixed?: string[] } | undefined
    return {
      role,
      name: (account?.name ?? "").split(" ")[0] ?? "",
      apps,
      mvAnswers: mv?.answers ?? { field: answers.field as string | undefined, city: answers.city as string | undefined },
      mvDone: !!mv,
      cvFixed: cv?.fixed ?? [],
      org: orgFor(account, role),
      coop: !!exampleFor(account?.email)?.coop || !!(answers.coop as { logs?: unknown[] } | undefined)?.logs,
    }
  }, [account, apps, role])

  const commit = React.useCallback((next: ChatMsg[], flow: Flow) => {
    const kept = next.slice(-KEEP)
    state.current = { msgs: kept, flow }
    setConv(state.current)
    updateAccount((a) => ({ answers: { ...a.answers, assistant: { msgs: kept, flow } } }))
  }, [])

  /** Adds the person's message, then the reply after a short, natural pause. */
  const send = React.useCallback(
    (input: { payload?: string; text?: string; label: Txt }) => {
      if (timer.current) return
      const { flow } = state.current
      commit([...state.current.msgs, { id: nextId(), from: "me", text: input.label }], flow)
      const { reply, flow: after }: { reply: Reply; flow: Flow } = respond(ctx, flow, input)
      setTyping(true)
      const pause = 700 + Math.min(1500, replyLength(reply) * 2.5)
      timer.current = setTimeout(() => {
        timer.current = null
        setTyping(false)
        commit([...state.current.msgs, { id: nextId(), from: "assistant", ...reply }], after)
      }, pause)
    },
    [commit, ctx],
  )

  const reset = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    setTyping(false)
    commit([], null)
  }, [commit])

  return { msgs: conv.msgs, typing, send, reset, greeting: greeting(ctx), ready: !!account }
}
