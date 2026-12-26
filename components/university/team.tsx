"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SelectField } from "@/components/ui/select-field"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { StateBadge } from "@/components/portal/state-badge"
import { Confirm } from "@/components/portal/panel"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useT } from "@/components/providers/lang"
import type { Txt } from "@/lib/i18n"

export type UniRole = "owner" | "admin" | "editor" | "coop" | "viewer"

export const UNI_ROLES: Record<UniRole, { label: Txt; can: Txt }> = {
  owner: { label: { ar: "المالك", en: "Owner" }, can: { ar: "كل شيء، ومنه نقل الملكية والفوترة", en: "Everything, including ownership and billing" } },
  admin: { label: { ar: "مسؤول", en: "Admin" }, can: { ar: "الفريق والتوثيق والملف المؤسسي", en: "Team, verification and the institution profile" } },
  editor: { label: { ar: "محرر", en: "Editor" }, can: { ar: "الفرص والحملات والتحديثات", en: "Opportunities, campaigns and updates" } },
  coop: { label: { ar: "منسق التدريب التعاوني", en: "Co-op officer" }, can: { ar: "التدريب التعاوني والإشراف والسجلات", en: "Co-op placements, supervision and logs" } },
  viewer: { label: { ar: "مطّلع", en: "Viewer" }, can: { ar: "قراءة المؤشرات والتقارير فقط", en: "Reads KPIs and reports only" } },
}

type Member = { id: string; name: Txt; email: string; role: UniRole; pending?: boolean }
type JoinRequest = { id: string; name: Txt; email: string; dept: Txt }

const SEED: Member[] = [
  { id: "m1", name: { ar: "د. هند العمري", en: "Dr. Hind Al-Omari" }, email: "h.alomari@iau.example.com", role: "owner" },
  { id: "m2", name: { ar: "عبدالله الدوسري", en: "Abdullah Al-Dosari" }, email: "career@iau.example.com", role: "admin" },
  { id: "m3", name: { ar: "نورة القحطاني", en: "Noura Al-Qahtani" }, email: "coop@iau.example.com", role: "coop" },
  { id: "m4", name: { ar: "فيصل الشمري", en: "Faisal Al-Shammari" }, email: "f.alshammari@iau.example.com", role: "editor" },
  { id: "m5", name: { ar: "ريم الزهراني", en: "Reem Al-Zahrani" }, email: "r.alzahrani@iau.example.com", role: "viewer", pending: true },
]

const REQUESTS: JoinRequest[] = [
  { id: "j1", name: { ar: "د. سامي الحربي", en: "Dr. Sami Al-Harbi" }, email: "s.alharbi@iau.example.com", dept: { ar: "هندسة الحاسب", en: "Computer Engineering" } },
  { id: "j2", name: { ar: "د. منى السبيعي", en: "Dr. Mona Al-Subaie" }, email: "m.alsubaie@iau.example.com", dept: { ar: "إدارة الأعمال", en: "Business Administration" } },
]

