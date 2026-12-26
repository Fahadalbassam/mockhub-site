"use client"

import * as React from "react"
import { toast } from "@/lib/toast"
import { Check, CircleAlert, FileText, RotateCcw, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from "@/components/ui/attachment"
import { Section } from "@/components/page-header"
import { ReadinessRing } from "@/components/charts/lazy"
import { useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { CV_FEEDBACK } from "@/lib/data/personal"
import { cn } from "@/lib/utils"

type CvState = { file: string; size: string; fixed: string[] }

/** The person's CV, its readiness score and the upload flow; shared by the CV page and the profile. */
export function useCv() {
  const tr = useT()
  const account = useAccount()
  const input = React.useRef<HTMLInputElement>(null)
  const [upload, setUpload] = React.useState<{ name: string; size: string; progress: number } | null>(null)
  const [checking, setChecking] = React.useState(false)
  // Until they upload their own, the file carries the account's own name (e.g. noura-alotaibi-cv-2026.pdf).
  const handle = (account?.email.split("@")[0] ?? "cv").replace(/[._]+/g, "-")
  const stored = (account?.answers?.cv as CvState | undefined) ?? { file: `${handle}-cv-2026.pdf`, size: "312 KB", fixed: [] }
  const toFix = CV_FEEDBACK.filter((f) => f.level !== "good" && !stored.fixed.includes(f.id))
  const score = Math.min(97, 82 + stored.fixed.length * 6)

  const save = (patch: Partial<CvState>) => updateAccount((a) => ({ answers: { ...a.answers, cv: { ...stored, ...patch } }, checklist: [...new Set([...a.checklist, "cv"])] }))

  const startUpload = (file: File) => {
    const size = `${Math.max(1, Math.round(file.size / 1024))} KB`
    setUpload({ name: file.name, size, progress: 0 })
    let p = 0
    const id = setInterval(() => {
      p += 20
      setUpload((u) => (u ? { ...u, progress: Math.min(100, p) } : u))
      if (p >= 100) {
        clearInterval(id)
        setUpload(null)
        setChecking(true)
        setTimeout(() => {
          setChecking(false)
          save({ file: file.name, size, fixed: [] })
          toast(tr({ ar: "رُفعت سيرتك وحُللت", en: "Your CV was uploaded and analysed" }))
        }, 1400)
      }
    }, 220)
  }

  const recheck = () => {
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      toast(tr({ ar: "أُعيد الفحص. لا جديد منذ آخر مرة.", en: "Checked again. Nothing new since last time." }))
    }, 1200)
  }

  return { stored, toFix, score, save, upload, checking, startUpload, recheck, input, pick: () => input.current?.click() }
}

/** The current file (or the upload in progress) and the hidden file picker. */
export function CvFile({ cv }: { cv: ReturnType<typeof useCv> }) {
  const tr = useT()
  const { upload, stored, input, startUpload } = cv
  return (
    <>
      {upload ? (
        <Attachment state="uploading" className="w-full">
          <AttachmentMedia><FileText /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle dir="ltr">{upload.name}</AttachmentTitle>
            <AttachmentDescription>{upload.progress}%</AttachmentDescription>
            <Progress value={upload.progress} className="mt-1.5 h-1" aria-label={tr({ ar: "تقدم الرفع", en: "Upload progress" })} />
          </AttachmentContent>
        </Attachment>
      ) : (
        <Attachment className="w-full">
          <AttachmentMedia><FileText /></AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle dir="ltr">{stored.file}</AttachmentTitle>
            <AttachmentDescription>{stored.size} · {tr({ ar: "تُرسل مع طلباتك", en: "Sent with your applications" })}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      )}
      <input ref={input} type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) startUpload(f); e.target.value = "" }} />
    </>
  )
}

export function CvPage() {
  const tr = useT()
  const cv = useCv()
  const { stored, toFix, score, save, upload, checking, recheck } = cv

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="flex min-w-0 flex-col gap-8">
        <section className="flex flex-col items-center gap-5 rounded-3xl border bg-card p-6 sm:flex-row sm:items-center">
          {checking ? (
            <div className="flex size-36 items-center justify-center"><Spinner className="size-7" /></div>
          ) : (
            <ReadinessRing value={score} label={tr({ ar: "الجاهزية", en: "Readiness" })} />
          )}
          <div className="flex flex-col gap-2 text-center sm:text-start">
            <h2 className="text-xl font-semibold">{tr({ ar: "جاهزية سيرتك لأنظمة الفرز", en: "How ready your CV is for screening systems" })}</h2>
            <p className="leading-relaxed text-muted-foreground">
              {score >= 90
                ? tr({ ar: "سيرتك جاهزة. تقرأها أنظمة الفرز بالكامل.", en: "Your CV is ready. Screening systems read all of it." })
                : tr({ ar: `بقي ${toFix.length} تعديلات تجعل سيرتك تُقرأ كاملة وتتقدم في الفرز.`, en: `${toFix.length} changes left to make your CV fully readable and rank higher.` })}
            </p>
          </div>
        </section>

        <Section title={tr({ ar: "ما يحتاج تعديلاً", en: "What needs changing" })}>
          <ul className="flex flex-col gap-3">
            {CV_FEEDBACK.map((f) => {
              const done = f.level === "good" || stored.fixed.includes(f.id)
              return (
                <li key={f.id} className={cn("flex items-start gap-3 rounded-3xl border bg-card p-4 md:p-5", done && "bg-transparent")}>
                  <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full", done ? "bg-success-soft text-success" : f.level === "fix" ? "bg-destructive-soft text-destructive" : "bg-secondary text-secondary-foreground")}>
                    {done ? <Check className="size-4" /> : <CircleAlert className="size-4" />}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className={cn("font-medium", done && "text-muted-foreground")}>{tr(f.title)}</span>
                    {!done && <span className="text-sm leading-relaxed text-muted-foreground">{tr(f.fix)}</span>}
                  </div>
                  {!done && (
                    <Button variant="outline" className="h-10 shrink-0 rounded-full px-4" onClick={() => { save({ fixed: [...stored.fixed, f.id] }); toast(tr({ ar: "سُجّل التعديل وارتفعت الجاهزية", en: "Change noted; readiness went up" })) }}>
                      {tr({ ar: "عدّلتها", en: "I fixed it" })}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </Section>
      </div>

      <aside className="flex flex-col gap-3 rounded-3xl border bg-card p-5 lg:sticky lg:top-24 lg:self-start">
        <span className="font-semibold">{tr({ ar: "السيرة الحالية", en: "Current CV" })}</span>
        <CvFile cv={cv} />
        <Button className="h-11 rounded-full" onClick={cv.pick} disabled={!!upload || checking}><Upload className="size-4" /> {tr({ ar: "رفع سيرة جديدة", en: "Upload a new CV" })}</Button>
        <Button variant="ghost" className="h-11 rounded-full" onClick={recheck} disabled={!!upload || checking}><RotateCcw className="size-4" /> {tr({ ar: "أعد الفحص", en: "Check again" })}</Button>
        <p className="text-xs leading-relaxed text-muted-foreground">{tr({ ar: "PDF أو Word حتى 5 ميجابايت. يُحفظ الملف داخل المملكة.", en: "PDF or Word up to 5 MB. The file is stored in the Kingdom." })}</p>
      </aside>
    </div>
  )
}
