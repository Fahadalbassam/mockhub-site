import { JobsMark } from "@/components/brand/logos"
import { num, tx, type Lang, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/*
 * «سجل واحد، ثلاث شاشات»: one co-op rating, written once, seen three ways.
 * The company, the university and the student each see their own slice.
 */

const Hex = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 54 54" className={cn("shrink-0", className)} aria-hidden>
    <polygon points="27,3 48,15 48,39 27,51 6,39 6,15" fill="#3A4560" />
    <path d="M19 27h16M27 19v16" stroke="#F5F2EC" strokeWidth="4" strokeLinecap="round" />
  </svg>
)
const Dots = ({ n }: { n: number }) => (
  <span className="flex gap-1" aria-label={`${n}/5`}>
    {[1, 2, 3, 4, 5].map((k) => <span key={k} className={cn("size-2 rounded-full", k <= n ? "bg-foreground" : "bg-muted")} />)}
  </span>
)

function Window({ lang, url, nav, active, children }: { lang: Lang; url: string; nav: Txt[]; active: number; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border bg-background shadow-[0_1px_0_var(--border)]">
      <div className="flex h-8 shrink-0 items-center gap-3 border-b bg-muted px-3">
        <span className="flex gap-1.5" aria-hidden>{[0, 1, 2].map((k) => <span key={k} className="size-2 rounded-full bg-sand" />)}</span>
        <span dir="ltr" className="h-5 flex-1 truncate rounded-full bg-card px-3 text-center text-[0.7rem] leading-5 text-muted-foreground">/{url}</span>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="hidden w-36 shrink-0 flex-col gap-1 border-e bg-card p-3 sm:flex">
          <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold"><JobsMark className="size-4" />{tx(lang, { ar: "وظائف موك هب", en: "MockHub Jobs" })}</span>
          {nav.map((n, i) => <span key={n.en} className={cn("rounded-lg px-2 py-1.5 text-xs", i === active ? "bg-sand-soft font-semibold" : "text-ink-soft")}>{tx(lang, n)}</span>)}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">{children}</div>
      </div>
    </div>
  )
}

function Table({ lang, head, rows, cols }: { lang: Lang; head: Txt[]; rows: { cells: React.ReactNode[]; hi?: boolean }[]; cols: string }) {
  return (
    <div className="flex flex-col gap-0.5 text-[0.8125rem]">
      <div className="grid gap-2 px-2.5 text-[0.7rem] text-muted-foreground" style={{ gridTemplateColumns: cols }}>{head.map((h) => <span key={h.en}>{tx(lang, h)}</span>)}</div>
      {rows.map((r, i) => (
        <div key={i} className={cn("grid items-center gap-2 rounded-xl px-2.5 py-2", r.hi && "bg-sand-soft/60 ring-1 ring-foreground")} style={{ gridTemplateColumns: cols }}>
          {r.cells.map((c, k) => <span key={k} className={cn("min-w-0", k > 0 && "tabular")}>{c}</span>)}
        </div>
      ))}
    </div>
  )
}

