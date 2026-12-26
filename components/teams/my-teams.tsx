"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { Plus, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { AvatarStack, saveTeamState, TEAM_STATES, teamStateOf, withEdits } from "@/components/teams/team-page"
import { Panel } from "@/components/me/panel"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { personById, TEAMS, type Team } from "@/lib/data"
import type { Txt } from "@/lib/i18n"

type NewTeam = { id: string; name: string; field: string; skills: string[]; invites: string[] }

/** Teams the person leads first, then teams they joined. */
import { LED } from "@/components/teams/led"
export { LED }
export const JOINED = ["t2"]

function TeamCard({ team, role, href }: { team: Team; role: Txt; href: string }) {
  const tr = useT()
  return (
    <Link href={href} className="flex flex-col gap-3 rounded-3xl border bg-card p-5 transition-colors hover:border-stone">
      <div className="flex items-start justify-between gap-2">
        <span className="flex flex-col">
          <span className="font-semibold">{tr(team.name)}</span>
          <span className="text-sm text-muted-foreground">{tr(team.field)} · {tr(role)}</span>
        </span>
        <StateBadge tone={team.state === "active" ? "sand" : team.state === "disbanded" ? "neutral" : "outline"}>{tr(TEAM_STATES[team.state])}</StateBadge>
      </div>
      <AvatarStack names={team.members.map((m) => tr(personById(m).name))} />
    </Link>
  )
}

