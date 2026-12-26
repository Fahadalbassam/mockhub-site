"use client"

import { HomeTabs } from "@/components/feed/home-tabs"
import * as React from "react"
import { toast } from "@/lib/toast"
import { BadgeCheck, ClipboardList, Download, FileSearch, Handshake, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SelectField } from "@/components/ui/select-field"
import { Stat, StatGrid } from "@/components/portal/stat"
import { WelcomeChecklist } from "@/components/portal/welcome-checklist"
import { WorkspaceStatus } from "@/components/portal/workspace-status"
import { YourUniversityOnMockHub } from "@/components/university/on-platform"
import { ActionList, type ActionItem } from "@/components/university/action-list"
import { useThesisCampaigns } from "@/components/university/campus-store"
import { usePartnershipRequests } from "@/components/research/research-data"
import { STUDENTS, UNI_TRAINEES } from "@/lib/data/org-extra"
import { AreaTrend, BarsChart } from "@/components/charts/lazy"
import { useLang, useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import {
  CITY_LABELS, companyById, guardSmall, MIN_GROUP, PERIODS, periodData, SALARY_BANDS, SECTOR_LABELS, SKILL_LABELS, universityById, VERIFICATIONS, VISION_2030_TARGET, type Period,
} from "@/lib/data"
import { num, sar, type Txt } from "@/lib/i18n"

const SOURCE = { ar: "المصدر: نشاط التوظيف على المنصة واستبيانات الخريجين بعد 3 و12 شهراً · آخر تحديث 6 ديسمبر 2026", en: "Source: hiring on the platform and graduate check-ins at 3 and 12 months · last updated 6 Dec 2026" }

type Row = { label: string; n: number; highlight?: boolean }
type Tab = "trend" | "employers" | "sectors" | "skills" | "salary" | "geo"

/** A calm line under a chart when small groups were held back. */
function HeldNote({ held, merged }: { held: number; merged: boolean }) {
  const tr = useT()
  if (!held) return null
  return (
    <p className="mt-3 text-xs text-muted-foreground">
      {merged
        ? tr({ ar: `دُمجت ${held} مجموعات صغيرة في «أخرى»: وراء كل منها أقل من ${MIN_GROUP} أشخاص.`, en: `${held} small groups are merged into "Other": each has fewer than ${MIN_GROUP} people behind it.` })
        : tr({ ar: `لا تظهر ${held === 1 ? "مجموعة واحدة" : `${held} مجموعات`} لأن وراءها أقل من ${MIN_GROUP} أشخاص.`, en: `${held === 1 ? "One group is" : `${held} groups are`} not shown because fewer than ${MIN_GROUP} people are behind it.` })}
    </p>
  )
}

/** What waits for the office: verifications, campaigns to review, partnership requests, co-op placements. */
function useOfficeActions(): ActionItem[] {
  const tr = useT()
  const lang = useLang()
  const verifs = VERIFICATIONS.filter((v) => v.state === "requested")
  const review = useThesisCampaigns().filter((c) => c.state === "review")
  const requests = usePartnershipRequests("iau").rows.filter((r) => r.state === "sent" || r.state === "review")
  const unplaced = STUDENTS.filter((s) => s.status === "student" && (s.coop === "next" || s.coop === "none"))
  const logs = UNI_TRAINEES.reduce((n, t) => n + t.logsWaiting, 0)
  const n = (v: number) => num(lang, v)
  return [
    {
      id: "verify", icon: BadgeCheck, count: verifs.length, href: "/university/verifications",
      title: tr({ ar: `${n(verifs.length)} طلبات توثيق شهادات`, en: `${verifs.length} credential ${verifs.length === 1 ? "request" : "requests"} to verify` }),
      line: tr({ ar: `من ${verifs.slice(0, 2).map((v) => v.requester.ar).join(" و")}`, en: `From ${verifs.slice(0, 2).map((v) => v.requester.en).join(" and ")}` }),
      flag: verifs.some((v) => v.days === 0) ? { label: tr({ ar: "وصلت اليوم", en: "New today" }), tone: "sand" } : undefined,
    },
    {
      id: "requests", icon: Handshake, count: requests.length, href: "/university/campaigns",
      title: tr({ ar: `${n(requests.length)} طلبات شراكة على أبحاثكم`, en: `${requests.length} partnership ${requests.length === 1 ? "request" : "requests"} on your research` }),
      line: tr({ ar: "رعاية وترخيص وتجارب ميدانية من شركات ومستثمرين", en: "Sponsorship, licensing and field trials from companies and investors" }),
    },
    {
      id: "coop", icon: ClipboardList, count: unplaced.length, href: "/university/coop",
      title: tr({ ar: `${n(unplaced.length)} طلاب بلا جهة تدريب تعاوني`, en: `${unplaced.length} ${unplaced.length === 1 ? "student" : "students"} not placed for co-op` }),
      line: tr({ ar: `يبدؤون الفصل القادم · و${n(logs)} سجلات أسبوعية لدى المشرفين`, en: `Starting next term · and ${logs} weekly logs with supervisors` }),
    },
    {
      id: "review", icon: FileSearch, count: review.length, href: "/university/campaigns",
      title: tr({ ar: `${n(review.length)} حملات أطروحات بانتظار مراجعتكم`, en: `${review.length} thesis ${review.length === 1 ? "campaign" : "campaigns"} waiting for your review` }),
      line: tr({ ar: "أرسلها أعضاء هيئة التدريس، ولا تُنشر قبل اعتمادكم", en: "Sent by faculty; nothing goes live until you approve it" }),
    },
  ]
}

export function UniversityDashboard() {
  const tr = useT()
  const lang = useLang()
  const account = useAccount()
  const uni = universityById(account?.university ?? "iau") ?? universityById("iau")!
  const [period, setPeriod] = React.useState<Period>("2026")
  const [tab, setTab] = React.useState<Tab>("trend")
  const P = React.useMemo(() => periodData(period), [period])
  const actions = useOfficeActions()
  const gap = VISION_2030_TARGET - P.rate
  const inFieldPct = Math.round((P.inField / P.employed) * 100)
  const enough = P.tracked >= MIN_GROUP
  const salaryOk = P.salaryShared >= MIN_GROUP

  const rows = (list: { k: string; n: number }[], label: (k: string) => string, other?: Txt) => {
    const g = guardSmall<Row>(list.map((r) => ({ label: label(r.k), n: r.n })), other ? (n) => ({ label: tr(other), n }) : undefined)
    return { ...g, data: g.rows.map((r, i) => ({ label: r.label, value: r.n, highlight: i === 0 })) }
  }
  const employers = rows(P.employers, (k) => tr(companyById(k).name))
  const sectors = rows(P.sectors, (k) => tr(SECTOR_LABELS[k]), { ar: "قطاعات أخرى", en: "Other sectors" })
  const skills = rows(P.skills, (k) => tr(SKILL_LABELS[k]))
  const cities = rows(P.cities, (k) => tr(CITY_LABELS[k]), { ar: "مدن أخرى", en: "Other cities" })
  const bands = guardSmall(P.salaryBands.map((n, i) => ({ label: tr(SALARY_BANDS[i]), n })))
  const geoTotal = cities.rows.reduce((n, r) => n + r.n, 0)
  const empTotal = P.employers.reduce((n, r) => n + r.n, 0)
  const sectorTotal = sectors.rows.reduce((n, r) => n + r.n, 0)
  const topTwo = employers.rows.slice(0, 2)
  const topTwoShare = empTotal ? Math.round(((topTwo[0]?.n ?? 0) + (topTwo[1]?.n ?? 0)) / empTotal * 100) : 0
  const topBand = bands.rows.reduce((a, b) => (b.n > a.n ? b : a), bands.rows[0])
  const periodLabel = tr(PERIODS.find((p) => p.id === period)!.label)
  const share = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0)

  const meaning: Record<Tab, string> = {
    trend: gap > 0
      ? tr({ ar: `${periodLabel}: تبعد الجامعة ${gap} نقطة عن مستهدف رؤية 2030 للتوظيف (${VISION_2030_TARGET}%). أكبر فرصة في أقسام الإدارة: الموارد البشرية 63% مقابل 81% في علوم الحاسب.`, en: `${periodLabel}: the university is ${gap} points from the Vision 2030 employment target (${VISION_2030_TARGET}%). The biggest opportunity is in business: HR at 63% against 81% in Computer Science.` })
      : tr({ ar: `${periodLabel}: بلغت الجامعة مستهدف رؤية 2030 للتوظيف.`, en: `${periodLabel}: the university has reached the Vision 2030 employment target.` }),
    employers: topTwo.length === 2
      ? tr({ ar: `${topTwo[0].label} و${topTwo[1].label} وظّفتا ${topTwoShare}% ممن توظفوا عبر المنصة؛ شراكة تدريب تعاوني مع جهة ثالثة تقلل الاعتماد عليهما.`, en: `${topTwo[0].label} and ${topTwo[1].label} hired ${topTwoShare}% of those hired through the platform; a co-op partnership with a third employer would spread that.` })
      : tr({ ar: "الجهات التي وظّفت خريجيكم عبر المنصة.", en: "The employers that hired your graduates through the platform." }),
    sectors: sectors.rows[0]
      ? tr({ ar: `${share(sectors.rows[0].n, sectorTotal)}% من الخريجين العاملين في قطاع ${sectors.rows[0].label}. تنويع شراكات التدريب يفتح لهم قطاعات أكثر.`, en: `${share(sectors.rows[0].n, sectorTotal)}% of employed graduates work in ${sectors.rows[0].label}. More varied co-op partners open more sectors to them.` })
      : "",
    skills: skills.rows[0]
      ? tr({ ar: `«${skills.rows[0].label}» أكثر مهارة طلبتها وظائف خريجيكم. تأكدوا أنها في خطط الأقسام، وانشروا أي مقرر جديد في التحديثات.`, en: `"${skills.rows[0].label}" is the skill your graduates' jobs asked for most. Check it is in department plans, and publish any new course in Updates.` })
      : "",
    salary: salaryOk && topBand
      ? tr({ ar: `أكثر الخريجين يبدؤون في شريحة ${topBand.label}، والوسيط ${sar("ar", P.salaryMedian)} شهرياً. لا يرى أحد راتب خريج بعينه.`, en: `Most graduates start in the ${topBand.label} band, with a median of ${sar("en", P.salaryMedian)} a month. Nobody sees any one graduate's salary.` })
      : tr({ ar: `تظهر الشرائح حين يشارك ${MIN_GROUP} خريجين رواتبهم على الأقل.`, en: `Bands show once at least ${MIN_GROUP} graduates share their salary.` }),
    geo: cities.rows[0]
      ? tr({ ar: `${share(cities.rows[0].n, geoTotal)}% من خريجيكم يعملون في ${cities.rows[0].label}. الشراكات خارجها تفيد من لا يريد الانتقال.`, en: `${share(cities.rows[0].n, geoTotal)}% of your graduates work in ${cities.rows[0].label}. Partners outside it help those who'd rather not move.` })
      : "",
  }

  const tabs: { id: Tab; label: Txt }[] = [
    { id: "trend", label: { ar: "مقابل رؤية 2030", en: "Vs Vision 2030" } },
    { id: "employers", label: { ar: "الجهات", en: "Employers" } },
    { id: "sectors", label: { ar: "القطاعات", en: "Sectors" } },
    { id: "skills", label: { ar: "المهارات المطلوبة", en: "Skills in demand" } },
    { id: "salary", label: { ar: "رواتب البداية", en: "Starting salaries" } },
    { id: "geo", label: { ar: "أين يعملون", en: "Where they work" } },
  ]
  const unit = tr({ ar: "خريجاً", en: "graduates" })

  return (
    <div className="flex flex-col gap-8">
      <WorkspaceStatus />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-2xl font-semibold leading-tight md:text-[1.75rem]">{tr(uni.name)}</h1>
          <p className="text-muted-foreground">{tr({ ar: "كيف يؤدي خريجوكم مقابل رؤية 2030، وما ينتظر قراركم.", en: "How your graduates are doing against Vision 2030, and what's waiting for you." })}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <SelectField value={period} onValueChange={(v) => setPeriod(v as Period)} className="w-auto min-w-40" aria-label={tr({ ar: "الفترة", en: "Period" })} options={PERIODS.map((p) => ({ value: p.id, label: tr(p.label) }))} />
          <Button variant="outline" className="h-11 rounded-full" onClick={() => toast(tr({ ar: `جُهّز تقرير ${periodLabel} بصيغة PDF للتنزيل`, en: `${periodLabel} PDF report ready to download` }))}><Download className="size-4" /> {tr({ ar: "تصدير", en: "Export" })}</Button>
        </div>
      </div>
      <HomeTabs base="/university" className="-mt-2" />

      <WelcomeChecklist />

      <ActionList items={actions} title={{ ar: "ينتظر قراركم", en: "Waiting for you" }} empty={{ ar: "لا شيء ينتظركم الآن. تصلكم الطلبات الجديدة في التنبيهات.", en: "Nothing is waiting for you. New requests arrive in your notifications." }} />

      <section aria-label={tr({ ar: "الأرقام الرئيسية", en: "Headline figures" })} className="flex flex-col gap-3">
        {enough ? (
          <StatGrid>
            <Stat label={tr({ ar: "نسبة التوظيف", en: "Employment rate" })} value={`${P.rate}%`} line={tr({ ar: `${P.rate >= P.prevRate ? "ارتفعت" : "انخفضت"} ${Math.abs(P.rate - P.prevRate)} نقاط ${P.prevLabel.ar} · المستهدف ${VISION_2030_TARGET}%`, en: `${P.rate >= P.prevRate ? "Up" : "Down"} ${Math.abs(P.rate - P.prevRate)} points ${P.prevLabel.en} · target ${VISION_2030_TARGET}%` })} />
            <Stat label={tr({ ar: "في مجال التخصص", en: "Working in their field" })} value={`${inFieldPct}%`} line={tr({ ar: "من الموظفين يعملون فيما درسوه", en: "of employed graduates work in what they studied" })} />
            <Stat
              label={tr({ ar: "راتب البداية", en: "Starting salary" })}
              value={salaryOk ? sar(lang, P.salaryMedian) : "—"}
              line={salaryOk ? tr({ ar: `الوسيط الشهري، من ${num(lang, P.salaryShared)} خريجاً شاركوه`, en: `Monthly median, from ${P.salaryShared.toLocaleString("en")} graduates who shared it` }) : tr({ ar: `يظهر حين يشاركه ${MIN_GROUP} خريجين على الأقل`, en: `Shows once at least ${MIN_GROUP} graduates share it` })}
            />
            <Stat label={tr({ ar: "مدة الحصول على عمل", en: "Time to a job" })} value={lang === "ar" ? `${P.monthsToJob} أشهر` : `${P.monthsToJob} months`} line={tr({ ar: "من التخرج حتى أول وظيفة", en: "From graduation to the first job" })} />
          </StatGrid>
        ) : (
          <p className="rounded-3xl border border-dashed p-6 text-muted-foreground">{tr({ ar: `تظهر الأرقام حين يكون وراءها ${MIN_GROUP} خريجين أو أكثر.`, en: `Figures show once at least ${MIN_GROUP} graduates are behind them.` })}</p>
        )}
        <p className="text-xs text-muted-foreground">{tr(SOURCE)}</p>
      </section>

      <section aria-label={tr({ ar: "أين يعمل خريجوكم", en: "Where your graduates work" })} className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 rounded-3xl border bg-card p-5 md:p-6">
          <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
            <TabsList className="mb-5 w-full justify-start scroll-strip">
              {tabs.map((t) => <TabsTrigger key={t.id} value={t.id}>{tr(t.label)}</TabsTrigger>)}
            </TabsList>
            <TabsContent value="trend">
              <AreaTrend data={P.trend.map((q) => ({ label: tr(q.q), value: q.rate }))} target={VISION_2030_TARGET} targetLabel={tr({ ar: "مستهدف 2030", en: "2030 target" })} />
              <p className="mt-3 text-sm text-muted-foreground">{tr({ ar: "نسبة التوظيف في الجامعة كل ربع سنة.", en: "The university's employment rate each quarter." })}</p>
            </TabsContent>
            <TabsContent value="employers">
              <BarsChart horizontal unit={unit} data={employers.data} />
              <p className="mt-3 text-sm text-muted-foreground">{tr({ ar: "الخريجون الذين وظّفتهم كل جهة عبر المنصة.", en: "Graduates each employer hired through the platform." })}</p>
              <HeldNote held={employers.held} merged={employers.merged} />
            </TabsContent>
            <TabsContent value="sectors">
              <BarsChart horizontal unit={unit} data={sectors.data} />
              <p className="mt-3 text-sm text-muted-foreground">{tr({ ar: "قطاع جهة العمل لكل خريج موظف، من المنصة واستبيانات الخريجين.", en: "The employer's sector for each employed graduate, from the platform and check-ins." })}</p>
              <HeldNote held={sectors.held} merged={sectors.merged} />
            </TabsContent>
            <TabsContent value="skills">
              <BarsChart horizontal unit={unit} data={skills.data} />
              <p className="mt-3 text-sm text-muted-foreground">{tr({ ar: "عدد الخريجين الذين طلبت وظائفهم هذه المهارة، من بيانات السوق لدى فريق موك هب.", en: "Graduates whose jobs asked for the skill, from MockHub's market data." })}</p>
              <HeldNote held={skills.held} merged={skills.merged} />
            </TabsContent>
            <TabsContent value="salary">
              <BarsChart unit={unit} data={bands.rows.map((b) => ({ label: b.label, value: b.n, highlight: b === topBand }))} />
              <p className="mt-3 text-sm text-muted-foreground">{tr({ ar: `راتب البداية الشهري بالريال، من ${num(lang, P.salaryShared)} خريجاً اختاروا مشاركته.`, en: `Monthly starting salary in SAR, from ${P.salaryShared.toLocaleString("en")} graduates who chose to share it.` })}</p>
              <HeldNote held={bands.held} merged={false} />
            </TabsContent>
            <TabsContent value="geo">
              <BarsChart unit="%" data={cities.rows.map((r, i) => ({ label: r.label, value: share(r.n, geoTotal), highlight: i === 0 }))} />
              <HeldNote held={cities.held} merged={cities.merged} />
            </TabsContent>
          </Tabs>
        </div>
        <aside className="flex flex-col gap-3 rounded-3xl bg-paper-muted p-6" aria-live="polite">
          <span className="flex items-center gap-2 font-semibold"><Info className="size-4" aria-hidden /> {tr({ ar: "ماذا يعني هذا؟", en: "What this means" })}</span>
          <p className="leading-relaxed text-ink-soft">{meaning[tab]}</p>
          <p className="mt-auto pt-2 text-xs leading-relaxed text-muted-foreground">
            {tr({ ar: `لا يظهر رقم إلا إذا كان وراءه ${MIN_GROUP} أشخاص أو أكثر، والجامعة ترى مجاميعها فقط. خريجون مرتبطون بالمنصة في هذه الفترة: ${num(lang, P.tracked)}.`, en: `No figure shows unless at least ${MIN_GROUP} people are behind it, and the university sees its own totals only. Graduates linked in this period: ${P.tracked.toLocaleString("en")}.` })}
          </p>
        </aside>
      </section>

      <YourUniversityOnMockHub />
    </div>
  )
}