export function ThreeViews({ lang, className }: { lang: Lang; className?: string }) {
  const L = (ar: string, en: string) => (lang === "ar" ? ar : en)
  const n = (v: number) => num(lang, v)
  const pill = (t: string, green = false) => <span className={cn("inline-flex h-5 items-center rounded-full px-2 text-[0.7rem]", green ? "bg-success-soft text-success" : "bg-sand-soft text-ink-soft")}>{t}</span>
  const sub = (t: string) => <span className="block truncate text-[0.7rem] text-ink-soft">{t}</span>
  const head = (k: string, h: string) => <div><span className="text-xs text-muted-foreground">{k}</span><p className="font-semibold">{h}</p></div>
  const label = (a: Txt, b: Txt) => <p className="mb-2 flex flex-wrap items-baseline gap-x-2"><b className="font-semibold">{tx(lang, a)}</b><span className="text-sm text-muted-foreground">{tx(lang, b)}</span></p>

  const company = (
    <Window lang={lang} url="company/talent/universities" active={3} nav={[{ ar: "الرئيسية", en: "Home" }, { ar: "المتقدمون", en: "Applicants" }, { ar: "المتدربون", en: "Trainees" }, { ar: "الجامعات", en: "Universities" }, { ar: "الرسائل", en: "Messages" }]}>
      {head(L("نماء الرقمية · بوابة الشركة", "Namaa Digital · company portal"), L("من أين يأتي متدربونا", "Where our trainees come from"))}
      <Table lang={lang} cols="minmax(0,1.6fr) 3rem 4.5rem 2.5rem" head={[{ ar: "الجامعة", en: "University" }, { ar: "متدربون", en: "Trainees" }, { ar: "التقييم", en: "Rating" }, { ar: "عُيّنوا", en: "Hired" }]} rows={[
        { hi: true, cells: [<>{L("جامعة الإمام عبدالرحمن", "Imam Abdulrahman University")}{sub(L("منهم حصة النعيم · نظم المعلومات", "Incl. Hessa Alnaim · Information systems"))}</>, n(6), <Dots key="d" n={4} />, n(2)] },
        { cells: [L("جامعة الملك فهد للبترول", "KFUPM"), n(4), <Dots key="d" n={4} />, n(2)] },
        { cells: [L("جامعة الملك فيصل", "King Faisal University"), n(3), <Dots key="d" n={4} />, n(1)] },
        { cells: [L("جامعة الملك سعود", "King Saud University"), n(2), <Dots key="d" n={3} />, n(0)] },
      ]} />
      <p className="rounded-xl bg-sand-soft p-3 text-[0.8125rem] leading-relaxed"><b className="font-semibold">{L("ماذا يعني هذا؟", "What does this mean?")}</b> {L("متدربو الإمام عبدالرحمن الأقوى في التقارير، والأضعف في نمذجة البيانات. يمكنك عرض مشروع تطبيقي على القسم.", "Imam Abdulrahman trainees are strongest in reports and weakest in data modelling. You can offer the department an applied project.")}</p>
    </Window>
  )
  const uni = (
    <Window lang={lang} url="university/outcomes/employers" active={1} nav={[{ ar: "الرئيسية", en: "Home" }, { ar: "الطلاب والتوظيف", en: "Students and jobs" }, { ar: "الأكاديمي", en: "Academic" }, { ar: "البحث والابتكار", en: "Research" }, { ar: "الرسائل", en: "Messages" }]}>
      {head(L("جامعة الإمام عبدالرحمن · نظم المعلومات", "Imam Abdulrahman University · Information systems"), L("أين يعمل طلابنا ومتدربونا", "Where our students and trainees work"))}
      <Table lang={lang} cols="minmax(0,1.5fr) 3rem 3rem 4rem" head={[{ ar: "الجهة", en: "Organisation" }, { ar: "متدربون", en: "Trainees" }, { ar: "موظفون", en: "Hired" }, { ar: "في التخصص", en: "In field" }]} rows={[
        { hi: true, cells: [<>{L("نماء الرقمية", "Namaa Digital")}{sub(L("حصة النعيم · الأسبوع 8 من 28", "Hessa Alnaim · week 8 of 28"))}</>, n(6), n(2), pill(`${n(100)}%`, true)] },
        { cells: [L("مجموعة الواحة للتقنية", "Al Waha Tech Group"), n(4), n(3), pill(`${n(67)}%`, true)] },
        { cells: [L("مسار للخدمات اللوجستية", "Masar Logistics"), n(3), n(1), pill(`${n(100)}%`, true)] },
        { cells: [L("أفق للطاقة", "Ofuq Energy"), n(1), n(2), pill(`${n(50)}%`)] },
      ]} />
      <p className="flex items-center gap-3 rounded-xl bg-[#E1E4EC] p-3 text-[0.8125rem] leading-relaxed text-[#1F1D1A]"><Hex className="size-6" /><span><b className="font-semibold">{L("توصية جديدة:", "New suggestion:")}</b> {L("مقرر نمذجة البيانات للأعمال. مبنية على 14 تقييماً من 6 شركات.", "a data modelling for business course. Based on 14 ratings from 6 companies.")}</span></p>
    </Window>
  )
  const student = (
    <Window lang={lang} url="me/coop" active={2} nav={[{ ar: "الرئيسية", en: "Home" }, { ar: "الوظائف", en: "Jobs" }, { ar: "تدريبي", en: "My co-op" }, { ar: "قيمتي السوقية", en: "Market value" }, { ar: "الرسائل", en: "Messages" }]}>
      <div className="flex items-start justify-between gap-2">{head(L("أهلاً حصة", "Hi Hessa"), L("تدريبي في نماء الرقمية", "My co-op at Namaa Digital"))}{pill(L("الأسبوع 8 من 28", "Week 8 of 28"))}</div>
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border bg-card p-2.5"><span className="text-[0.7rem] text-muted-foreground">{L("الساعات المعتمدة", "Approved hours")}</span><p className="font-semibold tabular">{n(248)} <span className="text-xs font-normal text-muted-foreground">/ {n(840)}</span></p><span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted"><span className="block h-full w-[30%] rounded-full bg-foreground" /></span></div>
        <div className="rounded-xl border bg-card p-2.5 ring-1 ring-foreground"><span className="text-[0.7rem] text-muted-foreground">{L("تقييم منتصف التدريب", "Mid-term rating")}</span><p className="text-xs leading-snug">{L("قوية في التقارير، وتحتاج تدريباً على نمذجة البيانات", "Strong in reports; needs practice in data modelling")}</p></div>
        <div className="rounded-xl border bg-card p-2.5"><span className="text-[0.7rem] text-muted-foreground">{L("شاهد ملفك", "Viewed your profile")}</span><p className="font-semibold tabular">{n(3)} <span className="text-xs font-normal text-muted-foreground">{L("شركات هذا الشهر", "companies this month")}</span></p></div>
      </div>
      <p className="flex items-center gap-3 rounded-xl bg-sand-soft p-3 text-[0.8125rem] leading-relaxed"><Hex className="size-7" /><span className="flex-1"><b className="font-semibold">{L("دورة قصيرة مقترحة لك:", "A short course for you:")}</b> {L("نمذجة البيانات وتصميم قواعدها، 6 أسابيع، تنتهي قبل نهاية تدريبك.", "data modelling and database design, 6 weeks, done before your co-op ends.")}</span></p>
    </Window>
  )

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <div className="grid gap-8 lg:grid-cols-2">
        <div>{label({ ar: "الجامعة", en: "The university" }, { ar: "ترى الشركات التي يعمل فيها طلابها، والفجوات", en: "sees where its students work, and the gaps" })}{uni}</div>
        <div>{label({ ar: "الشركة", en: "The company" }, { ar: "ترى الجامعات التي يأتي منها متدربوها، وأداءهم", en: "sees which universities its trainees come from, and how they do" })}{company}</div>
      </div>
      <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)_minmax(0,1fr)]">
        <p className="order-2 text-sm leading-relaxed text-muted-foreground lg:order-1"><b className="font-semibold text-foreground">{L("ما لا تراه كل جهة.", "What each side doesn't see.")}</b> {L("الشركة لا ترى رواتب الطالب ولا قيمته السوقية. والجامعة لا ترى رسائله ولا طلباته الجارية. والأرقام المجمّعة لا تظهر لأقل من عشرة أشخاص.", "The company doesn't see the student's salary or market value. The university doesn't see their messages or open applications. Totals never show for fewer than ten people.")}</p>
        <div className="order-1 lg:order-2">
          <div className="mb-4 flex justify-center">
            <div className="flex aspect-[180/150] w-48 flex-col items-center justify-center gap-0.5 bg-foreground px-5 text-center text-background [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]">
              <span className="text-[0.7rem] opacity-70">{L("سجل واحد", "One record")}</span>
              <span className="text-sm font-semibold leading-tight">{L("حصة النعيم في نماء الرقمية", "Hessa Alnaim at Namaa Digital")}</span>
              <span className="text-[0.7rem] opacity-70">{L("تقييم الأسبوع 8", "Week 8 rating")}</span>
            </div>
          </div>
          {label({ ar: "الطالبة", en: "The student" }, { ar: "ترى تدريبها وتقييمها، وما يُقترح لها", en: "sees her co-op, her rating and what's suggested for her" })}
          {student}
        </div>
        <p className="order-3 text-sm leading-relaxed text-muted-foreground"><b className="font-semibold text-foreground">{L("ما يرفع الجميع.", "What lifts everyone.")}</b> {L("الشركة تعرف أي جامعة تعطيها أفضل المتدربين، والجامعة تعرف أين يُطلب طلابها وما ينقصهم، والطالب يعرف ما يسده قبل أن يتخرج.", "The company learns which university sends its best trainees, the university learns where its students are wanted and what they lack, and the student learns what to close before graduating.")}</p>
      </div>
    </div>
  )
}
