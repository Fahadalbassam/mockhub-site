"use client"

import * as React from "react"
import { goToSite } from "@/lib/handoff"
import { useTheme } from "next-themes"
import { toast } from "@/lib/toast"
import { Download, LogOut, Monitor, Moon, Smartphone, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Section } from "@/components/page-header"
import { Confirm } from "@/components/me/panel"
import { switchLang, useLang, useT } from "@/components/providers/lang"
import { signOut, updateAccount, useAccount } from "@/lib/account"
import type { Txt } from "@/lib/i18n"
import type { Role } from "@/lib/routes"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"

type Prefs = Record<string, boolean>

const NOTIFY: Record<"common" | Role, { id: string; label: Txt; line: Txt }[]> = {
  common: [
    { id: "messages", label: { ar: "الرسائل الجديدة", en: "New messages" }, line: { ar: "تنبيه فوري عند وصول رسالة", en: "Right away when a message arrives" } },
    { id: "email", label: { ar: "ملخص أسبوعي بالبريد", en: "Weekly email summary" }, line: { ar: "كل أحد صباحاً", en: "Every Sunday morning" } },
  ],
  individual: [
    { id: "stages", label: { ar: "مراحل طلباتي", en: "My application stages" }, line: { ar: "عند انتقال أي طلب لمرحلة جديدة", en: "When an application moves stage" } },
    { id: "invites", label: { ar: "دعوات الشركات", en: "Company invitations" }, line: { ar: "حين تدعوك حملة للتقديم", en: "When a campaign invites you to apply" } },
    { id: "alerts", label: { ar: "تنبيهات الوظائف", en: "Job alerts" }, line: { ar: "وظائف جديدة تطابق قيمتك", en: "New jobs that match your value" } },
  ],
  student: [
    { id: "logs", label: { ar: "تذكير السجل الأسبوعي", en: "Weekly log reminder" }, line: { ar: "قبل الموعد بيوم", en: "A day before it's due" } },
    { id: "stages", label: { ar: "مراحل طلباتي", en: "My application stages" }, line: { ar: "عند انتقال أي طلب لمرحلة جديدة", en: "When an application moves stage" } },
  ],
  company: [
    { id: "applicants", label: { ar: "متقدمون جدد", en: "New applicants" }, line: { ar: "ملخص كل صباح", en: "A summary every morning" } },
    { id: "review", label: { ar: "مراجعة الإعلانات", en: "Post reviews" }, line: { ar: "عند الموافقة على إعلان أو إعادته", en: "When a post is approved or sent back" } },
  ],
  university: [
    { id: "verify", label: { ar: "طلبات التوثيق", en: "Verification requests" }, line: { ar: "فور وصول طلب جديد", en: "As soon as a request arrives" } },
    { id: "partners", label: { ar: "طلبات الشراكة", en: "Partnership requests" }, line: { ar: "على حملات الأطروحات", en: "On thesis campaigns" } },
  ],
  faculty: [
    { id: "logs", label: { ar: "سجلات بانتظار الاعتماد", en: "Logs waiting for approval" }, line: { ar: "فور إرسال متدرب لسجله", en: "When a trainee sends a log" } },
    { id: "visits", label: { ar: "طلبات المواعيد", en: "Meeting requests" }, line: { ar: "حين يطلب متدرب موعداً", en: "When a trainee asks for a meeting" } },
  ],
  investor: [
    { id: "updates", label: { ar: "تحديثات المحفظة", en: "Portfolio updates" }, line: { ar: "عند نشر تحديث أو تقرير", en: "When an update or report is posted" } },
  ],
}

function Row({ label, line, children }: { label: string; line?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-16 items-center justify-between gap-4 px-5 py-3">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium">{label}</span>
        {line && <span className="text-sm text-muted-foreground">{line}</span>}
      </div>
      {children}
    </div>
  )
}

