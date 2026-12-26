"use client"

import { useSignInGate } from "@/components/auth/sign-in-gate"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "@/lib/toast"
import { ArrowLeft, ArrowRight, Handshake, LogOut, MapPin, MessagesSquare, Pencil, RotateCcw, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { SelectField } from "@/components/ui/select-field"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Section } from "@/components/page-header"
import { StateBadge } from "@/components/portal/state-badge"
import { UserAvatar } from "@/components/shell/user-avatar"
import { SetCrumb } from "@/components/shell/crumbs"
import { Confirm, Panel } from "@/components/me/panel"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount, type Account } from "@/lib/account"
import { CITIES, personById, TEAMS, type CityId, type Team } from "@/lib/data"
import { type Txt } from "@/lib/i18n"
import { countOf } from "@/lib/count"
import { cn } from "@/lib/utils"

export const TEAM_STATES: Record<Team["state"], Txt> = {
  forming: { ar: "قيد التكوين", en: "Forming" },
  active: { ar: "نشط", en: "Active" },
  disbanded: { ar: "منحل", en: "Disbanded" },
}

/** What this person changed about their teams, kept with their account. */
export type TeamEdit = { name: string; field: string; about: string; skills: string[]; city: CityId }
export type TeamState = { left?: string[]; disbanded?: string[]; edits?: Record<string, TeamEdit> }

export function teamStateOf(account: Account | null | undefined): TeamState {
  return (account?.answers?.teamState as TeamState | undefined) ?? {}
}

export function saveTeamState(fn: (s: TeamState) => TeamState) {
  updateAccount((a) => ({ answers: { ...a.answers, teamState: fn((a.answers.teamState as TeamState | undefined) ?? {}) } }))
}

/** The team as this person sees it: their edits applied, disbanded if they disbanded it. */
export function withEdits(team: Team, state: TeamState): Team {
  const e = state.edits?.[team.id]
  const t: Team = e ? { ...team, name: { ar: e.name, en: e.name }, field: { ar: e.field, en: e.field }, about: { ar: e.about, en: e.about }, skills: e.skills, city: e.city } : team
  return state.disbanded?.includes(team.id) ? { ...t, state: "disbanded" } : t
}

const CITY_IDS: CityId[] = ["riyadh", "jeddah", "dammam", "khobar", "ahsa", "dhahran", "makkah", "madinah"]

/** Overlapping member initials. */
export function AvatarStack({ names, max = 4, className }: { names: string[]; max?: number; className?: string }) {
  return (
    <span className={cn("flex items-center", className)}>
      {names.slice(0, max).map((n, i) => (
        <UserAvatar key={i} name={n} className="-ms-2 size-9 ring-2 ring-card first:ms-0" />
      ))}
      {names.length > max && <span className="-ms-2 flex size-9 items-center justify-center rounded-full bg-muted text-xs ring-2 ring-card">+{names.length - max}</span>}
    </span>
  )
}

/**
 * One team page for everyone. `member` sees invite / leave, `lead` also
 * disbands, `visitor` and `company` see contact / hire as a team.
 */
