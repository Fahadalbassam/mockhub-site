import { guardSection } from "@/lib/server/admin-guard"
import { NotForRole } from "@/components/admin/not-for-role"
import { langOf } from "@/lib/page"
import { tx, type Txt } from "@/lib/i18n"
import { AdminHeader, DecisionButtons, formatTime, loadAdmin } from "@/components/admin/parts"
import { RecordSheet, type RecordRow } from "@/components/admin/record-sheet"
import { INVESTORS, INVESTOR_STAGES, type InvestorStage } from "@/lib/admin-data"
import type { StoredEvent } from "@/lib/server/events"
import { investorKeyOf } from "@/lib/server/admin-queues"

export const metadata = { title: "المستثمرون" }

const ORDER: InvestorStage[] = ["request", "meeting", "outcome", "verified", "invited"]
const NEXT: Partial<Record<InvestorStage, { value: string; label: Txt }>> = {
  request: { value: "meeting", label: { ar: "حدد اجتماعاً", en: "Set a meeting" } },
  meeting: { value: "outcome", label: { ar: "سجّل النتيجة", en: "Record outcome" } },
  outcome: { value: "verified", label: { ar: "وثّق كمستثمر", en: "Verify as investor" } },
  verified: { value: "invited", label: { ar: "أرسل الدعوة", en: "Send invitation" } },
}
const INTERESTS: Record<string, Txt> = {
  group: { ar: "مجموعة موك هب", en: "MockHub Group" },
  jobs: { ar: "وظائف موك هب", en: "MockHub Jobs" },
  seerah: { ar: "سيرة موك هب", en: "MockHub Seerah" },
  incubator: { ar: "الحاضنة", en: "Incubator" },
  rihlati: { ar: "رحلاتي", en: "Rihlati" },
}
const MODES: Record<string, Txt> = { video: { ar: "اجتماع مرئي", en: "Video meeting" }, office: { ar: "في مكتب موك هب بالرياض", en: "At MockHub's Riyadh office" } }

type Card = { key: string; name: Txt; firm: Txt; stage: InvestorStage; interest: Txt; when: Txt; email?: string; rows: RecordRow[]; live?: boolean }

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined)
const same = (s: string): Txt => ({ ar: s, en: s })
const join = (list: Txt[]): Txt => ({ ar: list.map((x) => x.ar).join("، "), en: list.map((x) => x.en).join(", ") })

