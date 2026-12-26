import { CITIES, LEVELS, WORK_TYPES, t } from "./core"
import { jobById } from "./jobs"
import { companyById } from "./orgs"
import { siteUrl } from "@/lib/sites"
import type { Txt } from "@/lib/i18n"

/*
 * المستجدات (the feed): what is new and can be acted on, never open posting.
 * Verified companies and universities publish set items (a job, a co-op programme, an event,
 * an announcement); people never write posts, their profile events reach matching companies only.
 * One feed, two doors: public on MockHub Jobs (`/feed`, people are never shown there) and, signed in,
 * the same feed ordered for the account (match first, then freshness and verified signals).
 */

/** What pressing an action does. "open" is a plain link; everything else needs an account. */
export type FeedDo = "open" | "apply" | "save" | "register" | "calendar" | "message" | "invite" | "share" | "partner" | "meeting" | "place" | "offer"
export type FeedAct = { do: FeedDo; label: Txt; href?: string }

type Common = {
  id: string
  /** The source it belongs to: drives the filter chips and the customise switches. */
  k: string
  days: number
  /** Why this account sees it (signed in only). */
  why?: Txt
  primary?: FeedAct
  more?: FeedAct[]
  /** A job id: saving it lands in the account's saved jobs. */
  job?: string
}

export type FeedCard = Common & {
  ty: "card"
  src: Txt
  /** "person" and "team" get a round mark, "mockhub" the Jobs tick; organisations their initials. */
  tone?: "org" | "person" | "mockhub"
  verified?: boolean
  kind: Txt
  /** A fixed date line instead of "3 days ago" (investor updates). */
  date?: Txt
  title: Txt
  href?: string
  meta?: Txt[]
  pay?: [number, number]
  payLabel?: Txt
  tiles?: { label: Txt; value: Txt; line: Txt }[]
}
export type FeedStrip = Common & { ty: "strip"; title: Txt; tiles: { name: Txt; line: Txt; href: string }[]; all: { label: Txt; href: string } }
/** A person, shown only to signed-in, verified companies. */
export type FeedPerson = Common & { ty: "person"; name: Txt; head: Txt; trig: Txt; href: string; facts: { label: Txt; value: Txt }[] }
export type FeedItem = FeedCard | FeedStrip | FeedPerson

export type FeedAudience = "guest" | "individual" | "student" | "company" | "university" | "investor"
export type FeedConfig = {
  lead: Txt
  filters: { id: string; label: Txt }[]
  /** Sources with their default; the ones off by default can be switched on in Customise. */
  sources: { id: string; label: Txt; on: boolean }[]
  /** What the order is based on, with where to change it. */
  basis: { line: Txt; link: Txt; href: string }
  items: FeedItem[]
}

const open = (label: Txt, href: string): FeedAct => ({ do: "open", label, href })
const SAVE: FeedAct = { do: "save", label: t("احفظ", "Save") }
const CAL: FeedAct = { do: "calendar", label: t("أضف للتقويم", "Add to calendar") }
const msg = (href: string, label = t("راسل", "Message")): FeedAct => ({ do: "message", label, href })

/** A feed card from a real job, so it opens the job's own page. */
function job(id: string, base: "/jobs" | "/me/jobs", x: { k?: string; kind?: Txt; why?: Txt; days?: number } = {}): FeedCard {
  const j = jobById(id)!
  const c = companyById(j.company)
  const coop = j.type === "coop"
  return {
    ty: "card", id: `job-${id}`, k: x.k ?? (coop ? "coop" : "jobs"), days: x.days ?? j.days, job: id, src: c.name, verified: c.verified,
    kind: x.kind ?? (coop ? t("برنامج تدريب تعاوني", "Co-op programme") : t("وظيفة جديدة", "New job")),
    title: j.title, href: `${base}/${id}`, meta: [CITIES[j.city], WORK_TYPES[j.type], LEVELS[j.level]], pay: j.salary, why: x.why,
    primary: { do: "apply", label: t("قدّم", "Apply"), href: `${base}/${id}` }, more: [SAVE],
  }
}

