"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { Handshake, MapPin, MessagesSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Field, FieldLabel } from "@/components/ui/field"
import { SelectField } from "@/components/ui/select-field"
import { StateBadge } from "@/components/portal/state-badge"
import { Panel } from "@/components/portal/panel"
import { UserAvatar } from "@/components/shell/user-avatar"
import { useLang, useT } from "@/components/providers/lang"
import { CITIES, personById, TEAMS, type CityId, type Team } from "@/lib/data"
import { num } from "@/lib/i18n"

/** Ready-made teams a company can hire for a project. */
export function TeamsBrowser() {
  const tr = useT()
  const lang = useLang()
  const [hire, setHire] = React.useState<Team | null>(null)
  const [length, setLength] = React.useState("3")
  const [brief, setBrief] = React.useState("")

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid gap-3 lg:grid-cols-2">
        {TEAMS.filter((t) => t.state !== "disbanded").map((team) => (
          <li key={team.id} className="flex flex-col gap-4 rounded-3xl border bg-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <Link href={`/teams/${team.id}`} className="text-lg font-semibold hover:underline hover:underline-offset-4">{tr(team.name)}</Link>
                <span className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                  <span>{tr(team.field)}</span>
                  <span className="flex items-center gap-1"><MapPin className="size-3.5" />{tr(CITIES[team.city as CityId])}</span>
                  <span>{lang === "ar" ? (team.projects === 1 ? "مشروع واحد منجز" : team.projects === 2 ? "مشروعان منجزان" : `${num(lang, team.projects)} ${team.projects <= 10 ? "مشاريع منجزة" : "مشروعاً منجزاً"}`) : `${team.projects} ${team.projects === 1 ? "project" : "projects"} done`}</span>
                </span>
              </div>
              <StateBadge tone={team.state === "active" ? "sand" : "outline"}>{team.state === "active" ? tr({ ar: "متاح", en: "Available" }) : tr({ ar: "قيد التكوين", en: "Forming" })}</StateBadge>
            </div>
            <p className="text-sm leading-relaxed text-ink-soft">{tr(team.about)}</p>
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2 rtl:space-x-reverse">
                {team.members.map((m) => <UserAvatar key={m} name={tr(personById(m).name)} className="size-9 ring-2 ring-card" />)}
              </div>
              <span className="text-sm text-muted-foreground">{lang === "ar" ? (team.members.length === 2 ? "عضوان" : `${num(lang, team.members.length)} أعضاء`) : `${team.members.length} members`}</span>
            </div>
            <ul className="flex flex-wrap gap-1.5" dir="ltr">{team.skills.map((s) => <li key={s} className="rounded-full border px-2.5 py-0.5 text-xs">{s}</li>)}</ul>
            <div className="flex flex-wrap gap-2">
              <Button className="h-10 rounded-full px-4" onClick={() => setHire(team)}><Handshake className="size-4" /> {tr({ ar: "توظيف كفريق", en: "Hire as a team" })}</Button>
              <Button render={<Link href="/company/messages?c=k2" />} variant="outline" className="h-10 rounded-full px-4"><MessagesSquare className="size-4" /> {tr({ ar: "تواصل", en: "Contact" })}</Button>
            </div>
          </li>
        ))}
      </ul>
      <Panel
        open={!!hire}
        onOpenChange={(o) => !o && setHire(null)}
        title={tr({ ar: "طلب توظيف فريق", en: "Hire a team" })}
        description={hire ? tr(hire.name) : undefined}
        footer={<Button className="h-12 rounded-full" onClick={() => { toast(tr({ ar: "أُرسل طلبك للفريق. يردّ عادةً خلال يومين.", en: "Request sent to the team. They usually reply within two days." })); setHire(null); setBrief("") }}>{tr({ ar: "أرسل الطلب", en: "Send request" })}</Button>}
      >
        <Field>
          <FieldLabel htmlFor="len">{tr({ ar: "مدة المشروع", en: "Project length" })}</FieldLabel>
          <SelectField
            id="len"
            value={length}
            onValueChange={setLength}
            options={[
              { value: "1", label: tr({ ar: "شهر", en: "One month" }) },
              { value: "3", label: tr({ ar: "3 أشهر", en: "3 months" }) },
              { value: "6", label: tr({ ar: "6 أشهر", en: "6 months" }) },
            ]}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="brief">{tr({ ar: "وصف المشروع", en: "Project brief" })}</FieldLabel>
          <Textarea id="brief" rows={5} value={brief} onChange={(e) => setBrief(e.target.value)} placeholder={tr({ ar: "ما الذي تريد بناءه، ومتى؟", en: "What do you want built, and by when?" })} />
        </Field>
      </Panel>
    </div>
  )
}
