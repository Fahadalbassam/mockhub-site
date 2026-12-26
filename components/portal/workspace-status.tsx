"use client"

import * as React from "react"
import { Clock } from "lucide-react"
import { useT } from "@/components/providers/lang"
import { updateAccount, useAccount, type WorkspaceState } from "@/lib/account"

const STATES: WorkspaceState[] = ["approved", "info_requested", "rejected", "suspended"]

/** The decision key the admin writes to: one per workspace, one per faculty member. */
export function workspaceDecisionKey(a: { email: string; role: string; workspace?: { id: string } }) {
  if (!a.workspace) return null
  return a.role === "faculty" ? `faculty:${a.email}` : `workspace:${a.workspace.id}`
}

/**
 * "Under review" note on company and university workspaces. A staff decision
 * from the admin wins (approved, more information, rejected, suspended); with
 * no decision yet, approval lands shortly so the flow stays visible.
 */
export function WorkspaceStatus() {
  const account = useAccount()
  const tr = useT()
  const status = account?.workspace?.status
  const key = account ? workspaceDecisionKey(account) : null
  React.useEffect(() => {
    if (!key || key.endsWith(":new")) return
    let live = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const set = (s: WorkspaceState) =>
      updateAccount((a) => (a.workspace && a.workspace.status !== s ? { workspace: { ...a.workspace, status: s } } : {}))
    fetch("/api/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key }) })
      .then((r) => r.json())
      .then(({ status: decided }: { status: string | null }) => {
        if (!live) return
        if (decided && (STATES as string[]).includes(decided)) {
          if (decided !== status) set(decided as WorkspaceState)
        }
        else if (status === "review") timer = setTimeout(() => set("approved"), 8000)
      })
      .catch(() => {
        if (live && status === "review") timer = setTimeout(() => set("approved"), 8000)
      })
    return () => {
      live = false
      if (timer) clearTimeout(timer)
    }
  }, [key, status])

  if (!status || status === "approved") return null
  const faculty = account?.role === "faculty"
  const text =
    status === "info_requested"
      ? tr({ ar: "طلب فريق موك هب معلومات إضافية لإكمال التوثيق. ستصلك التفاصيل على بريدك.", en: "MockHub's team needs a little more information to finish verifying. The details are on their way to your email." })
      : status === "rejected"
        ? faculty
          ? tr({ ar: "لم يعتمد مكتب الجامعة طلب انضمامك. تواصل معهم إن رأيت أن هناك خطأ.", en: "The university office didn't approve your join request. Contact them if you think this is a mistake." })
          : tr({ ar: "لم يكتمل توثيق مساحتك. تواصل مع فريق موك هب لمعرفة السبب.", en: "Your workspace wasn't verified. Contact MockHub's team to find out why." })
        : status === "suspended"
          ? tr({ ar: "مساحتك موقوفة مؤقتاً. تواصل مع فريق موك هب لإعادتها.", en: "Your workspace is paused for now. Contact MockHub's team to restore it." })
          : faculty
            ? tr({ ar: "طلب انضمامك قيد المراجعة لدى مكتب الجامعة. يمكنك تصفح متدربيك في الأثناء.", en: "Your join request is with the university office. You can look around your trainees meanwhile." })
            : tr({ ar: "مساحتك قيد المراجعة لدى فريق موك هب. يمكنك إعداد المسودات، وتُنشر بعد التوثيق.", en: "Your workspace is being reviewed by MockHub's team. You can prepare drafts; they publish once verified." })
  return (
    <div role="status" className="mb-6 flex items-start gap-3 rounded-2xl bg-secondary px-4 py-3 text-sm text-secondary-foreground">
      <Clock className="mt-0.5 size-4 shrink-0" />
      <p className="leading-relaxed">{text}</p>
    </div>
  )
}
