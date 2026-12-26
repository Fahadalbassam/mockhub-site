import { t } from "@/lib/data/core"
import type { Txt } from "@/lib/i18n"

/* Seed records the admin shows until (and alongside) live events. */

export type QueueItem = { id: string; kind: "university" | "company" | "faculty"; name: Txt; detail: Txt; by: string; days: number }

export const VERIFICATION_QUEUE: QueueItem[] = [
  { id: "workspace:kfu", kind: "university", name: t("جامعة الملك فيصل", "King Faisal University"), detail: t("مكتب الخريجين والتوظيف · 4 أقسام · قائمة طلاب CSV", "Career office · 4 departments · student list CSV"), by: "career@kfu.example.com", days: 0 },
  { id: "workspace:sahab", kind: "company", name: t("سحاب للحلول السحابية", "Sahab Cloud Solutions"), detail: t("سجل تجاري 4030512288 · جدة · التقنية", "CR 4030512288 · Jeddah · Technology"), by: "hr@sahab.example.com", days: 1 },
  { id: "workspace:faculty-iau-17", kind: "faculty", name: t("د. نوف القحطاني", "Dr. Nouf Alqahtani"), detail: t("نظم المعلومات · جامعة الإمام عبدالرحمن · يعتمدها مكتب الجامعة", "Information Systems · IAU · approved by the university office"), by: "n.alqahtani@iau.example.com", days: 1 },
  { id: "workspace:qimma", kind: "company", name: t("قمة للمقاولات", "Qimma Contracting"), detail: t("سجل تجاري 2050118734 · الدمام · الإنشاءات", "CR 2050118734 · Dammam · Construction"), by: "talent@qimma.example.com", days: 3 },
]

export type InvestorStage = "request" | "meeting" | "outcome" | "verified" | "invited"
export const INVESTOR_STAGES: Record<InvestorStage, Txt> = {
  request: t("طلب اجتماع", "Meeting request"),
  meeting: t("اجتماع محدد", "Meeting set"),
  outcome: t("بانتظار القرار", "Awaiting outcome"),
  verified: t("مستثمر موثق", "Verified investor"),
  invited: t("تمت الدعوة", "Invited"),
}

export const INVESTORS: { key: string; name: Txt; firm: Txt; stage: InvestorStage; interest: Txt; when: Txt }[] = [
  { key: "investor:invest@sharqiyah.example.com", name: t("فهد الشمري", "Fahd Alshammari"), firm: t("الشرقية كابيتال", "Sharqiyah Capital"), stage: "invited", interest: t("الحاضنة", "Incubator"), when: t("دُعي 2 ديسمبر", "Invited 2 Dec") },
  { key: "investor:m.alrashid@rasmal.example.com", name: t("محمد الراشد", "Mohammed Alrashid"), firm: t("رأس مال للاستثمار", "Rasmal Investment"), stage: "verified", interest: t("وظائف موك هب", "MockHub Jobs"), when: t("تحقق 28 نوفمبر", "Verified 28 Nov") },
  { key: "investor:s.aldossary@gulfangels.example.com", name: t("سلمى الدوسري", "Salma Aldossary"), firm: t("ملائكة الخليج", "Gulf Angels"), stage: "outcome", interest: t("رحلاتي", "Rihlati"), when: t("اجتمعنا 4 ديسمبر", "Met 4 Dec") },
  { key: "investor:k.alotaibi@najd.example.com", name: t("خالد العتيبي", "Khalid Alotaibi"), firm: t("نجد فنتشرز", "Najd Ventures"), stage: "meeting", interest: t("مجموعة موك هب", "MockHub Group"), when: t("الأحد 14 ديسمبر 10:00", "Sun 14 Dec 10:00") },
  { key: "investor:a.alzahrani@hejaz.example.com", name: t("عبير الزهراني", "Abeer Alzahrani"), firm: t("شركاء الحجاز", "Hejaz Partners"), stage: "request", interest: t("سيرة موك هب", "MockHub Seerah"), when: t("وصل اليوم", "Arrived today") },
]

export const REQUESTS = {
  consulting: [
    { id: "cr1", org: t("مستشفى الموسى", "Al Mousa Hospital"), what: t("خطة توظيف لقسم التمريض", "Hiring plan for nursing"), when: t("اليوم", "Today"), state: "new" },
    { id: "cr2", org: t("جامعة الملك فيصل", "King Faisal University"), what: t("معرض التوظيف الربيعي", "Spring career fair"), when: t("أمس", "Yesterday"), state: "handled" },
  ],
  orders: [
    { id: "so1", org: t("نماء الرقمية", "Namaa Digital"), what: t("ستاندان لمعرض الشرقية", "Two stands for the Eastern fair"), when: t("اليوم", "Today"), state: "new" },
    { id: "so2", org: t("حصة النعيم", "Hessa Alnaim"), what: t("بطاقة سيرة", "Seerah card"), when: t("قبل يومين", "2 days ago"), state: "shipped" },
    { id: "so3", org: t("جامعة الإمام عبدالرحمن", "IAU"), what: t("8 ستاندات ليوم المهنة", "8 stands for careers day"), when: t("قبل 5 أيام", "5 days ago"), state: "handled" },
  ],
  incubator: [
    { id: "ia1", org: t("مِرسال", "Mirsal"), what: t("توصيل الميل الأخير في الأحساء", "Last-mile delivery in Al-Ahsa"), when: t("أمس", "Yesterday"), state: "new" },
    { id: "ia2", org: t("نخلة", "Nakhla"), what: t("سوق إلكتروني لمنتجات التمور", "Online market for date products"), when: t("قبل 4 أيام", "4 days ago"), state: "review" },
  ],
  support: [
    { id: "st1", org: t("ريم الشهري", "Reem Alshehri"), what: t("لا تظهر شهادتي في الملف", "My certificate doesn't show on my profile"), when: t("اليوم", "Today"), state: "new" },
    { id: "st2", org: t("بيت الخبرة المالية", "Bait Al Khebra"), what: t("تعديل بيانات الفاتورة الضريبية", "Change tax invoice details"), when: t("أمس", "Yesterday"), state: "handled" },
  ],
}

