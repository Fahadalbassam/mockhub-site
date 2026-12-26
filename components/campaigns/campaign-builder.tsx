"use client"

import * as React from "react"
import { Award, BookOpen, Briefcase, FileText, FlaskConical, GraduationCap, Lightbulb, Megaphone, Microscope, Presentation, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { AutoHeight } from "@/components/animate-ui/primitives/effects/auto-height"
import { Panel } from "@/components/me/panel"
import { useLang, useT } from "@/components/providers/lang"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export type CampaignOwner = "individual" | "company" | "university"

export type CampaignDraft = {
  id: string
  owner: CampaignOwner
  type: string
  title: string
  summary: string
  audience: string[]
  weeks: number
  trl?: number
  partnership?: string[]
}

type TypeDef = { id: string; label: Txt; line: Txt; icon: React.ComponentType<{ className?: string }> }

/** Campaign types per owner. The builder is the same for everyone. */
export const CAMPAIGN_TYPES: Record<CampaignOwner, TypeDef[]> = {
  individual: [
    { id: "open", label: { ar: "متاح لفرص العمل", en: "Open to work" }, line: { ar: "أخبر الشركات أنك تبحث، وبأي دور ومدينة", en: "Tell companies you're looking, and for which role and city" }, icon: Briefcase },
    { id: "showcase", label: { ar: "استعراض مشاريع", en: "Project showcase" }, line: { ar: "اعرض مشروعاً أنجزته بالصور والأرقام", en: "Show a project you delivered, with images and numbers" }, icon: Presentation },
    { id: "certs", label: { ar: "شهادات وإنجازات", en: "Certificates and achievements" }, line: { ar: "شارك شهادة جديدة أو جائزة", en: "Share a new certificate or award" }, icon: Award },
    { id: "articles", label: { ar: "مقالات وتجارب", en: "Articles and experiences" }, line: { ar: "اكتب عمّا تعلمته في عملك", en: "Write about what you learned at work" }, icon: FileText },
  ],
  company: [
    { id: "grads", label: { ar: "استقطاب الخريجين", en: "Graduate hiring" }, line: { ar: "ادعُ خريجي تخصصات محددة للتقديم", en: "Invite graduates of chosen majors to apply" }, icon: GraduationCap },
    { id: "experienced", label: { ar: "استقطاب ذوي الخبرة", en: "Experienced hiring" }, line: { ar: "استهدف كفاءات بخبرة ومهارات محددة", en: "Target people with set experience and skills" }, icon: Users },
    { id: "coop", label: { ar: "برنامج تدريب تعاوني", en: "Co-op programme" }, line: { ar: "استقبل متدربين من الجامعات الشريكة", en: "Host trainees from partner universities" }, icon: BookOpen },
    { id: "fair", label: { ar: "معرض توظيف", en: "Career fair" }, line: { ar: "جناحك في معرض مع ستاند موك هب", en: "Your booth at a fair, with a MockHub Stand" }, icon: Megaphone },
  ],
  university: [
    { id: "master", label: { ar: "رسالة ماجستير", en: "Master's thesis" }, line: { ar: "اعرض رسالة جاهزة للتطبيق أو الشراكة", en: "Present a thesis ready for application or partnership" }, icon: GraduationCap },
    { id: "phd", label: { ar: "رسالة دكتوراه", en: "PhD thesis" }, line: { ar: "بحث معمق يبحث عن جهة راعية", en: "In-depth research looking for a sponsor" }, icon: FlaskConical },
    { id: "patent", label: { ar: "براءة اختراع", en: "Patent" }, line: { ar: "براءة جاهزة للترخيص أو التجربة الميدانية", en: "A patent ready for licensing or a field trial" }, icon: Lightbulb },
    { id: "project", label: { ar: "مشروع بحثي", en: "Research project" }, line: { ar: "فريق بحث يبحث عن شريك صناعي", en: "A research team looking for an industry partner" }, icon: Microscope },
  ],
}

const AUDIENCES: Record<CampaignOwner, { id: string; label: Txt }[]> = {
  individual: [
    { id: "field", label: { ar: "شركات مجالي", en: "Companies in my field" } },
    { id: "city", label: { ar: "شركات مدينتي", en: "Companies in my city" } },
    { id: "verified", label: { ar: "الشركات الموثقة فقط", en: "Verified companies only" } },
    { id: "teams", label: { ar: "الفرق المهنية", en: "Professional teams" } },
  ],
  company: [
    { id: "cs", label: { ar: "علوم الحاسب", en: "Computer science" } },
    { id: "is", label: { ar: "نظم المعلومات", en: "Information systems" } },
    { id: "ee", label: { ar: "الهندسة الكهربائية", en: "Electrical engineering" } },
    { id: "east", label: { ar: "المنطقة الشرقية", en: "Eastern Province" } },
    { id: "riyadh", label: { ar: "الرياض", en: "Riyadh" } },
  ],
  university: [
    { id: "energy", label: { ar: "شركات الطاقة", en: "Energy companies" } },
    { id: "tech", label: { ar: "شركات التقنية", en: "Technology companies" } },
    { id: "gov", label: { ar: "جهات حكومية", en: "Government bodies" } },
    { id: "investors", label: { ar: "مستثمرون", en: "Investors" } },
  ],
}

const PARTNERSHIPS = [
  { id: "sponsor", label: { ar: "رعاية", en: "Sponsorship" } },
  { id: "licence", label: { ar: "ترخيص", en: "Licence" } },
  { id: "trial", label: { ar: "تجربة ميدانية", en: "Field trial" } },
  { id: "partner", label: { ar: "شراكة", en: "Partnership" } },
]

const STEPS: Txt[] = [
  { ar: "النوع", en: "Type" },
  { ar: "المحتوى", en: "Content" },
  { ar: "الجمهور", en: "Audience" },
  { ar: "المراجعة", en: "Review" },
]

function Chips({ options, value, onChange }: { options: { id: string; label: Txt }[]; value: string[]; onChange: (v: string[]) => void }) {
  const tr = useT()
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o.id)
        return (
          <button key={o.id} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id])} className={cn("h-11 rounded-full border px-4 text-sm transition-colors", on ? "border-foreground bg-foreground text-background" : "bg-card hover:bg-muted")}>
            {tr(o.label)}
          </button>
        )
      })}
    </div>
  )
}