const PLATFORM_MARKET = { src: t("مؤشرات السوق", "Market indicators"), tone: "mockhub" as const }
const hiringDay = (why?: Txt): FeedCard => ({
  ty: "card", id: "ev-khebra", k: "events", days: 1, src: t("بيت الخبرة المالية", "Bait Al Khebra Finance"), verified: true, kind: t("يوم توظيف", "Hiring day"),
  title: t("يوم توظيف مفتوح لمطوري الواجهات ومحللي البيانات", "Open hiring day for front-end developers and data analysts"), href: "/companies/khebra",
  meta: [t("الخميس 18 ديسمبر", "Thu 18 Dec"), CITIES.riyadh, t("20 مقعداً", "20 seats")], why,
  primary: { do: "register", label: t("سجّل حضورك", "Register") }, more: [CAL],
})
const hiringNow = (title: Txt): FeedStrip => ({
  ty: "strip", id: "st-hiring", k: "cos", days: 2, title,
  tiles: [
    { name: companyById("sahab").name, line: t("وظيفة مفتوحة · جدة", "1 open job · Jeddah"), href: "/companies/sahab" },
    { name: companyById("namaa").name, line: t("3 وظائف · الرياض", "3 jobs · Riyadh"), href: "/companies/namaa" },
    { name: companyById("ruaya").name, line: t("وظيفة مفتوحة · الخبر", "1 open job · Khobar"), href: "/companies/ruaya" },
  ],
  all: { label: t("كل الشركات", "All companies"), href: "/companies" },
})
const kfuDiploma: FeedCard = {
  ty: "card", id: "un-kfu-diploma", k: "unis", days: 4, src: t("جامعة الملك فيصل", "King Faisal University"), verified: true, kind: t("إعلان", "Announcement"),
  title: t("دبلوم مهني مسائي في هندسة البرمجيات يبدأ في فبراير", "An evening professional diploma in software engineering starts in February"), href: "/universities/kfu",
  meta: [CITIES.ahsa, t("التسجيل حتى 15 يناير", "Apply by 15 Jan")], primary: open(t("التفاصيل", "Details"), "/universities/kfu"), more: [SAVE],
}
const firstInterview = (why?: Txt): FeedCard => ({
  ty: "card", id: "rd-first-interview", k: "reads", days: 21, src: t("هند السالم · نماء الرقمية", "Hind Alsalem · Namaa Digital"), tone: "person", kind: t("مقال · 4 دقائق", "Article · 4 min"),
  title: t("ما الذي يبحث عنه مسؤولو التوظيف في أول مقابلة", "What recruiters look for in a first interview"), href: "/posts/p-first-interview", why,
  primary: open(t("اقرأ", "Read"), "/posts/p-first-interview"), more: [SAVE],
})
const rawhTeam = (base: string, primaryLabel: Txt, message = false): FeedCard => ({
  ty: "card", id: "tm-rawh", k: "teams", days: 5, src: t("فريق رَوْح للتطبيقات", "Rawh Apps"), tone: "person", kind: t("فريق جاهز", "Ready team"),
  title: t("أربعة مطورين ومصممة يبنون تطبيقات الجوال، متاحون لمشروع من يناير", "Four developers and a designer building mobile apps, free for a project from January"), href: `${base}/t1`,
  meta: [t("تطبيقات الجوال", "Mobile apps"), t("عمل بالمشروع", "Project work")], primary: open(primaryLabel, `${base}/t1`), more: message ? [msg("/company/messages", t("راسل الفريق", "Message the team"))] : undefined,
})

