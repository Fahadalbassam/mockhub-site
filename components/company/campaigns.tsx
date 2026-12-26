"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CampaignBuilder, CAMPAIGN_TYPES, type CampaignDraft } from "@/components/campaigns/campaign-builder"
import { toast } from "@/lib/toast"
import { MoreHorizontal, Plus, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { BucketEmpty, LifecycleTabs, type Bucket } from "@/components/portal/lifecycle-tabs"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { Confirm } from "@/components/portal/panel"
import { Stat, StatGrid } from "@/components/portal/stat"
import { Section } from "@/components/page-header"
import { UserAvatar } from "@/components/shell/user-avatar"
import { SetCrumb } from "@/components/shell/crumbs"
import { useLang, useT } from "@/components/providers/lang"
import { ago, CAMPAIGN_STATES, personById, PEOPLE, type CampaignState } from "@/lib/data"
import { duplicateCampaign, isSavedCampaignId, newId, removeCampaign, saveCampaign, setCampaignState, useCompanyCampaigns, type CompanyCampaign } from "@/lib/company-store"
import { CAMPAIGN_INVITEES } from "@/lib/data/org-extra"
import { num } from "@/lib/i18n"

const noop = () => () => {}
const RECRUITMENT = { ar: "استقطاب", en: "Recruitment" }

const bucketOf = (s: CampaignState): Bucket => (s === "draft" ? "drafts" : s === "active" || s === "paused" || s === "review" ? "active" : s === "archived" ? "archived" : "ended")

/** Recruitment campaigns: same states and buttons as every other campaign list. */
export function CompanyCampaigns() {
  const tr = useT()
  const lang = useLang()
  const [bucket, setBucket] = React.useState<Bucket>("active")
  const [del, setDel] = React.useState<string | null>(null)
  const params = useSearchParams()
  const [building, setBuilding] = React.useState(params.get("new") === "1")
  const [continuing, setContinuing] = React.useState<Partial<CampaignDraft> | undefined>(undefined)
  const list = useCompanyCampaigns()
  const shown = list.filter((c) => bucketOf(c.state) === bucket)
  const set = (id: string, s: CampaignState, msg: { ar: string; en: string }) => { setCampaignState(id, s); toast(tr(msg)) }
  const duplicate = (c: CompanyCampaign) => {
    duplicateCampaign(c)
    setBucket("drafts")
    toast(tr({ ar: "أُنشئت نسخة كمسودة في تبويب المسودات", en: "A copy was created under Drafts" }))
  }
  const cont = (c: CompanyCampaign) => {
    setContinuing(c.draft ? { ...c.draft, id: c.id } : { id: c.id, title: tr(c.title) })
    setBuilding(true)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LifecycleTabs value={bucket} onChange={setBucket} />
        <Button className="h-11 rounded-full px-5" onClick={() => { setContinuing(undefined); setBuilding(true) }}><Plus className="size-4" /> {tr({ ar: "حملة جديدة", en: "New campaign" })}</Button>
      </div>
      {shown.length === 0 ? <BucketEmpty bucket={bucket} what={{ ar: "حملات", en: "campaigns" }} /> : (
        <ul className="flex flex-col gap-3">
          {shown.map((c) => {
            const ended = c.state === "ended"
            return (
              <li key={c.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/company/campaigns/${c.id}`} className="font-semibold hover:underline hover:underline-offset-4">{tr(c.title)}</Link>
                    <StateBadge tone={toneOf(c.state)}>{c.state === "active" ? tr({ ar: "جارية", en: "Running" }) : tr(CAMPAIGN_STATES[c.state])}</StateBadge>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {c.state === "draft" ? tr({ ar: "آخر تعديل اليوم", en: "Edited today" }) : lang === "ar" ? `وصلت إلى ${num(lang, c.reach)} · ${num(lang, c.responses)} استجابة · ${tr(ago(c.days))}` : `Reached ${c.reach.toLocaleString("en")} · ${c.responses} responses · ${tr(ago(c.days))}`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {c.state === "draft" && <Button className="h-10 rounded-full px-5" onClick={() => cont(c)}>{tr({ ar: "متابعة", en: "Continue" })}</Button>}
                  {c.state === "active" && <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => set(c.id, "paused", { ar: "أوقفت الحملة مؤقتاً", en: "Campaign paused" })}>{tr({ ar: "إيقاف مؤقت", en: "Pause" })}</Button>}
                  {c.state === "paused" && <Button className="h-10 rounded-full px-4" onClick={() => set(c.id, "active", { ar: "استُؤنفت الحملة", en: "Campaign resumed" })}>{tr({ ar: "استئناف", en: "Resume" })}</Button>}
                  {ended && (
                    <>
                      <Button className="h-10 rounded-full px-4" onClick={() => set(c.id, "active", { ar: "جُددت الحملة لمدة 30 يوماً", en: "Campaign renewed for 30 days" })}>{tr({ ar: "تجديد", en: "Renew" })}</Button>
                      <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => duplicate(c)}>{tr({ ar: "نسخ", en: "Duplicate" })}</Button>
                    </>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {c.state === "draft" && <DropdownMenuItem onClick={() => set(c.id, "active", { ar: "أُطلقت الحملة", en: "Campaign launched" })}>{tr({ ar: "إطلاق", en: "Launch" })}</DropdownMenuItem>}
                      {c.state !== "draft" && <DropdownMenuItem render={<Link href={`/company/campaigns/${c.id}`} />}>{tr({ ar: "التفاصيل", en: "Details" })}</DropdownMenuItem>}
                      {!ended && c.state !== "draft" && <DropdownMenuItem onClick={() => duplicate(c)}>{tr({ ar: "نسخ", en: "Duplicate" })}</DropdownMenuItem>}
                      {(c.state === "active" || c.state === "paused") && <DropdownMenuItem onClick={() => set(c.id, "ended", { ar: "انتهت الحملة", en: "Campaign ended" })}>{tr({ ar: "إنهاء", en: "End" })}</DropdownMenuItem>}
                      {ended && <DropdownMenuItem onClick={() => set(c.id, "archived", { ar: "أُرشفت الحملة", en: "Campaign archived" })}>{tr({ ar: "أرشفة", en: "Archive" })}</DropdownMenuItem>}
                      {c.state === "archived" && <DropdownMenuItem onClick={() => set(c.id, "ended", { ar: "أُعيدت من الأرشيف", en: "Restored from the archive" })}>{tr({ ar: "إعادة من الأرشيف", en: "Restore" })}</DropdownMenuItem>}
                      {c.state === "draft" && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onClick={() => setDel(c.id)}>{tr({ ar: "حذف المسودة", en: "Delete draft" })}</DropdownMenuItem>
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
        owner="company"
        open={building}
        onOpenChange={setBuilding}
        initial={continuing}
        onDone={(d, state) => {
          // Keep the id when continuing a draft; a brand-new campaign gets its own.
          const id = continuing?.id && d.id === continuing.id ? d.id : isSavedCampaignId(d.id) ? d.id : newId("cpx")
          const kept = list.find((c) => c.id === id)
          const typed = CAMPAIGN_TYPES.company.find((t) => t.id === d.type)?.label
          const title = kept && (kept.title.ar === d.title || kept.title.en === d.title) ? kept.title : { ar: d.title || "بدون عنوان", en: d.title || "Untitled" }
          saveCampaign({
            id,
            type: typed ?? kept?.type ?? RECRUITMENT,
            title,
            state: state === "active" ? "active" : "draft",
            reach: kept?.reach ?? 0,
            responses: kept?.responses ?? 0,
            days: 0,
            draft: { type: d.type, title: d.title, summary: d.summary, audience: d.audience, weeks: d.weeks },
          })
          setBucket(state === "active" ? "active" : "drafts")
          setBuilding(false)
        }}
      />
      <Confirm
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title={tr({ ar: "حذف المسودة؟", en: "Delete this draft?" })}
        description={tr({ ar: "لا يمكن التراجع عن الحذف.", en: "This can't be undone." })}
        action={tr({ ar: "حذف", en: "Delete" })}
        onConfirm={() => { removeCampaign(del!); setDel(null); toast(tr({ ar: "حُذفت المسودة", en: "Draft deleted" })) }}
      />
    </div>
  )
}

const INVITE_STATES = {
  invited: { ar: "مدعو", en: "Invited" },
  applied: { ar: "قدّم", en: "Applied" },
  declined: { ar: "اعتذر", en: "Declined" },
} as const

export function CompanyCampaignDetail({ id }: { id: string }) {
  const tr = useT()
  const lang = useLang()
  const ready = React.useSyncExternalStore(noop, () => true, () => false)
  const c = useCompanyCampaigns().find((x) => x.id === id)
  // Campaigns created here start with no invitations; seeded ones carry their history.
  const [sent, setSent] = React.useState<typeof CAMPAIGN_INVITEES>([])
  const invitees = c && !c.saved ? [...CAMPAIGN_INVITEES, ...sent] : sent
  if (!c && !ready) return null
  if (!c) return <p className="text-muted-foreground">{tr({ ar: "لم نجد هذه الحملة.", en: "We couldn't find this campaign." })}</p>
  const applied = invitees.filter((i) => i.state === "applied").length
  const invited = invitees.filter((i) => i.state === "invited").length
  const more = PEOPLE.filter((p) => p.open && !invitees.some((i) => i.person === p.id)).slice(0, 3)
  return (
    <div className="flex flex-col gap-8">
      <SetCrumb title={c.title} />
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold md:text-[1.75rem]">{tr(c.title)}</h1>
          <StateBadge tone={toneOf(c.state)}>{c.state === "active" ? tr({ ar: "جارية", en: "Running" }) : tr(CAMPAIGN_STATES[c.state])}</StateBadge>
        </div>
        <p className="text-muted-foreground">{tr(c.type)} · {tr(ago(c.days))}</p>
      </div>
      <StatGrid>
        <Stat label={tr({ ar: "الوصول", en: "Reach" })} value={num(lang, c.reach)} line={tr({ ar: "شخص رأى الحملة في لوحته", en: "people saw it on their dashboard" })} />
        <Stat label={tr({ ar: "الاستجابات", en: "Responses" })} value={num(lang, c.responses)} line={tr({ ar: "فتحوا الحملة وتقدموا أو سألوا", en: "opened it and applied or asked" })} />
        <Stat label={tr({ ar: "قدّموا من الدعوات", en: "Applied from invites" })} value={num(lang, applied)} line={lang === "ar" ? `من ${num(lang, invitees.length)} دعوات مرسلة` : `of ${invitees.length} invitations sent`} />
        <Stat label={tr({ ar: "بانتظار الرد", en: "Awaiting reply" })} value={num(lang, invited)} line={tr({ ar: "تذكير تلقائي بعد 3 أيام", en: "Automatic reminder after 3 days" })} />
      </StatGrid>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Section title={tr({ ar: "المدعوون", en: "Invited people" })}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {invitees.map((i) => {
              const p = personById(i.person)
              return (
                <li key={i.person} className="flex items-center gap-3 px-5 py-3">
                  <UserAvatar name={tr(p.name)} className="size-10" />
                  <span className="flex min-w-0 flex-1 flex-col"><span className="font-medium">{tr(p.name)}</span><span className="truncate text-sm text-muted-foreground">{tr(p.headline)}</span></span>
                  <StateBadge tone={i.state === "applied" ? "success" : i.state === "declined" ? "outline" : "sand"}>{tr(INVITE_STATES[i.state])}</StateBadge>
                </li>
              )
            })}
          </ul>
          {c.state !== "ended" && c.state !== "archived" && (
            <Button render={<Link href={`/company/applicants?campaign=${c.id}`} />} variant="outline" className="h-11 w-fit rounded-full">{tr({ ar: "افتح مسار هذه الحملة في لوحة المتقدمين", en: "Open this campaign's pipeline on the board" })}</Button>
          )}
        </Section>
        <Section title={tr({ ar: "ادعُ المزيد", en: "Invite more" })}>
          <ul className="flex flex-col gap-2">
            {more.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl border bg-card p-3">
                <UserAvatar name={tr(p.name)} className="size-9" />
                <span className="flex min-w-0 flex-1 flex-col"><span className="truncate text-sm font-medium">{tr(p.name)}</span><span className="truncate text-xs text-muted-foreground">{tr(p.headline)}</span></span>
                <Button size="sm" className="h-9 rounded-full px-3" onClick={() => { setSent((x) => [...x, { person: p.id, state: "invited" }]); toast(tr({ ar: "أُرسلت الدعوة، تظهر في لوحته", en: "Invitation sent; it shows on their dashboard" })) }}><Send className="size-3.5" /> {tr({ ar: "دعوة", en: "Invite" })}</Button>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