/**
 * One step-by-step campaign builder for individuals, companies and
 * universities: the type is chosen first, then content, audience, review.
 * Leaving keeps a draft. Universities submit for review instead of publishing.
 */
export function CampaignBuilder({
  owner,
  open,
  onOpenChange,
  initial,
  onDone,
  editing = false,
}: {
  owner: CampaignOwner
  open: boolean
  onOpenChange: (o: boolean) => void
  initial?: Partial<CampaignDraft>
  onDone: (draft: CampaignDraft, state: "draft" | "active" | "review") => void
  /** Editing a live campaign: changes are saved in place, closing discards them, and it keeps its state. */
  editing?: boolean
}) {
  const tr = useT()
  const lang = useLang()
  const blank = (): CampaignDraft => ({ id: "", owner, type: "", title: "", summary: "", audience: [], weeks: 4, trl: owner === "university" ? 5 : undefined, partnership: owner === "university" ? [] : undefined, ...initial })
  const [step, setStep] = React.useState(0)
  const [d, setD] = React.useState<CampaignDraft>(blank)
  const [wasOpen, setWasOpen] = React.useState(open)
  // Start fresh (or from the draft being continued) each time the builder opens.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setD(blank())
      setStep(initial?.type ? 1 : 0)
    }
  }
  const set = (p: Partial<CampaignDraft>) => setD((x) => ({ ...x, ...p }))
  const types = CAMPAIGN_TYPES[owner]
  const type = types.find((t) => t.id === d.type)
  const canNext = step === 0 ? !!d.type : step === 1 ? d.title.trim().length > 2 : true
  const id = d.id || `n${d.title.length}${d.type}${d.summary.length}`

  const close = (save: boolean) => {
    if (save && !editing && (d.type || d.title)) onDone({ ...d, id }, "draft")
    onOpenChange(false)
  }

  return (
    <Panel
      open={open}
      onOpenChange={(o) => (o ? onOpenChange(true) : close(true))}
      title={editing ? tr({ ar: "تعديل الحملة", en: "Edit campaign" }) : type ? tr(type.label) : tr({ ar: "حملة جديدة", en: "New campaign" })}
      description={
        <span className="flex flex-col gap-2">
          <span className="flex items-center gap-3"><Progress value={((step + 1) / STEPS.length) * 100} className="h-1.5 flex-1" />{lang === "ar" ? `${step + 1} من ${STEPS.length}` : `${step + 1} of ${STEPS.length}`}</span>
          <span>{tr(STEPS[step])}</span>
        </span>
      }
      footer={
        <div className="flex w-full flex-col gap-2">
          <div className="flex gap-2">
            {step > 0 && <Button variant="outline" className="h-12 flex-1 rounded-full" onClick={() => setStep(step - 1)}>{tr({ ar: "السابق", en: "Back" })}</Button>}
            {step < STEPS.length - 1 ? (
              <Button className="h-12 flex-1 rounded-full" disabled={!canNext} onClick={() => setStep(step + 1)}>{tr({ ar: "التالي", en: "Next" })}</Button>
            ) : (
              <Button className="h-12 flex-1 rounded-full" onClick={() => { onDone({ ...d, id }, owner === "university" ? "review" : "active"); onOpenChange(false) }}>
                {editing ? tr({ ar: "حفظ التعديلات", en: "Save changes" }) : owner === "university" ? tr({ ar: "أرسل للمراجعة", en: "Submit for review" }) : tr({ ar: "نشر الحملة", en: "Publish campaign" })}
              </Button>
            )}
          </div>
          {editing && <p className="text-center text-xs text-muted-foreground">{tr({ ar: "تبقى الحملة منشورة أثناء التعديل، وتظهر التغييرات فور حفظها.", en: "The campaign stays live while you edit; changes show as soon as you save." })}</p>}
          {!editing && (d.type || d.title) && <Button variant="ghost" className="h-11 rounded-full" onClick={() => close(true)}>{tr({ ar: "حفظ كمسودة والخروج", en: "Save draft and close" })}</Button>}
        </div>
      }
    >
      <AutoHeight deps={[step]}>
        <div className="flex flex-col gap-4 p-0.5">
          {step === 0 && (
            <div role="radiogroup" className="flex flex-col gap-2">
              {types.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={d.type === t.id} onClick={() => set({ type: t.id })} className={cn("flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 text-start transition-colors", d.type === t.id ? "border-foreground bg-secondary-soft" : "hover:bg-muted")}>
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted", d.type === t.id && "bg-primary text-primary-foreground")}><t.icon className="size-5" /></span>
                  <span className="flex flex-col gap-0.5"><span className="font-medium">{tr(t.label)}</span><span className="text-sm text-muted-foreground">{tr(t.line)}</span></span>
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <>
              <Field><FieldLabel htmlFor="cb-title">{tr({ ar: "العنوان", en: "Title" })}</FieldLabel><Input id="cb-title" value={d.title} onChange={(e) => set({ title: e.target.value })} className="h-11" /></Field>
              <Field>
                <FieldLabel htmlFor="cb-sum">{tr({ ar: "الوصف", en: "Description" })}</FieldLabel>
                <Textarea id="cb-sum" rows={5} value={d.summary} onChange={(e) => set({ summary: e.target.value })} />
                <FieldDescription>{tr({ ar: "جملتان واضحتان تكفيان. الأرقام تجذب أكثر من الصفات.", en: "Two clear sentences are enough. Numbers draw more than adjectives." })}</FieldDescription>
              </Field>
              {owner === "university" && (
                <Field>
                  <FieldLabel>{tr({ ar: "مستوى الجاهزية التقنية (TRL)", en: "Technology readiness level (TRL)" })} <span className="tabular">{d.trl}</span></FieldLabel>
                  <Slider min={1} max={9} value={[d.trl ?? 5]} onValueChange={(v) => set({ trl: Array.isArray(v) ? v[0] : (v as number) })} />
                  <FieldDescription>{tr({ ar: "1 فكرة أولية، 9 جاهز للاستخدام الفعلي.", en: "1 is an early idea, 9 is ready for real use." })}</FieldDescription>
                </Field>
              )}
            </>
          )}
          {step === 2 && (
            <>
              <Field><FieldLabel>{tr({ ar: "من يرى الحملة", en: "Who sees the campaign" })}</FieldLabel><Chips options={AUDIENCES[owner]} value={d.audience} onChange={(audience) => set({ audience })} /></Field>
              {owner === "university" && <Field><FieldLabel>{tr({ ar: "نوع الشراكة المطلوبة", en: "Partnership sought" })}</FieldLabel><Chips options={PARTNERSHIPS} value={d.partnership ?? []} onChange={(partnership) => set({ partnership })} /></Field>}
              <Field>
                <FieldLabel>{tr({ ar: "مدة الحملة", en: "Campaign length" })} <span className="tabular">{lang === "ar" ? `${d.weeks} أسابيع` : `${d.weeks} weeks`}</span></FieldLabel>
                <Slider min={1} max={12} value={[d.weeks]} onValueChange={(v) => set({ weeks: Array.isArray(v) ? v[0] : (v as number) })} />
              </Field>
            </>
          )}
          {step === 3 && (
            <div className="flex flex-col gap-2 rounded-2xl bg-muted p-4">
              <span className="text-sm text-muted-foreground">{type ? tr(type.label) : ""}</span>
              <span className="text-lg font-semibold">{d.title}</span>
              {d.summary && <p className="leading-relaxed text-ink-soft">{d.summary}</p>}
              <span className="text-sm text-muted-foreground">
                {d.audience.length ? d.audience.map((a) => tr(AUDIENCES[owner].find((x) => x.id === a)!.label)).join("، ") : tr({ ar: "الجميع", en: "Everyone" })} · {lang === "ar" ? `${d.weeks} أسابيع` : `${d.weeks} weeks`}
              </span>
              {owner === "university" && <span className="text-sm text-muted-foreground">{tr({ ar: "يراجعها مكتب البحث قبل نشرها للشركات.", en: "The research office reviews it before companies see it." })}</span>}
            </div>
          )}
        </div>
      </AutoHeight>
    </Panel>
  )
}
