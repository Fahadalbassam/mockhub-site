"use client"

import * as React from "react"
import Link from "next/link"
import { toast } from "@/lib/toast"
import { CalendarPlus, MessagesSquare, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { SelectField } from "@/components/ui/select-field"
import { UserAvatar } from "@/components/shell/user-avatar"
import { StateBadge, toneOf } from "@/components/portal/state-badge"
import { useLang, useT } from "@/components/providers/lang"
import { BOARD_STAGES, CITIES, jobById, personById, universityById, type BoardStage } from "@/lib/data"

export type BoardCard = { id: string; person?: string; name: { ar: string; en: string }; headline: { ar: string; en: string }; job: string; stage: BoardStage; match: number; source?: { ar: string; en: string }; campaign?: string }

export function CandidateSheet({ card, onClose, onMove }: { card: BoardCard | null; onClose: () => void; onMove: (id: string, stage: BoardStage) => void }) {
  const tr = useT()
  const lang = useLang()
  const [note, setNote] = React.useState("")
  const [rejecting, setRejecting] = React.useState(false)
  const [reason, setReason] = React.useState("experience")
  const p = card?.person ? personById(card.person) : undefined
  const uni = p?.university ? universityById(p.university) : undefined
  React.useEffect(() => { setRejecting(false); setNote("") }, [card?.id])
  return (
    <Sheet open={!!card} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side={lang === "ar" ? "left" : "right"} className="w-full overflow-y-auto overscroll-contain sm:max-w-md">
        {card && (
          <>
            <SheetHeader className="gap-3">
              <div className="flex items-center gap-3">
                <UserAvatar name={tr(card.name)} className="size-14" />
                <div className="flex flex-col">
                  <SheetTitle className="text-lg">{tr(card.name)}</SheetTitle>
                  <SheetDescription>{tr(card.headline)}</SheetDescription>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StateBadge tone={toneOf(card.stage)}>{tr(BOARD_STAGES[card.stage])}</StateBadge>
                <StateBadge tone="sand">{lang === "ar" ? `تطابق ${card.match}%` : `${card.match}% match`}</StateBadge>
                {card.source && <StateBadge tone="outline">{tr(card.source)}</StateBadge>}
              </div>
            </SheetHeader>
            <div className="flex flex-col gap-5 px-4 pb-6">
              <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-muted p-4 text-sm">
                <div><dt className="text-muted-foreground">{tr({ ar: "الوظيفة", en: "Job" })}</dt><dd className="font-medium">{tr(jobById(card.job)!.title)}</dd></div>
                {p && <div><dt className="text-muted-foreground">{tr({ ar: "المدينة", en: "City" })}</dt><dd className="font-medium">{tr(CITIES[p.city])}</dd></div>}
                {uni && <div className="col-span-2"><dt className="text-muted-foreground">{tr({ ar: "التعليم", en: "Education" })}</dt><dd className="font-medium">{tr(p!.major!)} · {tr(uni.short)}</dd></div>}
                {p && <div className="col-span-2"><dt className="text-muted-foreground">{tr({ ar: "المهارات", en: "Skills" })}</dt><dd className="flex flex-wrap gap-1.5 pt-1" dir="ltr">{p.skills.map((s) => <span key={s} className="rounded-full bg-background px-2.5 py-0.5 text-xs">{s}</span>)}</dd></div>}
              </dl>
              <div className="grid grid-cols-2 gap-2">
                <Button className="h-11 rounded-full" onClick={() => { onMove(card.id, "interview"); toast(tr({ ar: "أُرسلت دعوة المقابلة مع اقتراح ثلاثة مواعيد", en: "Interview invitation sent with three suggested times" })) }}><CalendarPlus className="size-4" /> {tr({ ar: "جدولة مقابلة", en: "Schedule interview" })}</Button>
                <Button render={<Link href="/company/messages?c=k1" />} variant="outline" className="h-11 rounded-full"><MessagesSquare className="size-4" /> {tr({ ar: "مراسلة", en: "Message" })}</Button>
              </div>
              {p && <Button render={<Link href={`/portfolio/${p.username}`} />} variant="ghost" className="h-11 rounded-full">{tr({ ar: "الملف المهني الكامل", en: "Full profile" })}</Button>}
              <label className="flex flex-col gap-2 text-sm font-medium">
                {tr({ ar: "ملاحظة للفريق", en: "Note for the team" })}
                <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={tr({ ar: "يراها زملاؤك في التوظيف فقط", en: "Only your recruiting colleagues see it" })} />
              </label>
              {note && <Button variant="outline" className="h-10 w-fit rounded-full" onClick={() => { toast(tr({ ar: "حُفظت الملاحظة", en: "Note saved" })); setNote("") }}>{tr({ ar: "حفظ الملاحظة", en: "Save note" })}</Button>}
              {card.stage !== "rejected" && card.stage !== "hired" && (
                rejecting ? (
                  <div className="flex flex-col gap-3 rounded-2xl border p-4">
                    <span className="text-sm font-medium">{tr({ ar: "سبب الاستبعاد (يصل للمتقدم بلطف)", en: "Reason (shared kindly with the applicant)" })}</span>
                    <SelectField
                      value={reason}
                      onValueChange={setReason}
                      options={[
                        { value: "experience", label: tr({ ar: "الخبرة أقل من المطلوب", en: "Less experience than needed" }) },
                        { value: "skills", label: tr({ ar: "المهارات لا تطابق الدور", en: "Skills don't match the role" }) },
                        { value: "filled", label: tr({ ar: "شُغلت الوظيفة", en: "The position was filled" }) },
                        { value: "location", label: tr({ ar: "الموقع لا يناسب", en: "Location doesn't fit" }) },
                      ]}
                    />
                    <div className="flex gap-2">
                      <Button variant="destructive" className="h-10 rounded-full" onClick={() => { onMove(card.id, "rejected"); toast(tr({ ar: "استُبعد المتقدم وأُبلغ بالسبب", en: "Applicant rejected and told why" })); onClose() }}>{tr({ ar: "تأكيد", en: "Confirm" })}</Button>
                      <Button variant="ghost" className="h-10 rounded-full" onClick={() => setRejecting(false)}>{tr({ ar: "إلغاء", en: "Cancel" })}</Button>
                    </div>
                  </div>
                ) : (
                  <Button variant="ghost" className="h-11 w-fit rounded-full text-destructive hover:text-destructive" onClick={() => setRejecting(true)}><X className="size-4" /> {tr({ ar: "استبعاد مع ذكر السبب", en: "Reject with a reason" })}</Button>
                )
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
