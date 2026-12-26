"use client"

import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { DEPARTMENT_NEED } from "@/lib/data/education"

import * as React from "react"
import { toast } from "@/lib/toast"
import { MoreHorizontal, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldLabel } from "@/components/ui/field"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Panel } from "@/components/portal/panel"
import { StateBadge } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import { DEPARTMENTS } from "@/lib/data"
import { num } from "@/lib/i18n"

type Dept = (typeof DEPARTMENTS)[number]

export function DepartmentsManager() {
  const tr = useT()
  const lang = useLang()
  const [list, setList] = React.useState<Dept[]>(DEPARTMENTS)
  const [view, setView] = React.useState<"active" | "archived">("active")
  const [editing, setEditing] = React.useState<Dept | null>(null)
  const [form, setForm] = React.useState({ name: "", college: "", programmes: "1" })
  const shown = list.filter((d) => (view === "archived" ? d.archived : !d.archived))

  const open = (d: Dept | null) => {
    setEditing(d ?? ({ id: "new" } as Dept))
    setForm(d ? { name: tr(d.name), college: tr(d.college), programmes: String(d.programmes) } : { name: "", college: "", programmes: "1" })
  }
  const save = () => {
    if (!editing) return
    if (editing.id === "new") {
      setList((l) => [...l, { id: `d${Date.now()}`, name: { ar: form.name, en: form.name }, college: { ar: form.college, en: form.college }, students: 0, employed: 0, programmes: Number(form.programmes) || 1 }])
      toast(tr({ ar: "أُضيف القسم", en: "Department added" }))
    } else {
      setList((l) => l.map((d) => (d.id === editing.id ? { ...d, name: { ar: form.name, en: form.name }, college: { ar: form.college, en: form.college }, programmes: Number(form.programmes) || 1 } : d)))
      toast(tr({ ar: "حُفظت التعديلات", en: "Changes saved" }))
    }
    setEditing(null)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={view} onValueChange={(v) => setView(v as "active" | "archived")}>
          <TabsList className="h-11">
            <TabsTrigger value="active" className="h-9 px-4">{tr({ ar: "النشطة", en: "Active" })}</TabsTrigger>
            <TabsTrigger value="archived" className="h-9 px-4">{tr({ ar: "المؤرشفة", en: "Archived" })}</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button className="h-11 rounded-full px-5" onClick={() => open(null)}><Plus className="size-4" /> {tr({ ar: "إضافة قسم", en: "Add department" })}</Button>
      </div>
      {shown.length === 0 ? (
        <p className="rounded-3xl border border-dashed px-5 py-12 text-center text-muted-foreground">{tr({ ar: "لا أقسام مؤرشفة. ما تؤرشفه يبقى هنا بأرقامه.", en: "No archived departments. Whatever you archive stays here with its figures." })}</p>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {shown.map((d) => (
            <li key={d.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold">{tr(d.name)}</span>
                  <span className="text-sm text-muted-foreground">{tr(d.college)}</span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => open(d)}>{tr({ ar: "تعديل", en: "Edit" })}</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => { setList((l) => l.map((x) => (x.id === d.id ? { ...x, archived: !x.archived } : x))); toast(d.archived ? tr({ ar: "أُعيد القسم", en: "Department restored" }) : tr({ ar: "أُرشف القسم", en: "Department archived" })) }}>
                      {d.archived ? tr({ ar: "إعادة من الأرشيف", en: "Restore" }) : tr({ ar: "أرشفة", en: "Archive" })}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm tabular">
                <span>{lang === "ar" ? `${num(lang, d.students)} طالباً` : `${d.students.toLocaleString("en")} students`}</span>
                <span>{lang === "ar" ? (d.programmes === 1 ? "برنامج واحد" : d.programmes === 2 ? "برنامجان" : `${num(lang, d.programmes)} برامج`) : `${d.programmes} ${d.programmes === 1 ? "programme" : "programmes"}`}</span>
                {d.students > 0 && <StateBadge tone={d.employed >= 75 ? "success" : "outline"}>{lang === "ar" ? `توظيف ${d.employed}%` : `${d.employed}% employed`}</StateBadge>}
              </div>
              {DEPARTMENT_NEED[d.id] && (
                <Link href={`/university/departments/${d.id}`} className="flex min-h-11 items-center justify-between gap-2 rounded-2xl bg-muted px-4 text-sm font-medium transition-colors hover:bg-secondary/70 hover:text-secondary-foreground">
                  <span>{tr({ ar: "الاحتياج الفعلي للسوق", en: "Actual market need" })} <span className="font-normal text-muted-foreground tabular">· {lang === "ar" ? `${num(lang, DEPARTMENT_NEED[d.id].adverts)} إعلاناً` : `${DEPARTMENT_NEED[d.id].adverts} adverts`}</span></span>
                  {lang === "ar" ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
      <Panel
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        title={editing?.id === "new" ? tr({ ar: "إضافة قسم", en: "Add department" }) : tr({ ar: "تعديل القسم", en: "Edit department" })}
        footer={<Button className="h-12 rounded-full" disabled={!form.name.trim()} onClick={save}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        <Field><FieldLabel htmlFor="d-name">{tr({ ar: "اسم القسم", en: "Department name" })}</FieldLabel><Input id="d-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11" /></Field>
        <Field><FieldLabel htmlFor="d-college">{tr({ ar: "الكلية", en: "College" })}</FieldLabel><Input id="d-college" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} className="h-11" /></Field>
        <Field><FieldLabel htmlFor="d-prog">{tr({ ar: "عدد البرامج", en: "Programmes" })}</FieldLabel><Input id="d-prog" inputMode="numeric" value={form.programmes} onChange={(e) => setForm({ ...form, programmes: e.target.value.replace(/\D/g, "") })} className="h-11" /></Field>
      </Panel>
    </div>
  )
}