/** Meeting requests from the hub's booking form enter the pipeline at "meeting request". */
function liveCards(events: StoredEvent[], known: Set<string>): Card[] {
  const cards: Card[] = []
  for (const e of [...events].filter((x) => x.type === "meeting_request").sort((a, b) => b.at - a.at)) {
    const d = e.data
    const key = investorKeyOf(e)
    const email = key.startsWith("investor:m-") ? undefined : key.slice("investor:".length)
    if (known.has(key)) continue
    known.add(key)
    const firm = str(d.org) ?? str(d.firm)
    const name = str(d.name)
    const interests = (Array.isArray(d.interest) ? d.interest : [d.interest]).map(String).filter((i) => INTERESTS[i]).map((i) => INTERESTS[i])
    const interest = interests.length ? join(interests) : { ar: "لم يُحدد", en: "Not given" }
    const at = { ar: formatTime("ar", e.at), en: formatTime("en", e.at) }
    const slot = [str(d.day), str(d.time)].filter(Boolean).join(" · ")
    cards.push({
      key, live: true, email,
      name: name ? same(name) : firm ? same(firm) : { ar: "طلب من صفحة المستثمرين", en: "Request from the investors page" },
      firm: firm ? same(firm) : { ar: "دون جهة", en: "No firm given" },
      stage: "request",
      interest,
      when: { ar: `وصل ${at.ar}`, en: `Arrived ${at.en}` },
      rows: [
        { k: { ar: "الاسم", en: "Name" }, v: name ?? "—" },
        { k: { ar: "البريد", en: "Email" }, v: email ?? "—", ltr: true },
        { k: { ar: "الجوال", en: "Mobile" }, v: str(d.phone) ?? "—", ltr: true },
        { k: { ar: "الجهة الاستثمارية", en: "Firm" }, v: firm ?? "—" },
        { k: { ar: "الاهتمام", en: "Interest" }, v: interest },
        { k: { ar: "الطريقة", en: "Format" }, v: MODES[str(d.mode) ?? ""] ?? "—" },
        { k: { ar: "الموعد المطلوب", en: "Requested time" }, v: slot || "—", ltr: true },
        { k: { ar: "وصل", en: "Arrived" }, v: at },
      ],
    })
  }
  return cards
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  if (!(await guardSection("investors"))) return <NotForRole lang={lang} />
  const { decisions, events } = await loadAdmin()
  const seed: Card[] = INVESTORS.map((i) => {
    const email = i.key.slice("investor:".length)
    return {
      ...i, email,
      rows: [
        { k: { ar: "الاسم", en: "Name" }, v: i.name },
        { k: { ar: "البريد", en: "Email" }, v: email, ltr: true },
        { k: { ar: "الجهة الاستثمارية", en: "Firm" }, v: i.firm },
        { k: { ar: "الاهتمام", en: "Interest" }, v: i.interest },
        { k: { ar: "آخر خطوة", en: "Last step" }, v: i.when },
      ],
    }
  })
  const known = new Set(seed.map((s) => s.key))
  const list = [...liveCards(events, known), ...seed].map((i) => ({ ...i, stage: (decisions[i.key] as InvestorStage | undefined) && ORDER.includes(decisions[i.key] as InvestorStage) ? (decisions[i.key] as InvestorStage) : i.stage }))
  return (
    <>
      <AdminHeader lang={lang} title={{ ar: "مسار المستثمرين", en: "Investor pipeline" }} line={{ ar: "اجتماع أولاً. فقط من يُوثَّق كمستثمر فعلي يُدعى إلى مساحة المستثمر. فتح سجل أي مستثمر يُسجّل في سجل التدقيق.", en: "Meeting first. Only those verified as investing are invited to the investor space. Opening any investor's record is written to the audit log." }} />
      <div className="flex gap-3 overflow-x-auto pb-3">
        {ORDER.map((s) => (
          <section key={s} className="flex w-72 shrink-0 flex-col gap-2.5 rounded-3xl bg-muted/60 p-3">
            <h2 className="px-1.5 pt-1 font-semibold">{tx(lang, INVESTOR_STAGES[s])} <span className="font-normal text-muted-foreground">{list.filter((i) => i.stage === s).length}</span></h2>
            {list.filter((i) => i.stage === s).map((i) => (
              <article key={i.key} className="flex flex-col gap-2 rounded-2xl border bg-card p-3.5">
                <span className="font-medium">{tx(lang, i.name)}</span>
                <span className="text-sm text-muted-foreground">{tx(lang, i.firm)} · {tx(lang, i.interest)}</span>
                <span className="text-xs text-muted-foreground">{tx(lang, i.when)}{i.live && ` · ${tx(lang, { ar: "من الموقع", en: "from the site" })}`}</span>
                <div className="flex flex-wrap items-center gap-1">
                  {NEXT[s] && (s !== "verified" || i.email) && <DecisionButtons lang={lang} k={i.key} options={[{ ...NEXT[s]!, primary: true }]} />}
                  <RecordSheet target={i.key} title={i.name} description={i.firm} rows={i.rows} />
                </div>
                {s === "verified" && !i.email && <span className="text-xs text-muted-foreground">{tx(lang, { ar: "لا بريد في الطلب، فلا تُرسل دعوة حتى يُضاف.", en: "The request has no email, so no invitation can be sent until one is added." })}</span>}
              </article>
            ))}
          </section>
        ))}
      </div>
    </>
  )
}