const DOMAIN = "iau.example.com"
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The university workspace team: invite by email with a role, change roles, remove, and approve faculty who ask to join. */
export function UniversityTeam() {
  const tr = useT()
  const [members, setMembers] = React.useState<Member[]>(SEED)
  const [requests, setRequests] = React.useState<JoinRequest[]>(REQUESTS)
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState<UniRole>("editor")
  const [removing, setRemoving] = React.useState<Member | null>(null)
  const owners = members.filter((m) => m.role === "owner").length

  function invite(e: React.FormEvent) {
    e.preventDefault()
    const value = email.trim().toLowerCase()
    if (!EMAIL.test(value)) return toast.error(tr({ ar: "اكتب بريدًا صحيحًا", en: "Enter a valid email" }))
    if (!value.endsWith(`@${DOMAIN}`)) return toast.error(tr({ ar: `الدعوة لبريد الجامعة فقط (@${DOMAIN})`, en: `Invitations go to university emails only (@${DOMAIN})` }))
    if (members.some((m) => m.email === value)) return toast.error(tr({ ar: "هذا البريد في الفريق", en: "This email is already on the team" }))
    const name = value.split("@")[0]
    setMembers((l) => [...l, { id: `m${Date.now()}`, name: { ar: name, en: name }, email: value, role, pending: true }])
    setEmail("")
    toast.success(tr({ ar: "أُرسلت الدعوة", en: "Invitation sent" }))
  }

  function changeRole(m: Member, to: UniRole) {
    if (m.role === "owner" && to !== "owner" && owners === 1) return toast.error(tr({ ar: "يبقى للمساحة مالك واحد على الأقل", en: "The workspace keeps at least one owner" }))
    setMembers((l) => l.map((x) => (x.id === m.id ? { ...x, role: to } : x)))
    toast.success(tr({ ar: "تغيّر الدور", en: "Role changed" }))
  }

  function decide(r: JoinRequest, approve: boolean) {
    setRequests((l) => l.filter((x) => x.id !== r.id))
    if (approve) setMembers((l) => [...l, { id: `m${Date.now()}`, name: r.name, email: r.email, role: "viewer" }])
    toast.success(approve ? tr({ ar: "انضم إلى الفريق مطّلعًا", en: "Joined the team as a viewer" }) : tr({ ar: "رُفض الطلب", en: "Request declined" }))
  }

  return (
    <div className="flex flex-col gap-8">
      <form onSubmit={invite} className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
        <h2 className="text-lg font-semibold">{tr({ ar: "دعوة عضو", en: "Invite a member" })}</h2>
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex flex-1 flex-col gap-2">
            <Label htmlFor="team-email">{tr({ ar: "البريد الجامعي", en: "University email" })}</Label>
            <Input id="team-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={`name@${DOMAIN}`} className="h-11" />
          </div>
          <div className="flex flex-col gap-2 md:w-60">
            <Label htmlFor="team-role">{tr({ ar: "الدور", en: "Role" })}</Label>
            <SelectField id="team-role" value={role} onValueChange={(v) => setRole(v as UniRole)} options={(Object.keys(UNI_ROLES) as UniRole[]).filter((r) => r !== "owner").map((r) => ({ value: r, label: tr(UNI_ROLES[r].label) }))} />
          </div>
          <Button type="submit" className="h-11 rounded-full px-6">{tr({ ar: "إرسال الدعوة", en: "Send invitation" })}</Button>
        </div>
        <p className="text-sm text-muted-foreground">{tr(UNI_ROLES[role].can)}</p>
      </form>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{tr({ ar: "طلبات انضمام أعضاء هيئة التدريس", en: "Faculty join requests" })}</h2>
        {requests.length === 0 ? (
          <Empty className="rounded-3xl border border-dashed py-10">
            <EmptyHeader>
              <EmptyTitle>{tr({ ar: "لا طلبات بانتظاركم", en: "Nothing waiting for you" })}</EmptyTitle>
              <EmptyDescription>{tr({ ar: "يوافق عليها المالك أو المسؤول.", en: "The owner or an admin approves them." })}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center">
                <UserAvatar name={tr(r.name)} className="size-11" />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="font-semibold">{tr(r.name)}</span>
                  <span className="text-sm text-muted-foreground"><span dir="ltr">{r.email}</span> · {tr(r.dept)}</span>
                </div>
                <div className="flex gap-2">
                  <Button className="h-11 rounded-full px-5" onClick={() => decide(r, true)}>{tr({ ar: "قبول", en: "Approve" })}</Button>
                  <Button variant="outline" className="h-11 rounded-full px-4" onClick={() => decide(r, false)}>{tr({ ar: "رفض", en: "Decline" })}</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{tr({ ar: "أعضاء الفريق", en: "Team members" })} <span className="tabular text-muted-foreground">({members.length})</span></h2>
        <ul className="flex flex-col gap-3">
          {members.map((m) => (
            <li key={m.id} className="flex flex-col gap-3 rounded-3xl border bg-card p-4 md:flex-row md:items-center">
              <UserAvatar name={tr(m.name)} className="size-11" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2 font-semibold">{tr(m.name)} {m.pending && <StateBadge tone="sand">{tr({ ar: "دعوة مرسلة", en: "Invited" })}</StateBadge>}</span>
                <span className="text-sm text-muted-foreground" dir="ltr">{m.email}</span>
              </div>
              <SelectField aria-label={tr({ ar: "الدور", en: "Role" })} value={m.role} onValueChange={(v) => changeRole(m, v as UniRole)} options={(Object.keys(UNI_ROLES) as UniRole[]).map((r) => ({ value: r, label: tr(UNI_ROLES[r].label) }))} className="w-auto md:w-56" />
              <Button variant="ghost" className="h-11 rounded-full px-4 text-destructive" disabled={m.role === "owner" && owners === 1} onClick={() => setRemoving(m)}>
                {tr({ ar: "إزالة", en: "Remove" })}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <Confirm
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={tr({ ar: "إزالة العضو من الفريق؟", en: "Remove this member?" })}
        description={removing ? tr({ ar: `يفقد ${removing.name.ar} الوصول إلى مساحة الجامعة فورًا.`, en: `${removing.name.en} loses access to the university workspace right away.` }) : ""}
        action={tr({ ar: "إزالة", en: "Remove" })}
        onConfirm={() => {
          if (removing) setMembers((l) => l.filter((x) => x.id !== removing.id))
          setRemoving(null)
          toast.success(tr({ ar: "أُزيل العضو", en: "Member removed" }))
        }}
      />
    </div>
  )
}