/** One settings page for every role, reached from the account menu. */
export function SettingsPage() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const { resolvedTheme, setTheme } = useTheme()
  const [confirm, setConfirm] = React.useState(false)
  if (!account) return null
  const prefs = (account.answers.notify as Prefs | undefined) ?? {}
  const on = (id: string) => prefs[id] ?? id !== "email"
  const toggle = (id: string, v: boolean) => updateAccount((a) => ({ answers: { ...a.answers, notify: { ...((a.answers.notify as Prefs) ?? {}), [id]: v } } }))
  const personal = account.role === "individual" || account.role === "student"
  const list = [...NOTIFY[account.role], ...NOTIFY.common]
  const viewers = (account.answers.showViews as boolean | undefined) ?? true
  // On by default for co-op students (PLATFORM-LOGIC "Privacy"); kept per account.
  const shareUni = (account.answers.shareWithUniversity as boolean | undefined) ?? true
  // Students and graduates can count their market value in their university's totals.
  const graduate = account.role === "individual" && !!(account.university || account.answers.university)
  const linkValue = (account.answers.linkValue as boolean | undefined) ?? account.role === "student"

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <Section title={tr({ ar: "التنبيهات", en: "Notifications" })}>
        <div className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {list.map((n) => (
            <Row key={n.id} label={tr(n.label)} line={tr(n.line)}>
              <Switch checked={on(n.id)} onCheckedChange={(v) => toggle(n.id, v)} aria-label={tr(n.label)} />
            </Row>
          ))}
        </div>
      </Section>

      <Section title={tr({ ar: "الخصوصية", en: "Privacy" })}>
        <div className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          {personal && (
            <Row label={tr({ ar: "من شاهد ملفي", en: "Who viewed my profile" })} line={tr({ ar: "تظهر لك الجهات التي فتحت ملفك، وتظهر زيارتك لهم", en: "See who opened your profile; your visits show to others too" })}>
              <Switch checked={viewers} onCheckedChange={(v) => updateAccount((a) => ({ answers: { ...a.answers, showViews: v } }))} aria-label={tr({ ar: "من شاهد ملفي", en: "Who viewed my profile" })} />
            </Row>
          )}
          {account.role === "student" && (
            <Row label={tr({ ar: "مشاركة جهة عملي مع جامعتي", en: "Share where I work with my university" })} line={tr({ ar: "مجاميع فقط، لحساب نسب التوظيف", en: "Totals only, for employment rates" })}>
              <Switch
                checked={shareUni}
                onCheckedChange={(v) => {
                  updateAccount((a) => ({ answers: { ...a.answers, shareWithUniversity: v } }))
                  toast(v ? tr({ ar: "تصل جامعتك جهة عملك ونشاطك كمجاميع فقط", en: "Your university gets where you work and your activity, as totals only" }) : tr({ ar: "أوقفت المشاركة. تبقى بيانات التدريب التعاوني لدى جامعتك.", en: "Sharing is off. Your co-op file stays with your university." }))
                }}
                aria-label={tr({ ar: "مشاركة جهة عملي مع جامعتي", en: "Share where I work with my university" })}
              />
            </Row>
          )}
          {(account.role === "student" || graduate) && (
            <Row label={tr({ ar: "اربط قيمتي السوقية بجامعتي", en: "Link my market value to my university" })} line={tr({ ar: "تُحسب في مجاميع جامعتك فقط، ولا يظهر اسمك أبداً. لا تظهر أي مجموعة أقل من 10 أشخاص.", en: "It counts in your university's totals only, never with your name. Groups under 10 people are never shown." })}>
              <Switch
                checked={linkValue}
                onCheckedChange={(v) => {
                  updateAccount((a) => ({ answers: { ...a.answers, linkValue: v } }))
                  toast(v ? tr({ ar: "رُبطت قيمتك بمجاميع جامعتك، دون اسمك", en: "Your value now counts in your university's totals, without your name" }) : tr({ ar: "أُلغي الربط. لن تدخل قيمتك في مجاميع جامعتك.", en: "Unlinked. Your value won't count in your university's totals." }))
                }}
                aria-label={tr({ ar: "اربط قيمتي السوقية بجامعتي", en: "Link my market value to my university" })}
              />
            </Row>
          )}
          <Row label={tr({ ar: "نسخة من بياناتي", en: "A copy of my data" })} line={tr({ ar: "ملف بكل ما تحفظه موك هب عنك", en: "A file with everything MockHub keeps about you" })}>
            <Button variant="outline" className="h-10 rounded-full px-4" onClick={() => toast(tr({ ar: "نجهز ملفك ونرسله إلى بريدك خلال ساعة", en: "We're preparing your file and will email it within an hour" }))}><Download className="size-4" /> {tr({ ar: "طلب", en: "Request" })}</Button>
          </Row>
        </div>
        <p className="px-2 text-xs leading-relaxed text-muted-foreground">{tr({ ar: "تُحفظ بياناتك ومحادثاتك داخل المملكة وفق نظام حماية البيانات الشخصية.", en: "Your data and conversations are kept in the Kingdom under the Personal Data Protection Law." })}</p>
      </Section>

      <Section title={tr({ ar: "الأمان", en: "Security" })}>
        <div className="flex flex-col divide-y overflow-hidden rounded-3xl border bg-card">
          <Row label={tr({ ar: "البريد الإلكتروني للدخول", en: "Sign-in email" })} line={account.email}><span /></Row>
          <div className="flex flex-col gap-1 px-5 py-3">
            <span className="font-medium">{tr({ ar: "الأجهزة المسجلة", en: "Signed-in devices" })}</span>
            <ul className="flex flex-col">
              <li className="flex min-h-12 items-center gap-3 text-sm"><Monitor className="size-4 text-muted-foreground" /> {tr({ ar: "هذا الجهاز · الخبر", en: "This device · Khobar" })} <span className="ms-auto text-xs text-muted-foreground">{tr({ ar: "الآن", en: "Now" })}</span></li>
              <li className="flex min-h-12 items-center gap-3 text-sm"><Smartphone className="size-4 text-muted-foreground" /> {tr({ ar: "آيفون · الدمام", en: "iPhone · Dammam" })} <span className="ms-auto text-xs text-muted-foreground">{tr({ ar: "أمس", en: "Yesterday" })}</span></li>
            </ul>
          </div>
          <Row label={tr({ ar: "الخروج من كل الأجهزة", en: "Sign out everywhere" })} line={tr({ ar: "يلزم الدخول من جديد على كل جهاز", en: "You'll sign in again on each device" })}>
            <Button variant="outline" className="h-10 rounded-full px-4 text-destructive hover:text-destructive" onClick={() => setConfirm(true)}><LogOut className="size-4" /> {tr({ ar: "خروج", en: "Sign out" })}</Button>
          </Row>
        </div>
      </Section>

      <Section title={tr({ ar: "التفضيلات", en: "Preferences" })}>
        <div className="flex flex-col gap-5 rounded-3xl border bg-card p-5">
          <div className="flex flex-col gap-2">
            <span className="font-medium">{tr({ ar: "اللغة", en: "Language" })}</span>
            <div role="radiogroup" className="flex gap-2">
              {(["ar", "en"] as const).map((l) => (
                <button key={l} type="button" role="radio" aria-checked={lang === l} lang={l} onClick={() => lang !== l && switchLang(l)} className={cn("h-11 min-w-28 rounded-full border px-4", lang === l ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>
                  {l === "ar" ? "العربية" : "English"}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium">{tr({ ar: "المظهر", en: "Appearance" })}</span>
            <div role="radiogroup" className="flex flex-wrap gap-2">
              {([
                { id: "light", icon: Sun, label: { ar: "فاتح", en: "Light" } },
                { id: "dark", icon: Moon, label: { ar: "داكن", en: "Dark" } },
              ] as const).map((o) => (
                <button key={o.id} type="button" role="radio" aria-checked={(resolvedTheme === "dark" ? "dark" : "light") === o.id} onClick={() => setTheme(o.id)} className={cn("flex h-11 items-center gap-2 rounded-full border px-4", (resolvedTheme === "dark" ? "dark" : "light") === o.id ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>
                  <o.icon className="size-4" /> {tr(o.label)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Confirm
        open={confirm}
        onOpenChange={setConfirm}
        title={tr({ ar: "الخروج من كل الأجهزة؟", en: "Sign out on every device?" })}
        description={tr({ ar: "ستخرج من هذا الجهاز أيضاً. تبقى بياناتك كما هي.", en: "You'll be signed out here too. Your data stays as it is." })}
        confirm={tr({ ar: "خروج من الكل", en: "Sign out everywhere" })}
        cancel={tr({ ar: "إلغاء", en: "Cancel" })}
        onConfirm={() => { signOut(); goToSite(siteUrl("hub", "/")) }}
      />
    </div>
  )
}
