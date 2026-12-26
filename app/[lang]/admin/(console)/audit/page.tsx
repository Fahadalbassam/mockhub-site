import Link from "next/link"
import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx, type Txt } from "@/lib/i18n"
import { AdminHeader, SimpleTable, formatTime } from "@/components/admin/parts"
import { listAudit } from "@/lib/server/events"
import { cn } from "@/lib/utils"

export const metadata = { title: "سجل التدقيق" }

const ACTIONS: Record<string, Txt> = {
  sign_in: { ar: "دخول", en: "Signed in" },
  viewed: { ar: "اطّلع على سجل خاص", en: "Viewed a private record" },
  approved: { ar: "موافقة", en: "Approved" },
  rejected: { ar: "رفض أو إعادة", en: "Rejected or sent back" },
  info_requested: { ar: "طلب معلومات", en: "Asked for more" },
  handled: { ar: "تمت المعالجة", en: "Marked handled" },
  dismissed: { ar: "رفض بلاغ", en: "Dismissed a report" },
  removed: { ar: "إزالة وظيفة", en: "Took a job down" },
  meeting: { ar: "حدد اجتماعاً", en: "Set a meeting" },
  outcome: { ar: "سجّل نتيجة اجتماع", en: "Recorded a meeting outcome" },
  verified: { ar: "وثّق مستثمراً", en: "Verified an investor" },
  invited: { ar: "أرسل دعوة", en: "Sent an invitation" },
  company_verified: { ar: "وثّق منشأة", en: "Verified a company" },
  company_info_requested: { ar: "طلب معلومات من منشأة", en: "Asked a company for more" },
  company_suspended: { ar: "أوقف منشأة", en: "Suspended a company" },
  company_active: { ar: "أعاد منشأة", en: "Restored a company" },
  add_domain: { ar: "أضاف نطاقاً", en: "Added a domain" },
  remove_domain: { ar: "أزال نطاقاً", en: "Removed a domain" },
  invite_admin: { ar: "دعا مسؤول جامعة", en: "Invited a university admin" },
  remove_admin: { ar: "أزال مسؤول جامعة", en: "Removed a university admin" },
  add_university: { ar: "أضاف جامعة", en: "Added a university" },
  market_sync: { ar: "مزامنة بيانات السوق", en: "Synced market data" },
  market_refresh: { ar: "تحديث بيانات السوق", en: "Refreshed market data" },
  market_upload: { ar: "رفع CSV لبيانات السوق", en: "Uploaded market data CSV" },
  viewed_as: { ar: "عرض الصفحة العامة كما يراها الزوار", en: "Viewed the public page as visitors see it" },
  support_reply: { ar: "رد على محادثة دعم", en: "Replied in a support chat" },
  support_note: { ar: "أضاف ملاحظة داخلية", en: "Added an internal note" },
  support_assign: { ar: "أسند محادثة دعم لنفسه", en: "Took a support chat" },
  support_unassign: { ar: "ألغى إسناد محادثة دعم", en: "Released a support chat" },
  support_solved: { ar: "علّم محادثة دعم محلولة", en: "Marked a support chat solved" },
  support_reopened: { ar: "أعاد فتح محادثة دعم", en: "Reopened a support chat" },
  message_removed: { ar: "أزال رسالة مُبلَّغاً عنها", en: "Removed a reported message" },
  sender_warned: { ar: "نبّه مرسل رسالة", en: "Warned a message sender" },
  message_report_dismissed: { ar: "رفض بلاغاً عن رسالة", en: "Dismissed a message report" },
  announcement_sent: { ar: "أرسل إعلاناً", en: "Sent an announcement" },
  announcement_scheduled: { ar: "جدول إعلاناً", en: "Scheduled an announcement" },
}

const VIEWS = ["viewed", "viewed_as"]

const label = (a: string): Txt => ACTIONS[a] ?? (a.startsWith("university_") ? { ar: `حالة جامعة: ${a.slice(11)}`, en: `University status: ${a.slice(11)}` } : { ar: a, en: a })

export default async function Page({ params, searchParams }: PageProps<"/[lang]/admin/audit">) {
  const lang = await langOf(params)
  if (!(await guardSection("audit"))) return <NotForRole lang={lang} />
  const kind = (await searchParams).kind
  const all = await listAudit()
  const items = kind === "views" ? all.filter((a) => VIEWS.includes(a.action)) : kind === "decisions" ? all.filter((a) => !VIEWS.includes(a.action) && a.action !== "sign_in") : all
  const chip = (k: string | undefined, text: Txt) => (
    <Link href={k ? `/audit?kind=${k}` : "/audit"} aria-current={kind === k ? "page" : undefined} className={cn("flex h-10 items-center rounded-full border px-3.5 text-sm", kind === k ? "border-foreground bg-foreground text-background" : "hover:bg-muted")}>{tx(lang, text)}</Link>
  )
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "سجل التدقيق", en: "Audit log" }} line={{ ar: "كل دخول، وكل قرار، وكل اطلاع على سجل خاص يقوم به الفريق.", en: "Every sign-in, every decision and every private record the team opens." }} />
      <nav aria-label={tx(lang, { ar: "النوع", en: "Kind" })} className="mb-4 flex flex-wrap gap-1.5">
        {chip(undefined, { ar: "الكل", en: "All" })}
        {chip("decisions", { ar: "القرارات", en: "Decisions" })}
        {chip("views", { ar: "الاطلاع", en: "Views" })}
      </nav>
      {items.length === 0 ? (
        <p className="rounded-3xl border border-dashed p-8 text-center text-muted-foreground">{tx(lang, { ar: "لا شيء مسجل هنا بعد.", en: "Nothing recorded here yet." })}</p>
      ) : (
        <SimpleTable head={[tx(lang, { ar: "الوقت", en: "Time" }), tx(lang, { ar: "الموظف", en: "Staff" }), tx(lang, { ar: "الإجراء", en: "Action" }), tx(lang, { ar: "العنصر", en: "Item" })]} rows={items.map((a) => [formatTime(lang, a.at), <span key="a" dir="ltr">{a.actor}</span>, tx(lang, label(a.action)), <span key="t" dir="ltr">{a.target}</span>])} />
      )}
    </>
  )
}
