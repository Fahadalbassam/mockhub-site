"use client"

import * as React from "react"
import Link from "next/link"
import { Briefcase, CalendarDays, ChevronLeft, ChevronRight, FileText, Handshake, Megaphone, Newspaper, type LucideIcon } from "lucide-react"
import { toast } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Panel } from "@/components/portal/panel"
import { useLang, useT } from "@/components/providers/lang"
import { writeShared } from "@/lib/store"
import type { FeedConfig } from "@/lib/data/feed"
import type { Txt } from "@/lib/i18n"

/** Which sources the feed shows: the account type's defaults, each one a switch. */
export function CustomisePanel({ open, onOpenChange, sources, isOn, onToggle, onReset, basis }: {
  open: boolean
  onOpenChange: (o: boolean) => void
  sources: FeedConfig["sources"]
  isOn: (id: string) => boolean
  onToggle: (id: string) => void
  onReset: () => void
  basis: FeedConfig["basis"]
}) {
  const tr = useT()
  return (
    <Panel
      open={open}
      onOpenChange={onOpenChange}
      title={tr({ ar: "خصّص المستجدات", en: "Customise your feed" })}
      description={tr({ ar: "بدأنا لك بما يناسب نوع حسابك. شغّل أو أوقف ما تريد.", en: "We started you with what fits your account type. Switch anything on or off." })}
      footer={
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" className="h-11 rounded-full px-4" onClick={onReset}>{tr({ ar: "أعد الافتراضي", en: "Back to defaults" })}</Button>
          <Button type="button" className="h-11 rounded-full px-6" onClick={() => onOpenChange(false)}>{tr({ ar: "تم", en: "Done" })}</Button>
        </div>
      }
    >
      <ul className="flex flex-col">
        {sources.map((s) => (
          <li key={s.id}>
            <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-1.5 text-[0.95rem]">
              <span>{tr(s.label)}</span>
              <Switch checked={isOn(s.id)} onCheckedChange={() => onToggle(s.id)} />
            </label>
          </li>
        ))}
      </ul>
      <p className="rounded-2xl bg-muted p-3 text-sm leading-relaxed text-muted-foreground">
        {tr(basis.line)} <Link href={basis.href} className="text-foreground underline underline-offset-4">{tr(basis.link)}</Link>
      </p>
    </Panel>
  )
}

type Kind = { id: string; icon: LucideIcon; title: Txt; line: Txt; href?: string }
const KINDS: Record<"company" | "university", Kind[]> = {
  company: [
    { id: "job", icon: Briefcase, title: { ar: "وظيفة أو تدريب تعاوني", en: "A job or co-op programme" }, line: { ar: "تُنشر من صفحة الوظائف", en: "Published from your Jobs page" }, href: "/company/jobs/new" },
    { id: "campaign", icon: Megaphone, title: { ar: "حملة استقطاب", en: "A recruitment campaign" }, line: { ar: "تُنشر من حملات الاستقطاب", en: "Published from Recruitment campaigns" }, href: "/company/campaigns" },
    { id: "event", icon: CalendarDays, title: { ar: "يوم توظيف أو فعالية", en: "A hiring day or event" }, line: { ar: "عنوان وموعد ومدينة", en: "A title, a date and a city" } },
    { id: "announcement", icon: Newspaper, title: { ar: "إعلان", en: "An announcement" }, line: { ar: "خبر قصير عن المنشأة", en: "A short piece of company news" } },
  ],
  university: [
    { id: "update", icon: FileText, title: { ar: "تحديث أو إعلان", en: "An update or announcement" }, line: { ar: "يُنشر من التحديثات والمناهج", en: "Published from Updates and curricula" }, href: "/university/updates" },
    { id: "thesis", icon: Megaphone, title: { ar: "حملة أطروحة أو براءة", en: "A thesis or patent campaign" }, line: { ar: "تُنشر من حملات الأطروحات", en: "Published from Thesis campaigns" }, href: "/university/campaigns" },
    { id: "share", icon: Handshake, title: { ar: "مشاركة فرصة مع الطلاب", en: "Share an opening with students" }, line: { ar: "من الفرص والشراكات", en: "From Opportunities" }, href: "/university/opportunities" },
    { id: "event", icon: CalendarDays, title: { ar: "فعالية أو معرض مهنة", en: "An event or career fair" }, line: { ar: "عنوان وموعد ومدينة", en: "A title, a date and a city" } },
  ],
}

