import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import Link from "next/link"
import { Stat, StatGrid } from "@/components/portal/stat"
import { AdminHeader, EventList, loadAdmin } from "@/components/admin/parts"
import { INVESTORS, VERIFICATION_QUEUE, REQUESTS } from "@/lib/admin-data"
import { num } from "@/lib/i18n"
import { canSee } from "@/lib/data/admin-roles"
import { waitingCounts, type WaitingKey } from "@/lib/server/admin-queues"
import type { Txt } from "@/lib/i18n"
import { ChevronLeft, ChevronRight } from "lucide-react"

/** The queues staff start their day with, in the order they usually clear them. */
const WAITING: { key: WaitingKey; href: string; title: Txt; line: Txt }[] = [
  { key: "verification", href: "/verification", title: { ar: "طلبات توثيق", en: "Verification requests" }, line: { ar: "جامعات ومنشآت وأعضاء هيئة تدريس", en: "Universities, companies and faculty" } },
  { key: "moderation", href: "/moderation", title: { ar: "وظائف وبلاغات للمراجعة", en: "Jobs and reports to review" }, line: { ar: "إعلانات بانتظار النشر وبلاغات مفتوحة", en: "Posts awaiting review and open reports" } },
  { key: "message-reports", href: "/message-reports", title: { ar: "رسائل مُبلَّغ عنها", en: "Reported messages" }, line: { ar: "إزالة أو تنبيه أو رفض", en: "Remove, warn or dismiss" } },
  { key: "support", href: "/support", title: { ar: "محادثات دعم مفتوحة", en: "Open support chats" }, line: { ar: "من الأفراد والمنشآت والجامعات", en: "From people, companies and universities" } },
  { key: "investors", href: "/investors", title: { ar: "طلبات مستثمرين جديدة", en: "New investor requests" }, line: { ar: "حدد اجتماعاً أولاً", en: "Set a meeting first" } },
  { key: "consulting", href: "/consulting", title: { ar: "طلبات استشارة جديدة", en: "New consulting requests" }, line: { ar: "من قسم الاستشارات في الموقع الرئيسي", en: "From the consulting section on the hub" } },
]

export const metadata = { title: "نظرة عامة" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  const session = await guardSection("overview")
  if (!session) return <NotForRole lang={lang} />
  const { events, decisions } = await loadAdmin()
  const day = 86400000
  const latest = events[0]?.at ?? 0
  const signups = events.filter((e) => e.type === "signup" && e.at > latest - 7 * day).length
  const pending = VERIFICATION_QUEUE.filter((q) => !decisions[q.id]).length
  const meetings = INVESTORS.filter((i) => (decisions[i.key] ?? i.stage) === "request").length + events.filter((e) => e.type === "meeting_request").length
  const waiting = await waitingCounts(session.role, events, decisions)
  const queues = WAITING.filter((w) => waiting[w.key] !== undefined)
  const total = queues.reduce((n, w) => n + (waiting[w.key] ?? 0), 0)
  const Arrow = lang === "ar" ? ChevronLeft : ChevronRight
  const orders = REQUESTS.orders.filter((o) => o.state === "new").length + events.filter((e) => e.type === "stand_order" || e.type === "card_order").length
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "نظرة عامة", en: "Overview" }} line={{ ar: "ما وصل من المواقع العامة، وما ينتظر قرار الفريق.", en: "What arrived from the public sites, and what is waiting for the team." }} />
      {queues.length > 0 && (
        <section aria-labelledby="waiting-h" className="mb-8 flex flex-col gap-3">
          <h2 id="waiting-h" className="text-lg font-semibold">
            {tx(lang, { ar: "بانتظارك", en: "Waiting on you" })} <span className="font-normal text-muted-foreground">{num(lang, total)}</span>
          </h2>
          <ul className="grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 [&>li]:bg-card sm:[&>li:last-child:nth-child(odd)]:col-span-2">
            {queues.map((w) => {
              const n = waiting[w.key] ?? 0
              return (
                <li key={w.key}>
                  <Link href={w.href} className="flex min-h-16 items-center gap-4 px-5 py-3.5 transition-colors hover:bg-muted/60">
                    <span className={n ? "text-2xl font-semibold tabular" : "text-2xl font-semibold tabular text-muted-foreground"}>{num(lang, n)}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-medium">{tx(lang, w.title)}</span>
                      <span className="truncate text-sm text-muted-foreground">{n ? tx(lang, w.line) : tx(lang, { ar: "لا شيء ينتظر الآن", en: "Nothing waiting right now" })}</span>
                    </span>
                    <Arrow className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <StatGrid>
        <Stat label={tx(lang, { ar: "حسابات جديدة", en: "New accounts" })} value={num(lang, signups)} line={tx(lang, { ar: "آخر 7 أيام", en: "Last 7 days" })} />
        <Stat label={tx(lang, { ar: "بانتظار التوثيق", en: "Awaiting verification" })} value={num(lang, pending)} line={canSee(session.role, "verification") ? <Link href="/verification" className="underline underline-offset-4">{tx(lang, { ar: "افتح الطابور", en: "Open the queue" })}</Link> : tx(lang, { ar: "يتولاها مشرف التوثيق", en: "Handled by the moderators" })} />
        <Stat label={tx(lang, { ar: "طلبات اجتماع", en: "Meeting requests" })} value={num(lang, meetings)} line={tx(lang, { ar: "من صفحة المستثمرين", en: "From the investors page" })} />
        <Stat label={tx(lang, { ar: "طلبات سيرة", en: "Seerah orders" })} value={num(lang, orders)} line={tx(lang, { ar: "بطاقات وستاندات جديدة", en: "New cards and stands" })} />
      </StatGrid>
      {canSee(session.role, "events") && (
        <>
          <h2 className="mb-3 mt-8 text-lg font-semibold">{tx(lang, { ar: "آخر النشاط", en: "Latest activity" })}</h2>
          <EventList lang={lang} events={events.slice(0, 10)} />
        </>
      )}
    </>
  )
}