export function TeamPage({ id, mode = "visitor", backHref = "/teams" }: { id: string; mode?: "member" | "lead" | "visitor" | "company"; backHref?: string }) {
  const tr = useT()
  const lang = useLang()
  const router = useRouter()
  const account = useAccount()
  const gate = useSignInGate("jobs")
  const state = teamStateOf(account)
  const seed = TEAMS.find((t) => t.id === id)
  const [invite, setInvite] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [confirm, setConfirm] = React.useState<"leave" | "disband" | null>(null)
  const [editing, setEditing] = React.useState(false)
  const [form, setForm] = React.useState({ name: "", field: "", about: "", skills: "", city: "khobar" as CityId })
  if (!seed) return <p className="text-muted-foreground">{tr({ ar: "لم نجد هذا الفريق.", en: "We couldn't find this team." })}</p>
  const team = withEdits(seed, state)
  const left = mode === "member" && !!state.left?.includes(team.id)
  const disbanded = team.state === "disbanded"
  const members = team.members.map(personById)
  const inPortal = mode === "member" || mode === "lead"

  const openEdit = () => {
    setForm({ name: tr(team.name), field: tr(team.field), about: tr(team.about), skills: team.skills.join(", "), city: team.city as CityId })
    setEditing(true)
  }
  const saveEdit = () => {
    const edit: TeamEdit = { name: form.name.trim(), field: form.field.trim(), about: form.about.trim(), skills: form.skills.split(/[,،]/).map((s) => s.trim()).filter(Boolean), city: form.city }
    saveTeamState((s) => ({ ...s, edits: { ...s.edits, [team.id]: edit } }))
    setEditing(false)
    toast(tr({ ar: "حُفظت بيانات الفريق وأُبلغ الأعضاء", en: "Team details saved; members were told" }))
  }
  const rejoin = () => {
    saveTeamState((s) => ({ ...s, left: (s.left ?? []).filter((x) => x !== team.id) }))
    toast(tr({ ar: `عدت إلى ${team.name.ar}. أُبلغ قائد الفريق.`, en: `You're back in ${team.name.en}. The team lead was told.` }))
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      {inPortal && <SetCrumb title={team.name} />}
      <div className="flex min-w-0 flex-col gap-8">
        {!inPortal && (
          <Link href={backHref} className="-mb-4 flex min-h-11 w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            {lang === "ar" ? <ArrowRight className="size-4" aria-hidden /> : <ArrowLeft className="size-4" aria-hidden />}{tr({ ar: "كل الفرق", en: "All teams" })}
          </Link>
        )}
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <StateBadge tone={team.state === "active" ? "sand" : "outline"}>{tr(TEAM_STATES[team.state])}</StateBadge>
            <span className="text-sm text-muted-foreground">{tr(team.field)}</span>
          </div>
          <h1 className="text-3xl font-semibold md:text-4xl">{tr(team.name)}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{tr(team.about)}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted-foreground">
            <span className="flex items-center gap-1.5"><MapPin className="size-4" />{tr(CITIES[team.city as CityId])}</span>
            <span className="tabular">{countOf(lang, members.length, ["عضو", "عضوان", "أعضاء", "عضواً"], ["member", "members"])}</span>
            <span className="tabular">{countOf(lang, team.projects, ["مشروع منجز", "مشروعان منجزان", "مشاريع منجزة", "مشروعاً منجزاً"], ["project delivered", "projects delivered"])}</span>
          </div>
        </header>

        <Section title={tr({ ar: "الأعضاء", en: "Members" })}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {members.map((p, i) => (
              <li key={p.id}>
                <Link href={`/portfolio/${p.username}`} className="flex items-center gap-3 rounded-3xl border bg-card p-4 transition-colors hover:border-stone">
                  <UserAvatar name={tr(p.name)} className="size-11" />
                  <span className="flex min-w-0 flex-col">
                    <span className="flex min-w-0 flex-wrap items-baseline gap-x-2"><span className="max-w-full truncate font-medium">{tr(p.name)}</span>{i === 0 && <span className="shrink-0 text-xs text-muted-foreground">{tr({ ar: "قائد الفريق", en: "Team lead" })}</span>}</span>
                    <span className="truncate text-sm text-muted-foreground">{tr(p.headline)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={tr({ ar: "المهارات", en: "Skills" })}>
          <ul className="flex flex-wrap gap-2">{team.skills.map((s) => <li key={s} className="rounded-full border px-3 py-1.5 text-sm" dir="ltr">{s}</li>)}</ul>
        </Section>
      </div>

      <aside className="flex flex-col gap-3 rounded-3xl border bg-card p-5 lg:sticky lg:top-24 lg:self-start">
        <AvatarStack names={members.map((p) => tr(p.name))} />
        {inPortal && left ? (
          <>
            <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "غادرت هذا الفريق. يمكنك العودة متى شئت ما دام الفريق قائماً.", en: "You left this team. You can come back any time while the team is running." })}</p>
            <Button className="h-11 rounded-full" disabled={disbanded} onClick={rejoin}><RotateCcw className="size-4" /> {tr({ ar: "العودة إلى الفريق", en: "Rejoin the team" })}</Button>
          </>
        ) : inPortal && disbanded ? (
          <p className="text-sm leading-relaxed text-muted-foreground">{tr({ ar: "حُل هذا الفريق. يبقى سجل مشاريعه ظاهراً في ملفات أعضائه.", en: "This team was disbanded. Its project history stays on its members' profiles." })}</p>
        ) : inPortal ? (
          <>
            <Button render={<Link href="/me/messages?c=m2" />} className="h-11 rounded-full"><MessagesSquare className="size-4" /> {tr({ ar: "محادثة الفريق", en: "Team chat" })}</Button>
            <Button variant="outline" className="h-11 rounded-full" onClick={() => setInvite(true)}><UserPlus className="size-4" /> {tr({ ar: "دعوة عضو", en: "Invite a member" })}</Button>
            {mode === "lead" && <Button variant="outline" className="h-11 rounded-full" onClick={openEdit}><Pencil className="size-4" /> {tr({ ar: "تعديل الفريق", en: "Edit the team" })}</Button>}
            <Button variant="ghost" className="h-11 rounded-full text-destructive hover:text-destructive" onClick={() => setConfirm(mode === "lead" ? "disband" : "leave")}>
              <LogOut className="size-4" /> {mode === "lead" ? tr({ ar: "حل الفريق", en: "Disband the team" }) : tr({ ar: "مغادرة الفريق", en: "Leave the team" })}
            </Button>
          </>
        ) : (
          <>
            <Button className="h-11 rounded-full" onClick={() => gate.require(() => toast(tr({ ar: "أُرسل طلبك إلى قائد الفريق", en: "Your request was sent to the team lead" })), { title: { ar: "سجّل الدخول للتواصل مع الفريق", en: "Sign in to contact the team" } })}><Handshake className="size-4" /> {mode === "company" ? tr({ ar: "وظّف الفريق لمشروع", en: "Hire the team for a project" }) : tr({ ar: "تواصل مع الفريق", en: "Contact the team" })}</Button>
            <p className="text-xs leading-relaxed text-muted-foreground">{tr({ ar: "يصل طلبك إلى محادثة الفريق داخل موك هب، ويرد عادةً خلال يومين.", en: "Your request reaches the team's chat on MockHub; they usually reply within two days." })}</p>
          </>
        )}
      </aside>

      <Panel
        open={invite}
        onOpenChange={setInvite}
        title={tr({ ar: "دعوة عضو", en: "Invite a member" })}
        description={tr({ ar: "نرسل دعوة إلى بريده، ويظهر في الفريق عند قبولها.", en: "We email an invitation; they join the team when they accept." })}
        footer={<Button className="h-12 rounded-full" disabled={!/\S+@\S+\.\S+/.test(email)} onClick={() => { setInvite(false); setEmail(""); toast(tr({ ar: "أُرسلت الدعوة", en: "Invitation sent" })) }}>{tr({ ar: "إرسال الدعوة", en: "Send invitation" })}</Button>}
      >
        <Field><FieldLabel htmlFor="inv-email">{tr({ ar: "البريد الإلكتروني", en: "Email" })}</FieldLabel><Input id="inv-email" type="email" dir="ltr" inputMode="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" /></Field>
      </Panel>

      <Panel
        open={editing}
        onOpenChange={setEditing}
        title={tr({ ar: "تعديل الفريق", en: "Edit the team" })}
        description={tr({ ar: "هذا ما تراه الشركات في صفحة الفريق.", en: "This is what companies see on the team page." })}
        footer={<Button className="h-12 rounded-full" disabled={form.name.trim().length < 2} onClick={saveEdit}>{tr({ ar: "حفظ", en: "Save" })}</Button>}
      >
        <Field><FieldLabel htmlFor="te-name">{tr({ ar: "اسم الفريق", en: "Team name" })}</FieldLabel><Input id="te-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11" /></Field>
        <Field><FieldLabel htmlFor="te-field">{tr({ ar: "المجال", en: "Field" })}</FieldLabel><Input id="te-field" value={form.field} onChange={(e) => setForm({ ...form, field: e.target.value })} className="h-11" /></Field>
        <Field><FieldLabel htmlFor="te-about">{tr({ ar: "نبذة", en: "About" })}</FieldLabel><Textarea id="te-about" rows={4} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} /></Field>
        <Field>
          <FieldLabel htmlFor="te-skills">{tr({ ar: "المهارات", en: "Skills" })}</FieldLabel>
          <Input id="te-skills" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} className="h-11" dir="ltr" />
          <FieldDescription>{tr({ ar: "افصل بينها بفواصل.", en: "Separate with commas." })}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="te-city">{tr({ ar: "المدينة", en: "City" })}</FieldLabel>
          <SelectField id="te-city" value={form.city} onValueChange={(v) => setForm({ ...form, city: v as CityId })} options={CITY_IDS.map((c) => ({ value: c, label: tr(CITIES[c]) }))} />
        </Field>
      </Panel>

      <Confirm
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm === "disband" ? tr({ ar: "حل الفريق؟", en: "Disband the team?" }) : tr({ ar: "مغادرة الفريق؟", en: "Leave the team?" })}
        description={confirm === "disband" ? tr({ ar: "يُغلق الفريق لكل الأعضاء ويبقى سجل مشاريعه. يمكنك تأسيس فريق جديد لاحقاً.", en: "The team closes for every member; its project history stays. You can start a new team later." }) : tr({ ar: "لن تصلك رسائل الفريق بعد الآن. يمكنك الانضمام مجدداً بدعوة.", en: "You'll stop getting the team's messages. You can rejoin with an invitation." })}
        confirm={confirm === "disband" ? tr({ ar: "حل الفريق", en: "Disband" }) : tr({ ar: "مغادرة", en: "Leave" })}
        cancel={tr({ ar: "إلغاء", en: "Cancel" })}
        onConfirm={() => {
          const which = confirm
          saveTeamState((s) => (which === "disband" ? { ...s, disbanded: [...new Set([...(s.disbanded ?? []), team.id])] } : { ...s, left: [...new Set([...(s.left ?? []), team.id])] }))
          toast(which === "disband" ? tr({ ar: "حُل الفريق", en: "Team disbanded" }) : tr({ ar: "غادرت الفريق. يمكنك العودة من «فرقي».", en: "You left the team. You can rejoin from My teams." }))
          router.push(backHref)
        }}
      />
    </div>
  )
}
