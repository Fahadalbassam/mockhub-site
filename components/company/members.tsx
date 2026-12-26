"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { MoreHorizontal, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { StateBadge } from "@/components/portal/state-badge"
import { Confirm, Panel } from "@/components/portal/panel"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useT } from "@/components/providers/lang"
import { MEMBER_ROLES, MEMBERS, type MemberRole } from "@/lib/data/org-extra"

/** The company's recruiting team: invite, set role, remove. */
export function MembersManager() {
  const tr = useT()
  const [list, setList] = React.useState(MEMBERS)
  const [inviting, setInviting] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState<MemberRole>("recruiter")
  const [removing, setRemoving] = React.useState<string | null>(null)
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)

  return (
    <div className="flex flex-col gap-5">
      <Button className="h-11 w-fit rounded-full px-5" onClick={() => setInviting(true)}><UserPlus className="size-4" /> {tr({ ar: "دعوة زميل", en: "Invite a colleague" })}</Button>
      <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
        {list.map((m) => (
          <li key={m.id} className="flex items-center gap-3 px-4 py-3.5 md:px-5">
            <UserAvatar name={tr(m.name)} className="size-10" tone={m.pending ? "muted" : "sand"} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex flex-wrap items-center gap-2 font-medium">{tr(m.name)} {m.pending && <StateBadge tone="outline">{tr({ ar: "بانتظار القبول", en: "Pending" })}</StateBadge>}</span>
              <span className="truncate text-sm text-muted-foreground" dir="ltr">{m.email}</span>
            </div>
            <span className="hidden text-sm text-muted-foreground sm:block">{tr(m.last)}</span>
            <StateBadge tone={m.role === "owner" ? "ink" : "neutral"}>{tr(MEMBER_ROLES[m.role])}</StateBadge>
            {m.role !== "owner" && (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-10 rounded-full" aria-label={tr({ ar: "إجراءات", en: "Actions" })} />}><MoreHorizontal className="size-5" /></DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{tr({ ar: "الصلاحية", en: "Role" })}</DropdownMenuLabel>
                    {(["admin", "recruiter"] as MemberRole[]).map((r) => (
                      <DropdownMenuItem key={r} onClick={() => { setList((l) => l.map((x) => (x.id === m.id ? { ...x, role: r } : x))); toast(tr({ ar: "تغيّرت الصلاحية", en: "Role changed" })) }}>{tr(MEMBER_ROLES[r])}</DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                  {m.pending && <DropdownMenuItem onClick={() => toast(tr({ ar: "أُعيد إرسال الدعوة", en: "Invitation sent again" }))}>{tr({ ar: "إعادة إرسال الدعوة", en: "Resend invitation" })}</DropdownMenuItem>}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => setRemoving(m.id)}>{tr({ ar: "إزالة من الفريق", en: "Remove from team" })}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </li>
        ))}
      </ul>
      <Panel
        open={inviting}
        onOpenChange={setInviting}
        title={tr({ ar: "دعوة زميل", en: "Invite a colleague" })}
        description={tr({ ar: "يصله بريد بدعوة للانضمام إلى مساحة المنشأة.", en: "They get an email inviting them to the company workspace." })}
        footer={
          <Button className="h-12 rounded-full" disabled={!valid} onClick={() => {
            setList((l) => [...l, { id: `mb${Date.now()}`, name: { ar: email.split("@")[0], en: email.split("@")[0] }, email, role, pending: true, last: { ar: "دعوة لم تُقبل بعد", en: "Invitation not accepted yet" } }])
            toast(tr({ ar: "أُرسلت الدعوة", en: "Invitation sent" }))
            setEmail("")
            setInviting(false)
          }}>{tr({ ar: "أرسل الدعوة", en: "Send invitation" })}</Button>
        }
      >
        <Field>
          <FieldLabel htmlFor="m-email">{tr({ ar: "البريد الإلكتروني للعمل", en: "Work email" })}</FieldLabel>
          <Input id="m-email" type="email" dir="ltr" inputMode="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
        </Field>
        <Field>
          <FieldLabel htmlFor="m-role">{tr({ ar: "الصلاحية", en: "Role" })}</FieldLabel>
          <SelectField id="m-role" value={role} onValueChange={(v) => setRole(v as MemberRole)} options={[{ value: "recruiter", label: tr(MEMBER_ROLES.recruiter) }, { value: "admin", label: tr(MEMBER_ROLES.admin) }]} />
          <FieldDescription>{tr({ ar: "المدير يدير الفريق والاشتراك؛ مسؤول التوظيف يدير الوظائف والمتقدمين.", en: "Admins manage the team and plan; recruiters manage jobs and applicants." })}</FieldDescription>
        </Field>
      </Panel>
      <Confirm
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={tr({ ar: "إزالة من الفريق؟", en: "Remove from the team?" })}
        description={tr({ ar: "يفقد الوصول إلى مساحة المنشأة فوراً. تبقى ملاحظاته على المتقدمين.", en: "They lose access to the workspace at once. Their notes on applicants stay." })}
        action={tr({ ar: "إزالة", en: "Remove" })}
        onConfirm={() => { setList((l) => l.filter((x) => x.id !== removing)); setRemoving(null); toast(tr({ ar: "أُزيل من الفريق", en: "Removed from the team" })) }}
      />
    </div>
  )
}