export function MyTeams() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const created = (account?.answers?.teams as NewTeam[] | undefined) ?? []
  const state = teamStateOf(account)
  const teams = TEAMS.map((t) => withEdits(t, state))
  const left = teams.filter((t) => JOINED.includes(t.id) && state.left?.includes(t.id))
  const [open, setOpen] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const [form, setForm] = React.useState({ name: "", field: "", skills: "", invites: "" })

  const finish = () => {
    const team: NewTeam = {
      id: `new${created.length + 1}`,
      name: form.name.trim(),
      field: form.field.trim(),
      skills: form.skills.split(/[,،]/).map((s) => s.trim()).filter(Boolean),
      invites: form.invites.split(/[\s,،]+/).filter((e) => /\S+@\S+\.\S+/.test(e)),
    }
    updateAccount((a) => ({ answers: { ...a.answers, teams: [team, ...created] } }))
    toast(tr({ ar: `أُسس فريق ${team.name}${team.invites.length ? " وأُرسلت الدعوات" : ""}`, en: `${team.name} was created${team.invites.length ? " and invitations sent" : ""}` }))
    setOpen(false)
    setStep(0)
    setForm({ name: "", field: "", skills: "", invites: "" })
  }

  return (
    <div className="flex flex-col gap-8">
      <Button className="h-11 w-fit rounded-full px-5" onClick={() => setOpen(true)}><Plus className="size-4" /> {tr({ ar: "تأسيس فريق", en: "Start a team" })}</Button>

      <Section title={tr({ ar: "فرق أقودها", en: "Teams I lead" })}>
        <div className="grid gap-3 md:grid-cols-2">
          {created.map((c) => (
            <div key={c.id} className="flex flex-col gap-2 rounded-3xl border border-dashed bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <span className="flex flex-col"><span className="font-semibold">{c.name}</span><span className="text-sm text-muted-foreground">{c.field}</span></span>
                <StateBadge tone="outline">{tr(TEAM_STATES.forming)}</StateBadge>
              </div>
              <span className="text-sm text-muted-foreground">{lang === "ar" ? `${c.invites.length} دعوات بانتظار القبول` : `${c.invites.length} invitations waiting`}</span>
            </div>
          ))}
          {teams.filter((t) => LED.includes(t.id)).map((t) => <TeamCard key={t.id} team={t} role={{ ar: "قائد الفريق", en: "Team lead" }} href={`/me/teams/${t.id}`} />)}
        </div>
      </Section>

      <Section title={tr({ ar: "فرق انضممت إليها", en: "Teams I joined" })}>
        {teams.some((t) => JOINED.includes(t.id) && !state.left?.includes(t.id)) ? (
          <div className="grid gap-3 md:grid-cols-2">
            {teams.filter((t) => JOINED.includes(t.id) && !state.left?.includes(t.id)).map((t) => <TeamCard key={t.id} team={t} role={{ ar: "عضو", en: "Member" }} href={`/me/teams/${t.id}`} />)}
          </div>
        ) : (
          <p className="rounded-3xl border border-dashed p-6 text-center text-sm text-muted-foreground">{tr({ ar: "لست عضواً في فريق آخر الآن. تصلك دعوات الفرق في التنبيهات.", en: "You're not in another team right now. Team invitations arrive in your notifications." })}</p>
        )}
      </Section>

      {left.length > 0 && (
        <Section title={tr({ ar: "فرق غادرتها", en: "Teams you left" })}>
          <ul className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
            {left.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <span className="flex min-w-0 flex-col">
                  <span className="font-medium">{tr(t.name)}</span>
                  <span className="text-sm text-muted-foreground">{tr(t.field)}</span>
                </span>
                <Button
                  variant="outline"
                  className="h-10 rounded-full px-4"
                  disabled={t.state === "disbanded"}
                  onClick={() => {
                    saveTeamState((s) => ({ ...s, left: (s.left ?? []).filter((x) => x !== t.id) }))
                    toast(tr({ ar: `عدت إلى ${t.name.ar}. أُبلغ قائد الفريق.`, en: `You're back in ${t.name.en}. The team lead was told.` }))
                  }}
                >
                  <RotateCcw className="size-4" /> {tr({ ar: "العودة إلى الفريق", en: "Rejoin" })}
                </Button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Panel
        open={open}
        onOpenChange={(o) => { setOpen(o); if (!o) setStep(0) }}
        title={tr({ ar: "تأسيس فريق", en: "Start a team" })}
        description={<span className="flex items-center gap-3"><Progress value={((step + 1) / 3) * 100} className="h-1.5 flex-1" />{lang === "ar" ? `${step + 1} من 3` : `${step + 1} of 3`}</span>}
        footer={
          <div className="flex w-full gap-2">
            {step > 0 && <Button variant="outline" className="h-12 flex-1 rounded-full" onClick={() => setStep(step - 1)}>{tr({ ar: "السابق", en: "Back" })}</Button>}
            {step < 2 ? (
              <Button className="h-12 flex-1 rounded-full" disabled={step === 0 && form.name.trim().length < 2} onClick={() => setStep(step + 1)}>{tr({ ar: "التالي", en: "Next" })}</Button>
            ) : (
              <Button className="h-12 flex-1 rounded-full" onClick={finish}>{tr({ ar: "تأسيس الفريق", en: "Create the team" })}</Button>
            )}
          </div>
        }
      >
        {step === 0 && (
          <>
            <Field><FieldLabel htmlFor="tm-name">{tr({ ar: "اسم الفريق", en: "Team name" })}</FieldLabel><Input id="tm-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11" /></Field>
            <Field><FieldLabel htmlFor="tm-field">{tr({ ar: "المجال", en: "Field" })}</FieldLabel><Input id="tm-field" value={form.field} onChange={(e) => setForm({ ...form, field: e.target.value })} placeholder={tr({ ar: "مثال: تطبيقات الجوال", en: "For example: mobile apps" })} className="h-11" /></Field>
          </>
        )}
        {step === 1 && (
          <Field>
            <FieldLabel htmlFor="tm-skills">{tr({ ar: "مهارات الفريق", en: "Team skills" })}</FieldLabel>
            <Textarea id="tm-skills" rows={3} value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Flutter, Figma" dir="ltr" />
            <FieldDescription>{tr({ ar: "افصل بينها بفواصل. تظهر للشركات التي تبحث عن فرق.", en: "Separate with commas. Companies looking for teams see them." })}</FieldDescription>
          </Field>
        )}
        {step === 2 && (
          <Field>
            <FieldLabel htmlFor="tm-inv">{tr({ ar: "ادعُ الأعضاء", en: "Invite members" })}</FieldLabel>
            <Textarea id="tm-inv" rows={3} value={form.invites} onChange={(e) => setForm({ ...form, invites: e.target.value })} placeholder="name@example.com" dir="ltr" inputMode="email" />
            <FieldDescription>{tr({ ar: "بريد في كل سطر. يمكنك الدعوة لاحقاً أيضاً.", en: "One email per line. You can also invite later." })}</FieldDescription>
          </Field>
        )}
      </Panel>
    </div>
  )
}
