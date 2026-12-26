"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { MoreHorizontal, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { BucketEmpty, LifecycleTabs, type Bucket } from "@/components/portal/lifecycle-tabs"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { Confirm, Panel } from "@/components/portal/panel"
import { useT } from "@/components/providers/lang"
import { ago, UPDATES } from "@/lib/data"

type Update = (typeof UPDATES)[number]
const KINDS = [
  { ar: "المناهج", en: "Curricula" }, { ar: "برامج جديدة", en: "New programmes" }, { ar: "إنجازات بحثية", en: "Research" },
  { ar: "إنجازات الأساتذة والطلاب", en: "Faculty and student achievements" }, { ar: "إعلانات رسمية", en: "Announcements" },
]
const STATE = { draft: { ar: "مسودة", en: "Draft" }, published: { ar: "منشور", en: "Published" }, unpublished: { ar: "أُلغي نشره", en: "Unpublished" } }
const bucketOf = (s: Update["state"]): Bucket => (s === "draft" ? "drafts" : s === "published" ? "active" : "ended")

export function UpdatesManager() {
  const tr = useT()
  const [list, setList] = React.useState<Update[]>(UPDATES)
  const [bucket, setBucket] = React.useState<Bucket>("active")
  const [editing, setEditing] = React.useState<Update | null>(null)
  const [form, setForm] = React.useState({ title: "", kind: "0", body: "" })
  const [del, setDel] = React.useState<string | null>(null)
  const shown = list.filter((u) => bucketOf(u.state) === bucket)
  const setState = (id: string, state: Update["state"], msg: { ar: string; en: string }) => { setList((l) => l.map((u) => (u.id === id ? { ...u, state } : u))); toast(tr(msg)) }

  const open = (u: Update | null) => {
    setEditing(u ?? ({ id: "new" } as Update))
    setForm({ title: u ? tr(u.title) : "", kind: String(Math.max(0, KINDS.findIndex((k) => u && k.en === u.kind.en))), body: "" })
  }
  const save = (state: Update["state"]) => {
    const kind = KINDS[Number(form.kind)]
    if (editing?.id === "new") setList((l) => [{ id: `up${Date.now()}`, kind, title: { ar: form.title, en: form.title }, state, days: 0 }, ...l])
    else setList((l) => l.map((u) => (u.id === editing?.id ? { ...u, kind, title: { ar: form.title, en: form.title }, state } : u)))
    toast(state === "published" ? tr({ ar: "نُشر التحديث", en: "Update published" }) : tr({ ar: "حُفظت المسودة", en: "Draft saved" }))
    setBucket(state === "published" ? "active" : "drafts")
    setEditing(null)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LifecycleTabs value={bucket} onChange={setBucket} labels={{ ended: { ar: "ملغى نشرها", en: "Unpublished" } }} />
        <Button className="h-11 rounded-full px-5" onClick={() => open(null)}><Plus className="size-4" /> {tr({ ar: "تحديث جديد", en: "New update" })}</Button>
      </div>
      {shown.length === 0 ? <BucketEmpty bucket={bucket} what={{ ar: "تحديثات", en: "updates" }} /> : (
        <ul className="flex flex-col gap-3">
          {shown.map((u) => (
            <li key={u.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center md:p-5">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(u.title)} <StateBadge tone={toneOf(u.state)}>{tr(STATE[u.state])}</StateBadge></span>
                <span className="text-sm text-muted-foreground">{tr(u.kind)} · {tr(ago(u.days))}</span>
              </div>
              <div className="flex items-center gap-2">
                {u.state === "draft" && <Button className="h-10 rounded-full px-5" onClick={() => open(u)}>{tr({ ar: "متابعة", en: "Continue" })}</Button>}
                {u.state === "unpublished" && <Button className="h-10 rounded-full px-4" onClick={() => setState(u.id, "published", { ar: "أُعيد النشر", en: "Republished" })}>{tr({ ar: "إعادة النشر", en: "Republish" })}</Button>}
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {u.state !== "draft" && <DropdownMenuItem onClick={() => open(u)}>{tr({ ar: "تعديل", en: "Edit" })}</DropdownMenuItem>}
                    {u.state === "draft" && <DropdownMenuItem onClick={() => setState(u.id, "published", { ar: "نُشر التحديث", en: "Update published" })}>{tr({ ar: "نشر", en: "Publish" })}</DropdownMenuItem>}
                    {u.state === "published" && <DropdownMenuItem onClick={() => setState(u.id, "unpublished", { ar: "أُلغي النشر", en: "Unpublished" })}>{tr({ ar: "إلغاء النشر", en: "Unpublish" })}</DropdownMenuItem>}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => setDel(u.id)}>{tr({ ar: "حذف", en: "Delete" })}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Panel
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        title={editing?.id === "new" ? tr({ ar: "تحديث جديد", en: "New update" }) : tr({ ar: "تعديل التحديث", en: "Edit update" })}
        footer={
          <div className="flex gap-2">
            <Button variant="outline" className="h-12 flex-1 rounded-full" disabled={!form.title.trim()} onClick={() => save("draft")}>{tr({ ar: "حفظ كمسودة", en: "Save draft" })}</Button>
            <Button className="h-12 flex-1 rounded-full" disabled={!form.title.trim()} onClick={() => save("published")}>{tr({ ar: "نشر", en: "Publish" })}</Button>
          </div>
        }
      >
        <Field>
          <FieldLabel htmlFor="u-kind">{tr({ ar: "النوع", en: "Type" })}</FieldLabel>
          <SelectField id="u-kind" value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v })} options={KINDS.map((k, i) => ({ value: String(i), label: tr(k) }))} />
        </Field>
        <Field><FieldLabel htmlFor="u-title">{tr({ ar: "العنوان", en: "Title" })}</FieldLabel><Input id="u-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="h-11" /></Field>
        <Field><FieldLabel htmlFor="u-body">{tr({ ar: "النص", en: "Text" })}</FieldLabel><Textarea id="u-body" rows={6} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
      </Panel>
      <Confirm
        open={!!del}
        onOpenChange={(o) => !o && setDel(null)}
        title={tr({ ar: "حذف التحديث؟", en: "Delete this update?" })}
        description={tr({ ar: "يُحذف نهائياً من صفحة الجامعة. لا يمكن التراجع.", en: "It's removed from the university page for good. This can't be undone." })}
        action={tr({ ar: "حذف", en: "Delete" })}
        onConfirm={() => { setList((l) => l.filter((u) => u.id !== del)); setDel(null); toast(tr({ ar: "حُذف التحديث", en: "Update deleted" })) }}
      />
    </div>
  )
}