export const FEEDS: Record<FeedAudience, FeedConfig> = {
  guest: {
    lead: t("ما يحدث الآن في سوق العمل السعودي: وظائف وتدريب وفعاليات ورواتب، من جهات موثقة فقط.", "What is happening now in the Saudi job market: jobs, co-op, events and pay, from verified organisations only."),
    filters: [
      { id: "jobs", label: t("وظائف", "Jobs") }, { id: "coop", label: t("تدريب", "Co-op") }, { id: "events", label: t("فعاليات", "Events") },
      { id: "unis", label: t("جامعات", "Universities") }, { id: "market", label: t("السوق", "Market") }, { id: "reads", label: t("مقالات وأبحاث", "Reads and research") },
    ],
    sources: [],
    basis: { line: t("", ""), link: t("", ""), href: "/" },
    items: [
      job("j102", "/jobs"),
      hiringDay(),
      job("j101", "/jobs"),
      {
        ty: "card", id: "mk-frontend", k: "market", days: 2, ...PLATFORM_MARKET, kind: t("تحديث الرواتب", "Salary update"), href: "/market",
        title: t("رواتب مطوري البرمجيات في المنطقة الشرقية ارتفعت 6% هذا العام", "Software developer pay in the Eastern Province rose 6% this year"),
        tiles: [{ label: t("الأمن السيبراني", "Cyber security"), value: t("+8%", "+8%"), line: t("أكبر ارتفاع", "the biggest rise") }, { label: t("تحليل البيانات", "Data analytics"), value: t("+7%", "+7%"), line: t("عن العام الماضي", "on last year") }],
        primary: open(t("احسب قيمتك", "Work out your value"), "/market-value"), more: [open(t("التقرير", "The report"), "/posts/p-salaries-2026")],
      },
      job("j111", "/jobs"),
      hiringNow(t("فتحت التوظيف هذا الأسبوع", "Started hiring this week")),
      kfuDiploma,
      firstInterview(),
      {
        ty: "card", id: "rs-nano", k: "reads", days: 15, src: t("جامعة الإمام عبدالرحمن بن فيصل", "Imam Abdulrahman Bin Faisal University"), verified: true, kind: t("بحث · براءة اختراع", "Research · patent"),
        title: t("طلاء نانوي يخفض حرارة الألواح الشمسية 9 درجات", "A nano-coating that cools solar panels by 9°C"), href: "/posts/p-nano-coating",
        meta: [t("جاهزة للترخيص", "Ready to license"), t("تجربة ميدانية في الأحساء", "Field trial in Al-Ahsa")],
        primary: open(t("اعرض البحث", "View the research"), "/posts/p-nano-coating"), more: [{ do: "partner", label: t("اطلب شراكة", "Request a partnership") }],
      },
      rawhTeam("/teams", t("اعرض الفريق", "View team")),
    ],
  },

  individual: {
    lead: t("فرص وأخبار تطابق مجالك، مرتبة بالمطابقة أولاً.", "Openings and news that fit your field, best match first."),
    filters: [{ id: "jobs", label: t("وظائف", "Jobs") }, { id: "cos", label: t("شركات", "Companies") }, { id: "events", label: t("فعاليات", "Events") }, { id: "market", label: t("السوق", "Market") }, { id: "reads", label: t("مقالات", "Reads") }],
    sources: [
      { id: "jobs", label: t("وظائف تطابقني", "Jobs that match me"), on: true }, { id: "cos", label: t("شركات توظف في مجالي", "Companies hiring in my field"), on: true },
      { id: "events", label: t("أيام التوظيف والفعاليات", "Hiring days and events"), on: true }, { id: "market", label: t("الرواتب والسوق لتخصصي", "Pay and market for my field"), on: true },
      { id: "reads", label: t("تقارير ومقالات", "Reports and articles"), on: true }, { id: "unis", label: t("إعلانات الجامعات", "University announcements"), on: false },
      { id: "teams", label: t("فرق مهنية", "Professional teams"), on: false },
    ],
    basis: { line: t("نرتّب حسب مجالك ومهاراتك ومدنك في ملفك المهني.", "Ordered by the field, skills and cities in your profile."), link: t("عدّل الملف", "Edit profile"), href: "/me/profile" },
    items: [
      job("j106", "/me/jobs", { days: 0, why: t("تطابق 91%: React Native و TypeScript من مهاراتك، والراتب ضمن قيمتك السوقية", "91% match: React Native and TypeScript are in your skills, and the pay sits inside your market value") }),
      hiringNow(t("توظّف في التقنية هذا الأسبوع", "Hiring in tech this week")),
      {
        ty: "card", id: "mk-me", k: "market", days: 2, ...PLATFORM_MARKET, kind: t("تحديث الرواتب", "Salary update"), href: "/market",
        title: t("رواتب مطوري البرمجيات ارتفعت 6% هذا العام", "Software developer pay rose 6% this year"),
        tiles: [{ label: t("وسيط السوق", "Market median"), value: t("13,200", "13,200"), line: t("ر.س شهرياً", "SAR a month") }, { label: t("عن العام الماضي", "On last year"), value: t("+6%", "+6%"), line: t("والفجوة مع الرياض تضيق", "and the gap with Riyadh is closing") }],
        why: t("مجالك تطوير البرمجيات", "Your field is software development"),
        primary: open(t("أعد حساب قيمتك", "Recalculate your value"), "/me/market-value"),
      },
      hiringDay(t("دعتك هذه المنشأة إلى حملتها «محللو البيانات»", "This company invited you to its \"Data analysts\" campaign")),
      firstInterview(t("لديك مقابلة قريبة", "You have an interview coming up")),
      job("j113", "/me/jobs", { why: t("تطابق 78%: خطوتك التالية بعد ثلاث سنوات في التطوير", "78% match: a next step after three years in development") }),
      kfuDiploma,
      rawhTeam("/teams", t("اعرض الفريق", "View team")),
    ],
  },

  student: {
    lead: t("تدريب ووظائف بداية وأخبار جامعتك، مرتبة بالمطابقة أولاً.", "Co-op, first jobs and your university's news, best match first."),
    filters: [{ id: "coop", label: t("تدريب", "Co-op") }, { id: "jobs", label: t("وظائف", "Jobs") }, { id: "uni", label: t("جامعتي", "My university") }, { id: "market", label: t("السوق", "Market") }, { id: "reads", label: t("أدلة", "Guides") }],
    sources: [
      { id: "uni", label: t("إعلانات وفرص جامعتي", "My university's news and openings"), on: true }, { id: "coop", label: t("برامج التدريب التعاوني", "Co-op programmes"), on: true },
      { id: "jobs", label: t("وظائف لحديثي التخرج", "Jobs for fresh graduates"), on: true }, { id: "market", label: t("رواتب البداية والمهارات المطلوبة", "Starting pay and wanted skills"), on: true },
      { id: "reads", label: t("أدلة ومقالات", "Guides and articles"), on: true }, { id: "cos", label: t("شركات توظف الآن", "Companies hiring now"), on: false },
    ],
    basis: { line: t("نرتّب حسب تخصصك وجامعتك ومهاراتك في ملفك المهني.", "Ordered by the major, university and skills in your profile."), link: t("عدّل الملف", "Edit profile"), href: "/me/profile" },
    items: [
      {
        ty: "card", id: "un-shared", k: "uni", days: 0, src: t("مكتب الخريجين والتوظيف في جامعتك", "Your university's career office"), verified: true, kind: t("من جامعتك", "From your university"),
        title: t("شارك المكتب فرص تدريب بمقاعد مخصصة لطلاب جامعتك", "The office shared co-op openings with seats kept for your university"), href: "/me/jobs",
        meta: [t("علوم الحاسب والبيانات", "Computing and data"), t("التقديم حتى 20 ديسمبر", "Apply by 20 Dec")], primary: open(t("اعرض الفرص", "See the openings"), "/me/jobs"),
      },
      job("j111", "/me/jobs", { why: t("تطابق 88%: تخصصك ومشروعك الجامعي يطابقان المتطلبات", "88% match: your major and course project fit the requirements") }),
      {
        ty: "card", id: "mk-student", k: "market", days: 2, ...PLATFORM_MARKET, kind: t("لتخصصك", "For your field"), href: "/market",
        title: t("ماذا ينتظر خريج تحليل البيانات في المنطقة الشرقية", "What a data analytics graduate can expect in the Eastern Province"),
        tiles: [{ label: t("راتب البداية", "Starting pay"), value: t("9,800", "9,800"), line: t("ر.س وسيط شهري", "SAR median a month") }, { label: t("عن العام الماضي", "On last year"), value: t("+7%", "+7%"), line: t("تحليل البيانات", "data analytics") }],
        primary: open(t("احسب قيمتك", "Work out your value"), "/me/market-value"),
      },
      {
        ty: "card", id: "un-fair", k: "uni", days: 3, src: t("مكتب الخريجين والتوظيف في جامعتك", "Your university's career office"), verified: true, kind: t("فعالية", "Event"),
        title: t("معرض المهنة الجامعي: 42 منشأة تقابل الطلاب في الحرم", "University career fair: 42 employers meet students on campus"),
        meta: [t("14 – 15 يناير", "14 – 15 Jan"), CITIES.dammam], primary: { do: "register", label: t("سجّل حضورك", "Register") }, more: [CAL],
      },
      job("j102", "/me/jobs", { kind: t("وظيفة لحديثي التخرج", "Graduate job"), why: t("تطابق 84%: تقبل خريجي هذا العام", "84% match: open to this year's graduates") }),
      {
        ty: "card", id: "rd-coop-guide", k: "reads", days: 8, src: t("أ. منيرة الخالدي", "Muneera Alkhalidi"), tone: "person", kind: t("دليل · 5 دقائق", "Guide · 5 min"),
        title: t("السجل الأسبوعي بالأرقام يساعدك في أول مقابلة أكثر من أي شهادة", "A weekly log with numbers helps in your first interview more than any certificate"), href: "/posts/p-coop-guide",
        why: t("أنت في فترة التدريب التعاوني", "You are in your co-op term"), primary: open(t("اقرأ", "Read"), "/posts/p-coop-guide"), more: [SAVE],
      },
      job("j112", "/me/jobs"),
      hiringNow(t("توظّف الآن", "Hiring now")),
    ],
  },

  company: {
    lead: t("أشخاص يطابقون وظائفكم المفتوحة، وما يتحرك في سوق أدواركم.", "People who fit your open roles, and what is moving in the market for them."),
    filters: [{ id: "open", label: t("متاحون للعمل", "Open to work") }, { id: "grads", label: t("طلاب وخريجون", "Students and graduates") }, { id: "teams", label: t("فرق", "Teams") }, { id: "market", label: t("السوق", "Market") }, { id: "unis", label: t("جامعات", "Universities") }],
    sources: [
      { id: "open", label: t("أفراد يطابقون وظائفنا", "People who fit our jobs"), on: true }, { id: "grads", label: t("طلاب وخريجون جدد", "Students and fresh graduates"), on: true },
      { id: "teams", label: t("فرق مهنية جاهزة", "Ready professional teams"), on: true }, { id: "market", label: t("رواتب أدوارنا في السوق", "Market pay for our roles"), on: true },
      { id: "unis", label: t("طلبات الجامعات للتدريب", "Universities asking for co-op places"), on: true }, { id: "events", label: t("فعاليات منشآت أخرى", "Other companies' events"), on: false },
    ],
    basis: { line: t("نرتّب حسب وظائفكم المفتوحة ومتطلباتها.", "Ordered by your open jobs and what they require."), link: t("الوظائف", "Jobs"), href: "/company/jobs" },
    items: [
      {
        ty: "person", id: "pp-p8", k: "open", days: 0, name: t("خالد الزهراني", "Khalid Alzahrani"), head: t("مطور تطبيقات جوال · جدة", "Mobile developer · Jeddah"), trig: t("أعلن أنه متاح للعمل", "Marked open to work"), href: "/portfolio/khalid.alzahrani",
        facts: [{ label: t("جاهزية الملف", "Profile readiness"), value: t("92%", "92%") }, { label: t("الراتب المتوقع", "Expected pay"), value: t("12,000 – 15,000", "12,000 – 15,000") }, { label: t("يفضّل", "Prefers") , value: t("هجين · تأمين طبي", "Hybrid · medical cover") }],
        why: t("يطابق وظيفتكم «مطور واجهات أمامية» 90%، وشهادته موثقة", "A 90% fit for your \"Front-end developer\" job, with a verified degree"),
        primary: { do: "invite", label: t("دعوة للتقديم", "Invite to apply") }, more: [SAVE, msg("/company/messages")],
      },
      {
        ty: "person", id: "pp-p9", k: "grads", days: 1, name: t("حصة النعيم", "Hessa Alnaim"), head: t("طالبة نظم معلومات · جامعة الإمام عبدالرحمن", "Information systems student · IAU"), trig: t("وثّقت الجامعة قيدها", "Her university verified her enrolment"), href: "/portfolio/hessa.alnaim",
        facts: [{ label: t("جاهزية الملف", "Profile readiness"), value: t("88%", "88%") }, { label: t("المكافأة المتوقعة", "Expected stipend"), value: t("3,000 – 4,000", "3,000 – 4,000") }, { label: t("متاحة", "Available"), value: t("الفصل القادم", "Next term") }],
        why: t("تطابق «متدرب تعاوني: تطوير برمجيات» 85%", "An 85% fit for \"Co-op trainee: software development\""),
        primary: { do: "invite", label: t("دعوة للتقديم", "Invite to apply") }, more: [SAVE, msg("/company/messages")],
      },
      {
        ty: "card", id: "mk-company", k: "market", days: 2, ...PLATFORM_MARKET, kind: t("لأدواركم", "For your roles"), href: "/market",
        title: t("المنافسة على مدير المنتج أعلى، وهذا يفسر بطء القائمة المختصرة", "Competition for product managers is higher, which explains the slow shortlist"),
        tiles: [{ label: t("عرضكم", "Your offer"), value: t("20,000 – 27,000", "20,000 – 27,000"), line: t("ر.س شهرياً", "SAR a month") }, { label: t("منذ النشر", "Since posting"), value: t("14 يوماً", "14 days"), line: t("بلا مرشح مؤهل بعد", "with no qualified candidate yet") }],
        primary: open(t("راجع الوظيفة", "Review the job"), "/company/jobs"),
      },
      {
        ty: "person", id: "pp-p2", k: "open", days: 2, name: t("عبدالله القحطاني", "Abdullah Alqahtani"), head: t("محلل بيانات · سنتا خبرة · الرياض", "Data analyst · 2 years · Riyadh"), trig: t("أنهى مشروعاً ووثّقه في ملفه", "Finished a project and added it to his profile"), href: "/portfolio/abdullah.alqahtani",
        facts: [{ label: t("جاهزية الملف", "Profile readiness"), value: t("85%", "85%") }, { label: t("الراتب المتوقع", "Expected pay"), value: t("10,000 – 12,500", "10,000 – 12,500") }, { label: t("متاح", "Available") , value: t("خلال شهر", "Within a month") }],
        why: t("مهاراته تغطي حملتكم «مهندسو البيانات»", "His skills cover your \"Data engineers\" campaign"),
        primary: { do: "invite", label: t("دعوة للتقديم", "Invite to apply") }, more: [SAVE, msg("/company/messages")],
      },
      {
        ty: "card", id: "un-kfu-ask", k: "unis", days: 3, src: t("جامعة الملك فيصل", "King Faisal University"), verified: true, kind: t("طلب جهات تدريب", "Asking for co-op places"), href: "/universities/kfu",
        title: t("40 طالب علوم حاسب يبحثون عن جهة تدريب تعاوني للفصل القادم", "40 computer science students need a co-op place next term"),
        meta: [CITIES.ahsa, t("28 أسبوعاً", "28 weeks"), t("يبدأ فبراير", "Starts February")], why: t("لديكم إعلان تدريب تعاوني مفتوح في تطوير البرمجيات", "You have an open co-op post in software development"),
        primary: { do: "offer", label: t("اعرضوا مقاعد", "Offer places") }, more: [msg("/company/messages", t("راسل الجامعة", "Message the university"))],
      },
      rawhTeam("/company/teams", t("اعرض الفرق", "View teams"), true),
      { ...hiringDay(), id: "ev-khebra-co", primary: open(t("اعرض المنشأة", "View company"), "/companies/khebra"), more: undefined },
    ],
  },

  university: {
    lead: t("أين يُوظَّف طلابكم، ومن يطلبهم، ومن يهتم بأبحاثكم.", "Where your students get hired, who is asking for them, and who is interested in your research."),
    filters: [{ id: "placed", label: t("توظيف خريجينا", "Our graduates hired") }, { id: "asks", label: t("طلبات تدريب", "Co-op requests") }, { id: "jobs", label: t("فرص للطلاب", "Openings for students") }, { id: "research", label: t("أبحاثنا", "Our research") }, { id: "market", label: t("المهارات", "Skills") }],
    sources: [
      { id: "placed", label: t("أين يُوظَّف خريجونا", "Where our graduates get hired"), on: true }, { id: "asks", label: t("منشآت تطلب متدربين", "Companies asking for trainees"), on: true },
      { id: "jobs", label: t("وظائف تطابق برامجنا", "Jobs that fit our programmes"), on: true }, { id: "research", label: t("اهتمام بأبحاثنا وبراءاتنا", "Interest in our research and patents"), on: true },
      { id: "market", label: t("المهارات المطلوبة من خريجينا", "Skills wanted from our graduates"), on: true }, { id: "unis", label: t("ما تنشره جامعات أخرى", "What other universities publish"), on: false },
    ],
    basis: { line: t("نرتّب حسب أقسامكم وبرامجكم وطلابكم.", "Ordered by your departments, programmes and students."), link: t("الأقسام والبرامج", "Departments"), href: "/university/departments" },
    items: [
      {
        ty: "card", id: "pl-namaa", k: "placed", days: 0, src: companyById("namaa").name, verified: true, kind: t("توظيف خريجيكم", "Hired your graduates"), href: "/university/students",
        title: t("وظّفت 3 من خريجي علوم الحاسب هذا الشهر", "Hired 3 of your computer science graduates this month"), meta: [CITIES.riyadh, t("راتب البداية 9,500 – 11,000 ر.س", "Starting pay SAR 9,500 – 11,000")],
        primary: open(t("اعرض الخريجين", "See the graduates"), "/university/students"), more: [msg("/university/messages", t("راسل المنشأة", "Message the company"))],
      },
      {
        ty: "card", id: "ask-ofoq", k: "asks", days: 1, src: companyById("ofoq").name, verified: true, kind: t("طلب متدربين", "Asking for trainees"), href: "/university/opportunities",
        title: t("تطلب متدربين تعاونيين في الهندسة الكهربائية للفصل القادم", "Asks for co-op trainees in electrical engineering next term"), meta: [CITIES.dhahran, t("28 أسبوعاً", "28 weeks"), t("يغلق 20 ديسمبر", "Closes 20 Dec")],
        why: t("لديكم طالبان بلا جهة تدريب", "You have 2 students with no co-op place"),
        primary: { do: "share", label: t("شاركها مع الطلاب", "Share with students") }, more: [open(t("عيّن طالباً", "Place a student"), "/university/coop")],
      },
      {
        ty: "card", id: "rs-rawasi", k: "research", days: 2, src: companyById("rawasi").name, verified: true, kind: t("طلب تجربة ميدانية", "Field trial request"), href: "/university/campaigns/cp9",
        title: t("تريد تجربة الطلاء النانوي للألواح الشمسية في موقع بالدمام", "Wants to trial the solar panel nano-coating at a Dammam site"), meta: [t("براءة اختراع", "Patent")],
        primary: open(t("راجع الطلب", "Review the request"), "/university/campaigns/cp9"),
      },
      {
        ty: "card", id: "mk-uni", k: "market", days: 3, src: t("مؤشرات الاحتياج", "Need indicators"), tone: "mockhub", kind: t("لبرامجكم", "For your programmes"), href: "/university/departments",
        title: t("مهارتان يطلبهما السوق من خريجيكم بكثرة", "Two skills the market asks of your graduates most"),
        tiles: [{ label: t("Power BI", "Power BI"), value: t("64%", "64%"), line: t("من إعلانات تحليل البيانات", "of data analytics posts") }, { label: t("اختبار البرمجيات", "Software testing"), value: t("38%", "38%"), line: t("من إعلانات التطوير", "of development posts") }],
        primary: open(t("افتح الأقسام", "Open departments"), "/university/departments"),
      },
      {
        ty: "card", id: "jb-uni", k: "jobs", days: 3, src: t("فرص لطلابكم", "Openings for your students"), tone: "mockhub", kind: t("وظائف وتدريب", "Jobs and co-op"), href: "/university/opportunities",
        title: t("وظائف وبرامج تدريب جديدة تطابق برامجكم هذا الأسبوع", "New jobs and co-op programmes fit your programmes this week"), meta: [t("علوم الحاسب", "Computing"), t("الهندسة", "Engineering")],
        primary: open(t("شاركها مع الطلاب", "Share with students"), "/university/opportunities"),
      },
      { ...kfuDiploma, title: t("أطلقت دبلوماً مهنياً مسائياً في هندسة البرمجيات", "Launched an evening professional diploma in software engineering"), kind: t("تحديث أكاديمي", "Academic update"), more: undefined },
    ],
  },

  investor: {
    lead: t("أخبار محفظتك، ومنشآت تبحث عن تمويل تحققت منها موك هب.", "News from your portfolio, and companies seeking funding that MockHub has checked."),
    filters: [{ id: "port", label: t("محفظتي", "My portfolio") }, { id: "raise", label: t("تبحث عن تمويل", "Seeking funding") }, { id: "inc", label: t("الحاضنة", "Incubator") }],
    sources: [
      { id: "port", label: t("تحديثات شركات محفظتي", "Updates from my portfolio"), on: true }, { id: "raise", label: t("منشآت تبحث عن تمويل", "Companies seeking funding"), on: true },
      { id: "inc", label: t("دفعات الحاضنة ومشاريعها", "Incubator cohorts and projects"), on: true }, { id: "research", label: t("أبحاث جامعية جاهزة للترخيص", "University research ready to license"), on: false },
    ],
    basis: { line: t("نرتّب حسب استثماراتك والتزاماتك.", "Ordered by your investments and commitments."), link: t("استثماراتي", "My investments"), href: "/investor" },
    items: [
      {
        ty: "card", id: "u1", k: "port", days: 3, date: t("7 ديسمبر 2026", "7 Dec 2026"), src: t("رحلاتي", "Rihlati"), kind: t("تحديث الربع الثالث", "Third quarter update"),
        title: t("تجاوزت الحجوزات 2,400 حجز في الربع، ودخلت المنصة الطائف بعد الأحساء والشرقية", "Bookings passed 2,400 in the quarter, and the platform entered Taif after Al-Ahsa and the Eastern Province"),
        meta: [t("الإيراد +31% عن الربع السابق", "Revenue +31% on last quarter")], why: t("تملك حصة 6% منذ مارس 2026", "You hold a 6% stake since March 2026"),
        primary: open(t("افتح التقرير", "Open the report"), "/investor/documents"),
      },
      {
        ty: "card", id: "rz-daleel", k: "raise", days: 1, src: t("دليل", "Daleel"), kind: t("تبحث عن تمويل", "Seeking funding"), href: siteUrl("incubator", "/portfolio/daleel"),
        title: t("منصة تقنية تعليمية من دفعة 2024 تستعد لجولتها التالية", "An EdTech platform from the 2024 cohort prepares its next round"),
        tiles: [{ label: t("المرحلة", "Stage"), value: t("الجولة أ", "Series A"), line: t("دفعة 2024", "2024 cohort") }, { label: t("الفريق", "Team"), value: t("14", "14"), line: t("وظيفة أوجدتها", "jobs created") }],
        why: t("تحققت موك هب من أرقامها", "MockHub has checked its figures"),
        primary: { do: "meeting", label: t("اطلب اجتماعاً عبر موك هب", "Request a meeting through MockHub"), href: "/investor/meetings" }, more: [SAVE],
      },
      {
        ty: "card", id: "u2", k: "port", days: 12, date: t("28 نوفمبر 2026", "28 Nov 2026"), src: t("رَيّ", "Rayy"), kind: t("عقد جديد", "New contract"),
        title: t("وقّعت عقد تركيب 120 مستشعراً لدى جمعية مزارعي النخيل", "Signed to install 120 sensors with the palm growers' association"), meta: [t("الزراعة الذكية", "Smart farming"), CITIES.ahsa],
        primary: open(t("اعرض المشروع", "View the project"), siteUrl("incubator", "/portfolio/rayy")),
      },
      {
        ty: "card", id: "u3", k: "port", days: 20, date: t("20 نوفمبر 2026", "20 Nov 2026"), src: t("وظائف موك هب", "MockHub Jobs"), tone: "mockhub", kind: t("شراكة جامعية جديدة", "A new university partnership"),
        title: t("انضمت جامعة الملك فيصل إلى المنصة", "King Faisal University joined the platform"), primary: open(t("اعرض المنصة", "View the platform"), siteUrl("jobs", "/")),
      },
      {
        ty: "card", id: "ic-mirsal", k: "inc", days: 7, src: t("حاضنة موك هب الرقمية", "MockHub Digital Incubator"), tone: "mockhub", kind: t("دفعة 2026", "2026 cohort"), href: siteUrl("incubator", "/portfolio"),
        title: t("مِرسال في البرنامج: خدمات لوجستية من دفعة 2026", "Mirsal is in the programme: logistics from the 2026 cohort"), meta: [t("3 وظائف", "3 jobs"), t("في البرنامج", "In the programme")],
        primary: open(t("اعرض المحفظة", "View the portfolio"), siteUrl("incubator", "/portfolio")),
      },
      {
        ty: "card", id: "rs-inv", k: "research", days: 15, src: t("جامعة الإمام عبدالرحمن بن فيصل", "Imam Abdulrahman Bin Faisal University"), verified: true, kind: t("براءة جاهزة للترخيص", "Patent ready to license"), href: siteUrl("incubator", "/research/cp9"),
        title: t("طلاء نانوي يخفض حرارة الألواح الشمسية 9 درجات", "A nano-coating that cools solar panels by 9°C"), meta: [t("تجربة ميدانية في الأحساء", "Field trial in Al-Ahsa")],
        primary: open(t("اعرض البحث", "View the research"), siteUrl("incubator", "/research/cp9")),
      },
    ],
  },
}