/** Verified organisations publish set types only. Jobs, campaigns and updates keep their own pages; events and announcements are short forms here. */
export function PublishPanel({ open, onOpenChange, kind, org }: { open: boolean; onOpenChange: (o: boolean) => void; kind: "company" | "university"; org: string }) {
  const tr = useT()
  const lang = useLang()
  const [form, setForm] = React.useState<"event" | "announcement" | null>(null)
  const [title, setTitle] = React.useState("")
  const [when, setWhen] = React.useState("")
  const [city, setCity] = React.useState("")
  const [line, setLine] = React.useState("")
  const Go = lang === "ar" ? ChevronLeft : ChevronRight
  const close = (o: boolean) => {
    onOpenChange(o)
    if (!o) setForm(null)
  }
  const ready = title.trim().length > 3 && (form === "announcement" || when.trim().length > 1)
  const publish = () => {
    writeShared((s) => ({ ...s, feedPosts: [{ id: `fp${Date.now().toString(36)}`, org, orgKind: kind, type: form!, title: title.trim(), when: when.trim() || undefined, city: city.trim() || undefined, line: line.trim() || undefined, at: Date.now() }, ...s.feedPosts] }))
    toast(form === "event" ? tr({ ar: "نُشرت الفعالية في المستجدات", en: "Your event is now in the feed" }) : tr({ ar: "نُشر الإعلان في المستجدات", en: "Your announcement is now in the feed" }))
    setTitle(""); setWhen(""); setCity(""); setLine("")
    close(false)
  }
  return (
    <Panel
      open={open}
      onOpenChange={close}
      title={form === "event" ? tr({ ar: "فعالية جديدة", en: "New event" }) : form === "announcement" ? tr({ ar: "إعلان جديد", en: "New announcement" }) : tr({ ar: "ماذا تنشرون؟", en: "What are you publishing?" })}
      description={form ? tr({ ar: "يظهر باسم جهتكم الموثقة، وتحذفونه متى شئتم من المستجدات.", en: "It appears under your verified organisation's name, and you can delete it from the feed at any time." }) : tr({ ar: "أنواع محددة فقط، ليبقى كل ما في المستجدات مفيداً.", en: "Set types only, so everything in the feed stays useful." })}
      footer={form ? (
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" className="h-11 rounded-full px-4" onClick={() => setForm(null)}>{tr({ ar: "رجوع", en: "Back" })}</Button>
          <Button type="button" className="h-11 rounded-full px-6" disabled={!ready} onClick={publish}>{tr({ ar: "انشر", en: "Publish" })}</Button>
        </div>
      ) : undefined}
    >
      {form ? (
        <>
          <Field><FieldLabel htmlFor="fp-title">{tr({ ar: "العنوان", en: "Title" })}</FieldLabel><Input id="fp-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={90} className="h-11" /></Field>
          {form === "event" && (
            <div className="grid grid-cols-2 gap-3">
              <Field><FieldLabel htmlFor="fp-when">{tr({ ar: "الموعد", en: "Date" })}</FieldLabel><Input id="fp-when" value={when} onChange={(e) => setWhen(e.target.value)} placeholder={tr({ ar: "الخميس 18 ديسمبر", en: "Thu 18 Dec" })} className="h-11" /></Field>
              <Field><FieldLabel htmlFor="fp-city">{tr({ ar: "المدينة", en: "City" })}</FieldLabel><Input id="fp-city" value={city} onChange={(e) => setCity(e.target.value)} className="h-11" /></Field>
            </div>
          )}
          <Field><FieldLabel htmlFor="fp-line">{tr({ ar: "سطر واحد للتفاصيل (اختياري)", en: "One line of detail (optional)" })}</FieldLabel><Input id="fp-line" value={line} onChange={(e) => setLine(e.target.value)} maxLength={80} className="h-11" /></Field>
        </>
      ) : (
        <ul className="flex flex-col">
          {KINDS[kind].map((k) => {
            const inner = (
              <>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground"><k.icon className="size-[1.125rem]" aria-hidden /></span>
                <span className="flex min-w-0 flex-1 flex-col text-start leading-snug"><span className="font-medium">{tr(k.title)}</span><span className="text-sm text-muted-foreground">{tr(k.line)}</span></span>
                <Go className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </>
            )
            const cls = "flex min-h-14 w-full items-center gap-3 rounded-2xl px-2 py-2 transition-colors outline-none hover:bg-muted focus-visible:bg-muted"
            return <li key={k.id}>{k.href ? <Link href={k.href} className={cls}>{inner}</Link> : <button type="button" className={cls} onClick={() => setForm(k.id as "event" | "announcement")}>{inner}</button>}</li>
          })}
        </ul>
      )}
    </Panel>
  )
}
