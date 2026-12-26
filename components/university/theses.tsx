"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CAMPAIGN_TYPES, CampaignBuilder, type CampaignDraft } from "@/components/campaigns/campaign-builder"
import { toast } from "@/lib/toast"
import { Check, Eye, MessageCircleQuestion, MoreHorizontal, Plus, Share2, Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldLabel } from "@/components/ui/field"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { BucketEmpty, LifecycleTabs, type Bucket } from "@/components/portal/lifecycle-tabs"
import { StateBadge, type Tone } from "@/components/portal/state-badge"
import { Panel } from "@/components/portal/panel"
import { Section } from "@/components/page-header"
import { useLang, useT } from "@/components/providers/lang"
import { DEPARTMENTS } from "@/lib/data"
import { THESIS_DETAILS } from "@/lib/data/org-extra"
import Link from "next/link"
import { publishResearch, usePartnershipRequests } from "@/components/research/research-data"
import { RequestList } from "@/components/research/research-detail"
import { num, type Txt } from "@/lib/i18n"
import { deleteThesis, newId, restoreThesis, saveThesis, setThesisState, useThesisCampaigns, type ThesisItem, type ThesisState } from "./campus-store"

export const THESIS_STATE: Record<ThesisState, { label: Txt; tone: Tone }> = {
  draft: { label: { ar: "مسودة", en: "Draft" }, tone: "outline" },
  review: { label: { ar: "بانتظار المراجعة", en: "Pending review" }, tone: "outline" },
  approved: { label: { ar: "معتمدة ومنشورة", en: "Approved and live" }, tone: "sand" },
  rejected: { label: { ar: "أعيدت للتعديل", en: "Sent back" }, tone: "danger" },
  closed: { label: { ar: "مغلقة", en: "Closed" }, tone: "neutral" },
}
const bucketOf = (s: ThesisState): Bucket => (s === "draft" || s === "rejected" ? "drafts" : s === "closed" ? "ended" : "active")

/** The type's label, whether the campaign was saved here (type id) or seeded (label). */
export function thesisType(c: ThesisItem): Txt {
  return CAMPAIGN_TYPES.university.find((t) => t.id === c.typeId)?.label ?? (c.type.ar ? c.type : CAMPAIGN_TYPES.university[0].label)
}

/** What the builder opens with when a campaign is continued. */
export function draftOf(c: ThesisItem, lang: "ar" | "en"): Partial<CampaignDraft> {
  if (c.saved) return c.saved.draft
  const type = CAMPAIGN_TYPES.university.find((t) => t.label.en === c.type.en)?.id ?? ""
  const d = THESIS_DETAILS[c.id]
  return { id: c.id, type, title: c.title[lang], summary: d ? d.summary[lang] : "", trl: d?.trl ?? 5 }
}