export const DATA_QUALITY = [
  { uni: t("جامعة الإمام عبدالرحمن", "IAU"), list: t("محدثة قبل 9 أيام", "Updated 9 days ago"), checkins: 64, flag: null as Txt | null },
  { uni: t("جامعة الملك فهد", "KFUPM"), list: t("محدثة قبل 30 يوماً", "Updated 30 days ago"), checkins: 71, flag: null as Txt | null },
  { uni: t("جامعة الملك فيصل", "KFU"), list: t("بانتظار أول رفع", "Waiting for first upload"), checkins: 0, flag: t("قيد التوثيق", "Being verified") as Txt | null },
  { uni: t("جامعة الملك سعود", "KSU"), list: t("محدثة قبل 61 يوماً", "Updated 61 days ago"), checkins: 38, flag: t("القائمة قديمة", "List is stale") as Txt | null },
]

export const MARKET_PROVIDERS = [
  { name: t("الهيئة العامة للإحصاء", "GASTAT"), kind: t("استيراد تلقائي", "Automatic import"), last: t("1 ديسمبر 2026", "1 Dec 2026"), rows: 18240 },
  { name: t("منصة البيانات المفتوحة", "Saudi Open Data Portal"), kind: t("مزامنة أسبوعية", "Weekly sync"), last: t("5 ديسمبر 2026", "5 Dec 2026"), rows: 9612 },
  { name: t("سجل أجور المنطقة الشرقية", "Eastern Province wage registry"), kind: t("رفع CSV", "CSV upload"), last: t("20 نوفمبر 2026", "20 Nov 2026"), rows: 4381 },
]

export const PLACEMENTS = [
  { who: t("محمد الحربي", "Mohammed Alharbi"), where: t("نماء الرقمية · مطور واجهات", "Namaa Digital · Front-end"), uni: t("جامعة الملك فهد", "KFUPM"), when: t("25 نوفمبر", "25 Nov"), kind: t("توظيف", "Hire") },
  { who: t("حصة النعيم", "Hessa Alnaim"), where: t("نماء الرقمية · تدريب تعاوني", "Namaa Digital · Co-op"), uni: t("جامعة الإمام عبدالرحمن", "IAU"), when: t("12 أكتوبر", "12 Oct"), kind: t("تدريب", "Placement") },
  { who: t("فيصل الملحم", "Faisal Almulhim"), where: t("أفق للطاقة · مهندس", "Ofoq Energy · Engineer"), uni: t("جامعة الملك فيصل", "KFU"), when: t("3 سبتمبر", "3 Sep"), kind: t("توظيف", "Hire") },
]

export const ADMIN_EVENT_LABELS: Record<string, Txt> = {
  signup: t("حساب جديد", "New account"),
  onboarding_done: t("أنهى الإعداد", "Finished onboarding"),
  application: t("طلب توظيف", "Job application"),
  verification_request: t("طلب توثيق", "Verification request"),
  meeting_request: t("طلب اجتماع مستثمر", "Investor meeting request"),
  consulting_request: t("طلب استشارة", "Consulting request"),
  contact: t("رسالة تواصل", "Contact message"),
  card_order: t("طلب بطاقة", "Card order"),
  stand_order: t("طلب ستاند", "Stand order"),
  incubator_application: t("طلب احتضان", "Incubator application"),
  job_posted: t("إعلان وظيفة", "Job posted"),
}

export const SEED_EVENTS = [
  { id: "e1", type: "signup", data: { role: "student", university: "iau" }, at: Date.UTC(2026, 11, 7, 9, 12) },
  { id: "e2", type: "application", data: { job: "j101", company: "namaa" }, at: Date.UTC(2026, 11, 7, 8, 40) },
  { id: "e3", type: "meeting_request", data: { interest: ["seerah"], mode: "video" }, at: Date.UTC(2026, 11, 7, 7, 55) },
  { id: "e4", type: "verification_request", data: { kind: "university", university: "kfu" }, at: Date.UTC(2026, 11, 7, 6, 30) },
  { id: "e5", type: "stand_order", data: { qty: 2 }, at: Date.UTC(2026, 11, 6, 15, 2) },
  { id: "e6", type: "signup", data: { role: "company" }, at: Date.UTC(2026, 11, 6, 11, 20) },
  { id: "e7", type: "consulting_request", data: { service: "hiring" }, at: Date.UTC(2026, 11, 6, 9, 5) },
  { id: "e8", type: "incubator_application", data: { field: "logistics" }, at: Date.UTC(2026, 11, 5, 13, 48) },
]
