"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { MoreHorizontal, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { BucketEmpty, LifecycleTabs, type Bucket } from "@/components/portal/lifecycle-tabs"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { CampaignBuilder, CAMPAIGN_TYPES, type CampaignDraft, type CampaignOwner } from "@/components/campaigns/campaign-builder"
import { Confirm } from "@/components/me/panel"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { ago, CAMPAIGN_STATES, CAMPAIGNS, type CampaignState } from "@/lib/data"
import { num, type Txt } from "@/lib/i18n"

type Row = { id: string; type: Txt; title: Txt; state: CampaignState; reach: number; responses: number; days: number; draft?: CampaignDraft }

const bucketOf = (s: CampaignState): Bucket => (s === "draft" ? "drafts" : s === "ended" ? "ended" : s === "archived" ? "archived" : "active")

/** Lifecycle list plus the shared builder, for any owner. */
export function CampaignList({ owner }: { owner: CampaignOwner }) {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const [bucket, setBucket] = React.useState<Bucket>("active")
  const [states, setStates] = React.useState<Record<string, CampaignState>>({})
  const [gone, setGone] = React.useState<string[]>([])
  const [building, setBuilding] = React.useState<{ initial?: Partial<CampaignDraft>; edit?: CampaignState } | null>(null)
  const [del, setDel] = React.useState<string | null>(null)
  const created = ((account?.answers?.campaigns as Record<string, (CampaignDraft & { state: CampaignState })[]> | undefined)?.[owner]) ?? []

  const typeLabel = (id: string): Txt => CAMPAIGN_TYPES[owner].find((t) => t.id === id)?.label ?? { ar: "حملة", en: "Campaign" }
  const typeId = (label: Txt) => CAMPAIGN_TYPES[owner].find((t) => t.label.ar === label.ar || t.label.en === label.en)?.id ?? CAMPAIGN_TYPES[owner][0].id
  const rows: Row[] = [
    ...created.map((c) => {
      // An edited seed campaign keeps its reach and age.
      const seed = CAMPAIGNS.find((x) => x.id === c.id)
      return { id: c.id, type: typeLabel(c.type), title: { ar: c.title || "بدون عنوان", en: c.title || "Untitled" }, state: c.state, reach: seed?.reach ?? 0, responses: seed?.responses ?? 0, days: seed?.days ?? 0, draft: c }
    }),
    ...CAMPAIGNS.filter((c) => c.owner === owner && !created.some((x) => x.id === c.id)),
  ]
    .filter((r) => !gone.includes(r.id))
    .map((r) => ({ ...r, state: states[r.id] ?? r.state }))
  const shown = rows.filter((r) => bucketOf(r.state) === bucket)

  const saveCreated = (draft: CampaignDraft, state: CampaignState) =>
    updateAccount((a) => {
      const all = (a.answers.campaigns as Record<string, (CampaignDraft & { state: CampaignState })[]> | undefined) ?? {}
      const list = (all[owner] ?? []).filter((x) => x.id !== draft.id)
      return { answers: { ...a.answers, campaigns: { ...all, [owner]: [{ ...draft, state }, ...list] } } }
    })

  const set = (id: string, s: CampaignState, msg: Txt) => { setStates((x) => ({ ...x, [id]: s })); toast(tr(msg)) }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LifecycleTabs value={bucket} onChange={setBucket} />
        <Button className="h-11 rounded-full px-5" onClick={() => setBuilding({})}><Plus className="size-4" /> {tr({ ar: "حملة جديدة", en: "New campaign" })}</Button>
      </div>
      {shown.length === 0 ? (
        <BucketEmpty bucket={bucket} what={{ ar: "حملات", en: "campaigns" }} />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((r) => {
            const ended = r.state === "ended"
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{tr(r.title)}</span>
                    <StateBadge tone={toneOf(r.state)}>{tr(CAMPAIGN_STATES[r.state])}</StateBadge>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {tr(r.type)}
                    {r.reach > 0 && ` · ${lang === "ar" ? `وصلت إلى ${num(lang, r.reach)}، ${num(lang, r.responses)} تفاعل` : `reached ${num(lang, r.reach)}, ${num(lang, r.responses)} responses`}`}
                    {r.state !== "draft" && ` · ${tr(ago(r.days))}`}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {r.state === "draft" && <Button className="h-10 rounded-full px-5" onClick={() => setBuilding({ initial: r.draft ?? { id: r.id, title: tr(r.title) } })}>{tr({ ar: "متابعة", en: "Continue" })}</Button>}
                  {r.state === "active" && <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => set(r.id, "paused", { ar: "أُوقفت الحملة مؤقتاً", en: "Campaign paused" })}>{tr({ ar: "إيقاف مؤقت", en: "Pause" })}</Button>}
                  {r.state === "paused" && <Button className="h-10 rounded-full px-4" onClick={() => set(r.id, "active", { ar: "استُؤنفت الحملة", en: "Campaign resumed" })}>{tr({ ar: "استئناف", en: "Resume" })}</Button>}
                  {ended && (
                    <>
                      <Button className="h-10 rounded-full px-4" onClick={() => set(r.id, "active", { ar: "جُددت الحملة لأربعة أسابيع", en: "Campaign renewed for four weeks" })}>{tr({ ar: "تجديد", en: "Renew" })}</Button>
                      <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => setBuilding({ initial: { title: tr(r.title) } })}>{tr({ ar: "نسخ", en: "Duplicate" })}</Button>
                    </>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {(r.state === "active" || r.state === "paused" || r.state === "review") && (
                        <DropdownMenuItem onClick={() => setBuilding({ edit: r.state, initial: r.draft ?? { id: r.id, type: typeId(r.type), title: tr(r.title), summary: "" } })}>{tr({ ar: "تعديل", en: "Edit" })}</DropdownMenuItem>
                      )}
                      {r.state !== "draft" && !ended && <DropdownMenuItem onClick={() => setBuilding({ initial: { title: tr(r.title) } })}>{tr({ ar: "نسخ", en: "Duplicate" })}</DropdownMenuItem>}
                      {(r.state === "active" || r.state === "paused") && <DropdownMenuItem onClick={() => set(r.id, "ended", { ar: "أُنهيت الحملة", en: "Campaign ended" })}>{tr({ ar: "إنهاء", en: "End" })}</DropdownMenuItem>}
                      {r.state !== "archived" && r.state !== "draft" && <DropdownMenuItem onClick={() => set(r.id, "archived", { ar: "أُرشفت الحملة", en: "Campaign archived" })}>{tr({ ar: "أرشفة", en: "Archive" })}</DropdownMenuItem>}
                      {r.state === "archived" && <DropdownMenuItem onClick={() => set(r.id, "ended", { ar: "أُعيدت من الأرشيف", en: "Restored from the archive" })}>{tr({ ar: "إعادة من الأرشيف", en: "Restore" })}</DropdownMenuItem>}
                      {r.state === "draft" && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => setDel(r.id)}>{tr({ ar: "حذف المسودة", en: "Delete draft" })}</DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <CampaignBuilder
        owner={owner}
        open={!!building}
        onOpenChange={(o) => !o && setBuilding(null)}
        initial={building?.initial}
        editing={!!building?.edit}
        onDone={(draft, state) => {
          if (building?.edit) {
            const keep = states[draft.id] ?? building.edit
            saveCreated(draft, keep)
            toast(tr({ ar: "حُفظت تعديلات الحملة", en: "Campaign changes saved" }))
            return
          }
          saveCreated(draft, state)
          setStates((x) => ({ ...x, [draft.id]: state }))
          setBucket(bucketOf(state))
          toast(state === "draft" ? tr({ ar: "حُفظت المسودة", en: "Draft saved" }) : state === "review" ? tr({ ar: "أُرسلت الحملة للمراجعة", en: "Campaign sent for review" }) : tr({ ar: "نُشرت الحملة", en: "Campaign published" }))
        }}
      />

      <Confirm
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title={tr({ ar: "حذف المسودة؟", en: "Delete this draft?" })}
        description={tr({ ar: "لا يمكن التراجع عن الحذف.", en: "This can't be undone." })}
        confirm={tr({ ar: "حذف", en: "Delete" })}
        cancel={tr({ ar: "إلغاء", en: "Cancel" })}
        onConfirm={() => { setGone((g) => [...g, del!]); toast(tr({ ar: "حُذفت المسودة", en: "Draft deleted" })) }}
      />
    </div>
  )
}