export function ThesisCampaigns() {
  const tr = useT()
  const lang = useLang()
  const [bucket, setBucket] = React.useState<Bucket>("active")
  const { rows: reqs, answer } = usePartnershipRequests("iau")
  const [openId, setOpenId] = React.useState<string | null>(null)
  const params = useSearchParams()
  const router = useRouter()
  const [building, setBuilding] = React.useState(params.get("new") === "1")
  const [initial, setInitial] = React.useState<Partial<CampaignDraft> | undefined>()
  const [sendBack, setSendBack] = React.useState<{ id: string; note: string } | null>(null)
  const list = useThesisCampaigns()
  const shown = list.filter((c) => bucketOf(c.state) === bucket)
  const pending = list.filter((c) => c.state === "review")
  const set = (id: string, s: ThesisState, msg: Txt) => { setThesisState(id, s); toast(tr(msg)) }
  const current = list.find((c) => c.id === openId)
  const detail = openId ? THESIS_DETAILS[openId] : undefined
  const deptName = (id?: string) => (id ? DEPARTMENTS.find((d) => d.id === id)?.name : undefined)

  const startNew = () => { setInitial(undefined); setBuilding(true) }
  const continueDraft = (c: ThesisItem) => { setOpenId(null); setInitial(draftOf(c, lang)); setBuilding(true) }
  const remove = (c: ThesisItem) => {
    deleteThesis(c.id)
    toast(tr({ ar: "حُذفت المسودة", en: "Draft deleted" }), { action: { label: tr({ ar: "تراجع", en: "Undo" }), onClick: () => restoreThesis(c.id) } })
  }
  const approve = (c: ThesisItem) => {
    set(c.id, "approved", { ar: "اعتُمدت الحملة ونُشرت على حاضنة موك هب، وأُبلغ صاحبها", en: "Approved and published on the MockHub incubator; its author was told" })
    void publishResearch({ ...c, state: "approved" }, true)
  }

  const byLine = (c: ThesisItem) => {
    const d = deptName(c.dept)
    if (!c.by && !d) return null
    return <span>{[c.by ? tr(c.by) : null, d ? tr(d) : null].filter(Boolean).join(" · ")}</span>
  }

  return (
    <div className="flex flex-col gap-8">
      {pending.length > 0 && (
        <Section title={tr({ ar: "بانتظار مراجعتك", en: "Waiting for your review" })}>
          <p className="-mt-1 text-sm text-muted-foreground">{tr({ ar: "حملات أرسلها أعضاء هيئة التدريس أو فريق المكتب. لا تُنشر قبل اعتمادك.", en: "Campaigns sent by faculty or the office team. Nothing goes live until you approve it." })}</p>
          <ul className="flex flex-col gap-3">
            {pending.map((c) => (
              <li key={c.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                <button type="button" onClick={() => setOpenId(c.id)} className="flex min-w-0 flex-1 flex-col gap-1 text-start">
                  <span className="font-semibold">{tr(c.title)}</span>
                  <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground"><span>{tr(thesisType(c))}</span>{byLine(c)}</span>
                </button>
                <div className="flex flex-wrap gap-2">
                  <Button className="h-10 rounded-full px-5" onClick={() => approve(c)}><Check className="size-4" /> {tr({ ar: "اعتماد ونشر", en: "Approve and publish" })}</Button>
                  <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => setSendBack({ id: c.id, note: "" })}><Undo2 className="size-4" /> {tr({ ar: "إعادة مع ملاحظة", en: "Send back with a note" })}</Button>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <LifecycleTabs value={bucket} onChange={setBucket} />
          <Button className="h-11 rounded-full px-5" onClick={startNew}><Plus className="size-4" /> {tr({ ar: "حملة جديدة", en: "New campaign" })}</Button>
        </div>
        {shown.length === 0 ? <BucketEmpty bucket={bucket} what={{ ar: "حملات", en: "campaigns" }} /> : (
          <ul className="flex flex-col gap-3">
            {shown.map((c) => {
              const d = THESIS_DETAILS[c.id]
              const editable = c.state === "draft" || c.state === "rejected"
              return (
                <li key={c.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
                  <button type="button" onClick={() => (editable ? continueDraft(c) : router.push(`/university/campaigns/${c.id}`))} className="flex min-w-0 flex-1 flex-col gap-1 text-start">
                    <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(c.title)} <StateBadge tone={THESIS_STATE[c.state].tone}>{tr(THESIS_STATE[c.state].label)}</StateBadge></span>
                    <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                      <span>{tr(thesisType(c))}</span>
                      {byLine(c)}
                      {d && <span>{lang === "ar" ? `مستوى الجاهزية ${d.trl}/9` : `TRL ${d.trl}/9`}</span>}
                      {d && d.views > 0 && <span className="flex items-center gap-1"><Eye className="size-3.5" />{num(lang, d.views)}</span>}
                      {d && d.enquiries > 0 && <span className="flex items-center gap-1"><MessageCircleQuestion className="size-3.5" />{num(lang, d.enquiries)}</span>}
                    </span>
                    {c.state === "rejected" && c.note && <span className="mt-1 rounded-2xl bg-muted px-3.5 py-2 text-sm">{tr({ ar: "ملاحظة المراجعة: ", en: "Review note: " })}{c.note}</span>}
                  </button>
                  <div className="flex items-center gap-2">
                    {editable && <Button className="h-10 rounded-full px-5" onClick={() => continueDraft(c)}>{tr({ ar: "متابعة", en: "Continue" })}</Button>}
                    {c.state === "closed" && <Button className="h-10 rounded-full px-4" onClick={() => set(c.id, "approved", { ar: "جُددت الحملة", en: "Campaign renewed" })}>{tr({ ar: "تجديد", en: "Renew" })}</Button>}
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem render={<Link href={`/university/campaigns/${c.id}`} />}>{tr({ ar: "صفحة البحث", en: "Research page" })}</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setOpenId(c.id)}>{tr({ ar: "التفاصيل والتحليلات", en: "Details and analytics" })}</DropdownMenuItem>
                        {c.state === "draft" && <DropdownMenuItem onClick={() => set(c.id, "review", { ar: "أُرسلت للمراجعة", en: "Submitted for review" })}>{tr({ ar: "إرسال للمراجعة", en: "Submit for review" })}</DropdownMenuItem>}
                        {c.state === "approved" && <DropdownMenuItem onClick={() => { navigator.clipboard?.writeText(location.origin + "/posts/" + c.id).catch(() => {}); toast(tr({ ar: "نُسخ رابط الحملة", en: "Campaign link copied" })) }}>{tr({ ar: "مشاركة", en: "Share" })}</DropdownMenuItem>}
                        {c.state === "approved" && <DropdownMenuItem onClick={() => { set(c.id, "closed", { ar: "أُغلقت الحملة وأُوقف نشرها على الحاضنة", en: "Campaign closed and taken down from the incubator" }); void publishResearch(c, false, "closed") }}>{tr({ ar: "إغلاق", en: "Close" })}</DropdownMenuItem>}
                        {c.state === "review" && <DropdownMenuItem onClick={() => set(c.id, "draft", { ar: "سُحبت إلى المسودات", en: "Moved back to drafts" })}>{tr({ ar: "سحب للتعديل", en: "Withdraw to edit" })}</DropdownMenuItem>}
                        {editable && <DropdownMenuItem variant="destructive" onClick={() => remove(c)}>{tr({ ar: "حذف المسودة", en: "Delete draft" })}</DropdownMenuItem>}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <Section title={tr({ ar: "طلبات الشراكة", en: "Partnership requests" })}>
        <p className="-mt-1 text-sm text-muted-foreground">{tr({ ar: "من الشركات والمستثمرين على موقع الحاضنة: شراكة، رعاية، ترخيص، تجربة ميدانية.", en: "From companies and investors on the incubator site: partnership, sponsorship, licensing, field trials." })}</p>
        <RequestList rows={reqs} onAnswer={answer} />
      </Section>

      <CampaignBuilder
        owner="university"
        open={building}
        initial={initial}
        onOpenChange={setBuilding}
        onDone={(d, state) => {
          const prev = list.find((c) => c.id === d.id)
          const id = prev ? d.id : newId("cpu")
          // Keep the builder's chosen type id, so the list shows the type that was picked.
          saveThesis({ id, draft: { ...d, id }, state: state === "draft" ? "draft" : "review", dept: prev?.dept ?? prev?.saved?.dept ?? "", by: prev?.by, email: prev?.email, at: Date.now() })
          setBucket(state === "draft" ? "drafts" : "active")
          toast(tr(state === "draft" ? { ar: "حُفظت المسودة", en: "Draft saved" } : { ar: "أُرسلت الحملة للمراجعة", en: "Campaign sent for review" }))
          setBuilding(false)
        }}
      />

      <Panel
        open={!!sendBack}
        onOpenChange={(o) => !o && setSendBack(null)}
        title={tr({ ar: "إعادة الحملة للتعديل", en: "Send the campaign back" })}
        description={tr({ ar: "تصل ملاحظتك إلى صاحب الحملة، وتعود إلى مسوداته.", en: "Your note reaches the author, and the campaign goes back to their drafts." })}
        footer={<Button className="h-12 rounded-full" disabled={!sendBack || sendBack.note.trim().length < 5} onClick={() => { setThesisState(sendBack!.id, "rejected", sendBack!.note.trim()); setSendBack(null); toast(tr({ ar: "أُعيدت الحملة مع ملاحظتك", en: "Campaign sent back with your note" })) }}>{tr({ ar: "إعادة", en: "Send back" })}</Button>}
      >
        <Field>
          <FieldLabel htmlFor="sb-note">{tr({ ar: "ما الذي يحتاج تعديلاً؟", en: "What needs changing?" })}</FieldLabel>
          <Textarea id="sb-note" rows={4} value={sendBack?.note ?? ""} onChange={(e) => setSendBack((s) => (s ? { ...s, note: e.target.value } : s))} placeholder={tr({ ar: "مثال: أضف نتائج التجربة الميدانية وحالة براءة الاختراع.", en: "For example: add the field trial results and the patent status." })} />
        </Field>
      </Panel>

      <Panel open={!!current} onOpenChange={(o) => !o && setOpenId(null)} title={current ? tr(current.title) : ""} description={current ? tr(thesisType(current)) : undefined}>
        {current && (
          <>
            {detail ? <p className="leading-relaxed">{tr(detail.summary)}</p> : current.saved?.draft.summary ? <p className="leading-relaxed">{current.saved.draft.summary}</p> : null}
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-muted p-4 text-sm">
              <div><dt className="text-muted-foreground">{tr({ ar: "الحالة", en: "Status" })}</dt><dd className="font-medium">{tr(THESIS_STATE[current.state].label)}</dd></div>
              <div><dt className="text-muted-foreground">{tr({ ar: "القسم", en: "Department" })}</dt><dd className="font-medium">{deptName(current.dept) ? tr(deptName(current.dept)!) : "—"}</dd></div>
              {(detail || current.by) && <div><dt className="text-muted-foreground">{tr({ ar: "الباحث الرئيسي", en: "Lead researcher" })}</dt><dd className="font-medium">{detail ? tr(detail.lead) : tr(current.by!)}</dd></div>}
              <div><dt className="text-muted-foreground">{tr({ ar: "مستوى الجاهزية التقنية", en: "Technology readiness" })}</dt><dd className="font-medium tabular">TRL {detail?.trl ?? current.saved?.draft.trl ?? 5}/9</dd></div>
              {detail && (
                <>
                  <div className="col-span-2"><dt className="text-muted-foreground">{tr({ ar: "براءة الاختراع", en: "Patent" })}</dt><dd className="font-medium">{tr(detail.patent)}</dd></div>
                  <div><dt className="text-muted-foreground">{tr({ ar: "المشاهدات", en: "Views" })}</dt><dd className="font-medium tabular">{num(lang, detail.views)}</dd></div>
                  <div><dt className="text-muted-foreground">{tr({ ar: "الاستفسارات", en: "Enquiries" })}</dt><dd className="font-medium tabular">{num(lang, detail.enquiries)}</dd></div>
                </>
              )}
            </dl>
            {current.note && current.state === "rejected" && <p className="rounded-2xl border px-4 py-3 text-sm">{tr({ ar: "ملاحظة المراجعة: ", en: "Review note: " })}{current.note}</p>}
            <span className="text-sm font-medium">{tr({ ar: "أقسام الملف العلمي", en: "Scientific file sections" })}</span>
            <ol className="flex list-decimal flex-col gap-1.5 ps-5 text-sm text-muted-foreground">
              {[{ ar: "الملخص التنفيذي", en: "Executive summary" }, { ar: "المشكلة", en: "Problem" }, { ar: "المنهجية", en: "Method" }, { ar: "النتائج", en: "Results" }, { ar: "الملكية الفكرية", en: "Intellectual property" }, { ar: "فرص التطبيق التجاري", en: "Commercial applications" }].map((s) => <li key={s.en}>{tr(s)}</li>)}
            </ol>
            <div className="flex flex-wrap gap-2">
              {current.state === "review" && <Button className="h-11 rounded-full" onClick={() => { approve(current); setOpenId(null) }}><Check className="size-4" /> {tr({ ar: "اعتماد ونشر", en: "Approve and publish" })}</Button>}
              {current.state === "review" && <Button variant="outline" className="h-11 rounded-full" onClick={() => { setSendBack({ id: current.id, note: "" }); setOpenId(null) }}>{tr({ ar: "إعادة مع ملاحظة", en: "Send back with a note" })}</Button>}
              {(current.state === "draft" || current.state === "rejected") && <Button className="h-11 rounded-full" onClick={() => continueDraft(current)}>{tr({ ar: "متابعة التحرير", en: "Continue editing" })}</Button>}
              {current.state === "approved" && <Button variant="outline" className="h-11 w-fit rounded-full" onClick={() => toast(tr({ ar: "نُسخ الرابط", en: "Link copied" }))}><Share2 className="size-4" /> {tr({ ar: "مشاركة", en: "Share" })}</Button>}
            </div>
          </>
        )}
      </Panel>
    </div>
  )
}
