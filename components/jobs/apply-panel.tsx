"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "@/lib/toast"
import { Check, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { CopyButton } from "@/components/animate-ui/components/buttons/copy"
import { SaveButton } from "@/components/jobs/save-button"
import { useIsMobile } from "@/hooks/use-mobile"
import { useLang, useT } from "@/components/providers/lang"
import { updateAccount, useAccount } from "@/lib/account"
import { applyTo, useMyApplications, useShared } from "@/lib/store"
import { track } from "@/lib/track"
import { siteUrl } from "@/lib/sites"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import { companyById, jobById } from "@/lib/data"
import { cn } from "@/lib/utils"
import { BottomNavSlot } from "@/components/shell/bottom-nav-slot"

/** Apply, save and share. A sticky bar on phones, a column on desktop. */
export function ApplyPanel({ jobId, summary, className }: { jobId: string; summary?: React.ReactNode; className?: string }) {
  const tr = useT()
  const lang = useLang()
  const router = useRouter()
  const account = useAccount()
  const isMobile = useIsMobile()
  const apps = useMyApplications(account?.email)
  const [open, setOpen] = React.useState(false)
  const [note, setNote] = React.useState("")
  const job = jobById(jobId)!
  const company = companyById(job.company)
  const shared = useShared()
  // Faculty apply as a person (PLATFORM-LOGIC "Who sees what"); their own record is only what they sent here.
  const faculty = account?.role === "faculty"
  // Only job seekers (and faculty, for what they sent) have applications; a company or university account never sees "applied".
  const seeker = account?.role === "individual" || account?.role === "student"
  const existing = faculty
    ? shared.applications.find((a) => a.job === jobId && a.email === account.email)
    : seeker ? apps.find((a) => a.job === jobId && a.stage !== "draft") : undefined
  const canApply = !account || account.role === "individual" || account.role === "student" || faculty
  const appsBase = "/me/applications"

  const gate = useSignInGate("jobs")
  // Signed out: the sign-in sheet opens here, then the application opens on the same job.
  const start = () => gate.require(() => setOpen(true), { title: { ar: "سجّل الدخول لتقدّم", en: "Sign in to apply" } })

  const submit = () => {
    if (!account) return gate.require(() => setOpen(true))
    const id = applyTo(jobId, account.email, account.name)
    updateAccount((a) => ({ checklist: [...new Set([...a.checklist, "apply"])] }))
    track("application", { job: jobId, company: job.company })
    setOpen(false)
    if (faculty) {
      toast(tr({ ar: `أُرسل طلبك إلى ${company.name.ar} بصفتك الشخصية. يصلك ردهم في الرسائل.`, en: `Your personal application was sent to ${company.name.en}. Their reply arrives in your messages.` }))
      return
    }
    toast(tr({ ar: `أُرسل طلبك إلى ${company.name.ar}`, en: `Your application was sent to ${company.name.en}` }), {
      action: { label: tr({ ar: "تابع الطلب", en: "Track it" }), onClick: () => router.push(`${appsBase}/${id}`) },
    })
  }

  const body = (
    <div className="flex flex-col gap-4 px-4">
      <div className="flex items-center gap-3 rounded-2xl bg-muted p-3.5">
        <FileText className="size-5 shrink-0" />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{tr({ ar: "ملفك المهني وسيرتك الذاتية", en: "Your profile and CV" })}</span>
          <span className="text-xs text-muted-foreground">{tr({ ar: "جاهزية السيرة 82% · تُرسل مع الطلب", en: "CV readiness 82% · sent with the application" })}</span>
        </div>
        {!faculty && <Link href="/me/cv" className="ms-auto text-sm underline underline-offset-4">{tr({ ar: "تعديل", en: "Edit" })}</Link>}
      </div>
      <label className="flex flex-col gap-2 text-sm font-medium">
        {tr({ ar: "رسالة قصيرة للشركة (اختياري)", en: "A short note to the company (optional)" })}
        <Textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder={tr({ ar: "لماذا تناسبك هذه الوظيفة؟", en: "Why is this job right for you?" })} />
      </label>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {tr({ ar: "ترى الشركة ملفك وسيرتك فقط. لا ترى قيمتك السوقية ولا راتبك الحالي.", en: "The company sees your profile and CV only, never your market value or current salary." })}
      </p>
      {faculty && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {tr({ ar: "تقدّم بصفتك الشخصية، لا باسم جامعتك. لا يرى مكتب الجامعة هذا الطلب.", en: "You apply as yourself, not for your university. The university office doesn't see this application." })}
        </p>
      )}
    </div>
  )

  const title = tr({ ar: `التقديم على ${job.title.ar}`, en: `Apply for ${job.title.en}` })
  const desc = tr(company.name)
  const send = <Button className="h-12 rounded-full" onClick={submit}><Check className="size-4" /> {tr({ ar: "أرسل الطلب", en: "Send application" })}</Button>

  /** The main action; `size` (and flex-1 in the phone row) differs between the desktop column and the phone's bar. */
  const primaryAt = (size: string) =>
    existing && faculty ? (
      <Button variant="outline" className={cn(size, "rounded-full")} disabled>{tr({ ar: "قدّمت عليها بصفتك الشخصية", en: "Applied as yourself" })}</Button>
    ) : existing ? (
      <Button render={<Link href={`${appsBase}/${existing.id}`} />} variant="outline" className={cn(size, "rounded-full")}>{tr({ ar: "قدّمت عليها · تابع طلبك", en: "Applied · track it" })}</Button>
    ) : canApply ? (
      <Button className={cn(size, "rounded-full text-base")} onClick={start}>{tr({ ar: "قدّم الآن", en: "Apply now" })}</Button>
    ) : null
  const primary = primaryAt("h-12")
  const phoneRow = (
    <div className="flex gap-2">
      {primaryAt("h-11 flex-1")}
      <SaveButton job={jobId} className="size-11 border" />
    </div>
  )

  return (
    <>
      <div className={cn("hidden flex-col gap-3 rounded-3xl border bg-card p-5 lg:flex", className)}>
        {summary}
        {primary && <div className="flex">{primary}</div>}
        <div className="flex gap-2">
          <SaveButton job={jobId} withLabel className="flex-1" />
          <CopyButton content={siteUrl("jobs", `/jobs/${jobId}`)} variant="outline" size="lg" className="size-11 rounded-full" aria-label={tr({ ar: "نسخ الرابط", en: "Copy link" })} onCopiedChange={(c: boolean) => c && toast(tr({ ar: "نُسخ رابط الوظيفة", en: "Job link copied" }))} />
        </div>
      </div>
      {/* Phones: the main action rides on the bottom navigation, one fixed surface with it. */}
      <BottomNavSlot fallback={<div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background px-4 py-2 pb-safe lg:hidden">{phoneRow}</div>}>
        {phoneRow}
      </BottomNavSlot>
      {isMobile ? (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="pb-safe">
            <DrawerHeader><DrawerTitle>{title}</DrawerTitle><DrawerDescription>{desc}</DrawerDescription></DrawerHeader>
            {body}
            <DrawerFooter>{send}</DrawerFooter>
          </DrawerContent>
        </Drawer>
      ) : (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side={lang === "ar" ? "left" : "right"} className="sm:max-w-md">
            <SheetHeader><SheetTitle>{title}</SheetTitle><SheetDescription>{desc}</SheetDescription></SheetHeader>
            {body}
            <SheetFooter>{send}</SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </>
  )
}
