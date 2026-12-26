import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/* ---------- Applications (the individual's own) ---------- */

export type AppStage = "draft" | "submitted" | "review" | "shortlisted" | "interview" | "hired" | "rejected" | "withdrawn"

export const APP_STAGES: Record<AppStage, Txt> = {
  draft: t("مسودة", "Draft"),
  submitted: t("تم التقديم", "Submitted"),
  review: t("قيد المراجعة", "Under review"),
  shortlisted: t("القائمة المختصرة", "Shortlisted"),
  interview: t("مقابلة", "Interview"),
  hired: t("تم التوظيف", "Hired"),
  rejected: t("لم يتم الاختيار", "Not selected"),
  withdrawn: t("تم السحب", "Withdrawn"),
}

export const STAGE_ORDER: AppStage[] = ["submitted", "review", "shortlisted", "interview", "hired"]

export type Application = {
  id: string
  job: string
  stage: AppStage
  days: number
  history: { stage: AppStage; date: Txt; note?: Txt }[]
}

export const APPLICATIONS: Application[] = [
  {
    id: "a1", job: "j101", stage: "interview", days: 1,
    history: [
      { stage: "submitted", date: t("24 نوفمبر", "24 Nov") },
      { stage: "review", date: t("26 نوفمبر", "26 Nov") },
      { stage: "shortlisted", date: t("2 ديسمبر", "2 Dec"), note: t("ملفك ضمن أفضل عشرة متقدمين", "Your profile is in the top ten") },
      { stage: "interview", date: t("6 ديسمبر", "6 Dec"), note: t("مقابلة مرئية الثلاثاء 9 ديسمبر، 11:00 صباحاً", "Video interview Tue 9 Dec, 11:00") },
    ],
  },
  {
    id: "a2", job: "j102", stage: "review", days: 3,
    history: [
      { stage: "submitted", date: t("29 نوفمبر", "29 Nov") },
      { stage: "review", date: t("4 ديسمبر", "4 Dec") },
    ],
  },
  { id: "a3", job: "j106", stage: "submitted", days: 5, history: [{ stage: "submitted", date: t("2 ديسمبر", "2 Dec") }] },
  {
    id: "a4", job: "j109", stage: "rejected", days: 20,
    history: [
      { stage: "submitted", date: t("2 نوفمبر", "2 Nov") },
      { stage: "review", date: t("8 نوفمبر", "8 Nov") },
      { stage: "rejected", date: t("17 نوفمبر", "17 Nov"), note: t("اختارت الشركة مرشحاً بخبرة أطول في الحملات الخليجية. يمكنك التقديم مجدداً بعد 90 يوماً.", "The company chose a candidate with longer Gulf campaign experience. You can apply again after 90 days.") },
    ],
  },
  { id: "a5", job: "j113", stage: "draft", days: 0, history: [] },
]

/* ---------- Company pipeline ---------- */

export type BoardStage = "new" | "review" | "shortlisted" | "interview" | "hired" | "rejected"
export const BOARD_STAGES: Record<BoardStage, Txt> = {
  new: t("جديد", "New"),
  review: t("قيد المراجعة", "Under review"),
  shortlisted: t("القائمة المختصرة", "Shortlisted"),
  interview: t("مقابلة", "Interview"),
  hired: t("تم التوظيف", "Hired"),
  rejected: t("مستبعد", "Rejected"),
}

/** `campaign`: the recruitment campaign the candidate came through, if any. */
export type Candidate = { id: string; person: string; job: string; stage: BoardStage; match: number; days: number; source?: Txt; campaign?: string }

export const CANDIDATES: Candidate[] = [
  { id: "c1", person: "p1", job: "j101", stage: "interview", match: 92, days: 1, campaign: "cp5" },
  { id: "c2", person: "p3", job: "j101", stage: "shortlisted", match: 88, days: 2, campaign: "cp5" },
  { id: "c3", person: "p8", job: "j101", stage: "review", match: 74, days: 3 },
  { id: "c4", person: "p5", job: "j113", stage: "new", match: 81, days: 0 },
  { id: "c5", person: "p2", job: "j113", stage: "review", match: 69, days: 4 },
  { id: "c6", person: "p9", job: "j111", stage: "new", match: 85, days: 0, source: t("قابلناها في معرض التوظيف", "Met at the career fair"), campaign: "cp8" },
  { id: "c7", person: "p12", job: "j111", stage: "new", match: 78, days: 1, campaign: "cp6" },
  { id: "c8", person: "p4", job: "j111", stage: "shortlisted", match: 83, days: 2, campaign: "cp6" },
  { id: "c9", person: "p6", job: "j101", stage: "hired", match: 90, days: 12 },
  { id: "c10", person: "p10", job: "j113", stage: "rejected", match: 52, days: 9 },
  { id: "c11", person: "p7", job: "j111", stage: "review", match: 71, days: 5, campaign: "cp6" },
  { id: "c12", person: "p11", job: "j113", stage: "new", match: 64, days: 1 },
]

/* ---------- Conversations ---------- */

export type ChatMessage = { from: "me" | "them" | "system"; text: Txt; time: string; attachment?: { name: string; size: string } }
export type Conversation = {
  id: string
  kind: "applications" | "teams" | "coop"
  with: Txt
  role: Txt
  unread: number
  pinned?: boolean
  last: Txt
  time: Txt
  messages: ChatMessage[]
}

export const CONVERSATIONS: Conversation[] = [
  {
    id: "m1", kind: "applications", with: t("هند السالم", "Hind Alsalem"), role: t("نماء الرقمية · مطور واجهات أمامية", "Namaa Digital · Front-end developer"), unread: 2, pinned: true,
    last: t("هل يناسبك الثلاثاء الساعة 11؟", "Does Tuesday at 11 work for you?"), time: t("10:42", "10:42"),
    messages: [
      { from: "system", text: t("بدأت المحادثة بعد انتقال طلبك إلى القائمة المختصرة", "Conversation opened when your application was shortlisted"), time: "" },
      { from: "them", text: t("مرحباً، أعجبنا مشروع لوحة الخدمات في ملفك. نود دعوتك لمقابلة مرئية مع الفريق.", "Hello, we liked the services dashboard project in your profile. We'd like to invite you to a video interview with the team."), time: "09:58" },
      { from: "me", text: t("شكراً لكم، يسعدني ذلك. ما الأوقات المتاحة؟", "Thank you, I'd be glad to. Which times are available?"), time: "10:15" },
      { from: "them", text: t("أرسلت لك وصف المهام المتوقعة في المقابلة.", "I've sent you a brief of what the interview covers."), time: "10:40", attachment: { name: "interview-brief.pdf", size: "240 KB" } },
      { from: "them", text: t("هل يناسبك الثلاثاء الساعة 11؟", "Does Tuesday at 11 work for you?"), time: "10:42" },
    ],
  },
  {
    id: "m2", kind: "teams", with: t("فريق رَوْح للتطبيقات", "Rawh Apps team"), role: t("4 أعضاء", "4 members"), unread: 0,
    last: t("خالد: رفعت النسخة الجديدة على المتجر", "Khalid: the new build is on the store"), time: t("أمس", "Yesterday"),
    messages: [
      { from: "them", text: t("رفعت النسخة الجديدة على المتجر، جربوها قبل العرض.", "The new build is on the store, try it before the launch."), time: "18:20" },
      { from: "me", text: t("ممتاز، سأراجع شاشة الدفع الليلة.", "Great, I'll review the payment screen tonight."), time: "18:31" },
    ],
  },
  {
    id: "m3", kind: "applications", with: t("ماجد العنزي", "Majed Alanazi"), role: t("بيت الخبرة المالية · محلل بيانات", "Bait Al Khebra · Data analyst"), unread: 0,
    last: t("استلمنا طلبك وهو قيد المراجعة", "We received your application and it's under review"), time: t("4 ديسمبر", "4 Dec"),
    messages: [{ from: "them", text: t("استلمنا طلبك وهو قيد المراجعة. سنعود إليك خلال أسبوع.", "We received your application and it's under review. We'll get back to you within a week."), time: "13:05" }],
  },
  {
    id: "m4", kind: "coop", with: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain"), role: t("المشرف الأكاديمي", "Academic supervisor"), unread: 1,
    last: t("اعتمدت سجل الأسبوع السابع", "I've approved your week 7 log"), time: t("3 ديسمبر", "3 Dec"),
    messages: [{ from: "them", text: t("اعتمدت سجل الأسبوع السابع. أضف أرقاماً عن أثر عملك في السجل القادم.", "I've approved your week 7 log. Add numbers on the impact of your work in the next one."), time: "11:12" }],
  },
]

/* ---------- Teams ---------- */

export type Team = { id: string; name: Txt; field: Txt; members: string[]; skills: string[]; city: string; state: "forming" | "active" | "disbanded"; projects: number; about: Txt }

export const TEAMS: Team[] = [
  { id: "t1", name: t("فريق رَوْح للتطبيقات", "Rawh Apps"), field: t("تطبيقات الجوال", "Mobile apps"), members: ["p1", "p8", "p5", "p3"], skills: ["Flutter", "React", "Figma", "Node.js"], city: "khobar", state: "active", projects: 7, about: t("فريق من أربعة يبني تطبيقات خدمات للشركات الناشئة في المنطقة الشرقية.", "A team of four building service apps for startups in the Eastern Province.") },
  { id: "t2", name: t("بيانات الشرقية", "Sharqiya Data"), field: t("تحليل البيانات", "Data analytics"), members: ["p2", "p9", "p11"], skills: ["Python", "Power BI", "SQL"], city: "dammam", state: "active", projects: 4, about: t("لوحات متابعة وتقارير للجهات التي تبدأ رحلتها مع البيانات.", "Dashboards and reports for organisations starting out with data.") },
  { id: "t3", name: t("شمس للهندسة", "Shams Engineering"), field: t("الطاقة الشمسية", "Solar energy"), members: ["p4", "p12", "p10"], skills: ["PVsyst", "AutoCAD", "MATLAB"], city: "ahsa", state: "forming", projects: 1, about: t("تصميم أنظمة شمسية صغيرة للمزارع والمنازل في الأحساء.", "Small solar systems for farms and homes in Al-Ahsa.") },
  { id: "t4", name: t("درع", "Dir'"), field: t("الأمن السيبراني", "Cyber security"), members: ["p6", "p3"], skills: ["SOC", "Pen testing"], city: "riyadh", state: "active", projects: 9, about: t("اختبارات اختراق ومراجعة ضوابط للمنشآت المتوسطة.", "Penetration tests and control reviews for mid-size companies.") },
]

/* ---------- Campaigns (one builder, three owners) ---------- */

export type CampaignState = "draft" | "active" | "paused" | "ended" | "archived" | "review"
export type Campaign = { id: string; owner: "individual" | "company" | "university"; type: Txt; title: Txt; state: CampaignState; reach: number; responses: number; days: number }

export const CAMPAIGN_STATES: Record<CampaignState, Txt> = {
  draft: t("مسودة", "Draft"),
  active: t("نشطة", "Active"),
  paused: t("موقوفة", "Paused"),
  ended: t("منتهية", "Ended"),
  archived: t("مؤرشفة", "Archived"),
  review: t("قيد المراجعة", "Pending review"),
}

export const CAMPAIGNS: Campaign[] = [
  { id: "cp1", owner: "individual", type: t("متاح لفرص العمل", "Open to work"), title: t("أبحث عن دور واجهات أمامية في الشرقية", "Looking for a front-end role in the Eastern Province"), state: "active", reach: 1840, responses: 6, days: 9 },
  { id: "cp2", owner: "individual", type: t("استعراض مشاريع", "Project showcase"), title: t("لوحة الخدمات البلدية", "Municipal services dashboard"), state: "draft", reach: 0, responses: 0, days: 1 },
  { id: "cp3", owner: "individual", type: t("شهادات وإنجازات", "Certificates and achievements"), title: t("شهادة AWS Cloud Practitioner", "AWS Cloud Practitioner certificate"), state: "ended", reach: 920, responses: 2, days: 48 },
  { id: "cp4", owner: "individual", type: t("مقالات وتجارب", "Articles and experiences"), title: t("ما تعلمته من أول تدريب تعاوني", "What my first co-op taught me"), state: "paused", reach: 410, responses: 1, days: 20 },
  { id: "cp5", owner: "company", type: t("استقطاب", "Recruitment"), title: t("خريجو علوم الحاسب 2026", "Computer science graduates 2026"), state: "active", reach: 5200, responses: 143, days: 12 },
  { id: "cp6", owner: "company", type: t("استقطاب", "Recruitment"), title: t("برنامج التدريب التعاوني الصيفي", "Summer co-op programme"), state: "paused", reach: 2100, responses: 61, days: 30 },
  { id: "cp7", owner: "company", type: t("استقطاب", "Recruitment"), title: t("مهندسو البيانات", "Data engineers"), state: "draft", reach: 0, responses: 0, days: 2 },
  { id: "cp8", owner: "company", type: t("استقطاب", "Recruitment"), title: t("معرض الشرقية للتوظيف", "Eastern Province career fair"), state: "ended", reach: 7400, responses: 212, days: 70 },
  { id: "cp13", owner: "university", type: t("رسالة ماجستير", "Master's thesis"), title: t("خوارزمية هجينة لترشيد الري الذكي في واحات الأحساء", "A hybrid algorithm for smart irrigation in the Al-Ahsa oases"), state: "active", reach: 1840, responses: 46, days: 12 },
  { id: "cp9", owner: "university", type: t("براءة اختراع", "Patent"), title: t("طلاء نانوي يقلل حرارة الألواح الشمسية", "Nano-coating that cools solar panels"), state: "active", reach: 3300, responses: 9, days: 15 },
  { id: "cp10", owner: "university", type: t("رسالة دكتوراه", "PhD thesis"), title: t("التنبؤ بالطلب على المياه في الأحساء", "Forecasting water demand in Al-Ahsa"), state: "review", reach: 0, responses: 0, days: 3 },
  { id: "cp11", owner: "university", type: t("رسالة ماجستير", "Master's thesis"), title: t("نموذج عربي لفرز السير الذاتية", "An Arabic model for CV screening"), state: "draft", reach: 0, responses: 0, days: 1 },
  { id: "cp12", owner: "university", type: t("براءة اختراع", "Patent"), title: t("مستشعر رطوبة منخفض التكلفة للنخيل", "Low-cost moisture sensor for palms"), state: "ended", reach: 2800, responses: 14, days: 120 },
]

/* ---------- Notifications per role ---------- */

export type Notice = { id: string; kind: Txt; text: Txt; days: number; unread?: boolean; href: string }

export const NOTICES: Record<"individual" | "student" | "company" | "university" | "faculty" | "investor", Notice[]> = {
  individual: [
    { id: "n1", kind: t("الطلبات", "Applications"), text: t("انتقل طلبك لدى نماء الرقمية إلى مرحلة المقابلة", "Your Namaa Digital application moved to interview"), days: 0, unread: true, href: "/me/applications/a1" },
    { id: "n2", kind: t("الدعوات", "Invitations"), text: t("دعتك بيت الخبرة المالية للتقديم على محلل بيانات", "Bait Al Khebra invited you to apply for Data analyst"), days: 0, unread: true, href: "/me" },
    { id: "n3", kind: t("الرسائل", "Messages"), text: t("رسالة جديدة من هند السالم", "New message from Hind Alsalem"), days: 0, href: "/me/messages" },
    { id: "n4", kind: t("الوظائف", "Jobs"), text: t("3 وظائف جديدة تطابق قيمتك السوقية", "3 new jobs match your market value"), days: 2, href: "/me/jobs" },
    { id: "n5", kind: t("الملف", "Profile"), text: t("ارتفعت جاهزية سيرتك إلى 82٪", "Your CV readiness rose to 82%"), days: 4, href: "/me/cv" },
  ],
  student: [
    { id: "s1", kind: t("التدريب", "Co-op"), text: t("سجل الأسبوع الثامن مستحق الخميس", "Week 8 log is due on Thursday"), days: 0, unread: true, href: "/me/coop" },
    { id: "s2", kind: t("التدريب", "Co-op"), text: t("اعتمد د. أحمد البوعينين سجل الأسبوع السابع", "Dr. Ahmed Albuainain approved your week 7 log"), days: 1, unread: true, href: "/me/coop" },
    { id: "s3", kind: t("الجامعة", "University"), text: t("فرصة تدريب جديدة من جامعتك لدى أفق للطاقة", "New co-op from your university at Ofoq Energy"), days: 2, href: "/me/jobs" },
    { id: "s4", kind: t("الطلبات", "Applications"), text: t("تم استلام طلبك لدى نماء الرقمية", "Namaa Digital received your application"), days: 5, href: "/me/applications" },
  ],
  company: [
    { id: "k1", kind: t("المتقدمون", "Applicants"), text: t("4 متقدمين جدد على متدرب تعاوني: تطوير برمجيات", "4 new applicants for Co-op trainee: software development"), days: 0, unread: true, href: "/company/applicants" },
    { id: "k2", kind: t("الوظائف", "Jobs"), text: t("تمت الموافقة على إعلان مصمم تجربة مستخدم", "Your UX designer post was approved"), days: 0, unread: true, href: "/company/jobs" },
    { id: "k3", kind: t("الرسائل", "Messages"), text: t("ردت سارة الغامدي على موعد المقابلة", "Sara Alghamdi replied about the interview"), days: 1, href: "/company/messages" },
    { id: "k4", kind: t("الاشتراك", "Billing"), text: t("يتجدد اشتراكك السنوي بعد 12 يوماً", "Your yearly plan renews in 12 days"), days: 3, href: "/company/billing" },
  ],
  university: [
    { id: "u1", kind: t("التوثيق", "Verification"), text: t("6 طلبات توثيق شهادات جديدة", "6 new certificate verification requests"), days: 0, unread: true, href: "/university/verifications" },
    { id: "u2", kind: t("الشراكات", "Partnerships"), text: t("طلب ترخيص من أفق للطاقة على براءة الطلاء النانوي", "Licence request from Ofoq Energy on the nano-coating patent"), days: 1, unread: true, href: "/university/campaigns" },
    { id: "u3", kind: t("التدريب", "Co-op"), text: t("14 سجلاً أسبوعياً بانتظار المشرفين", "14 weekly logs waiting for supervisors"), days: 2, href: "/university/coop" },
    { id: "u4", kind: t("التوظيف", "Employment"), text: t("سجلت نماء الرقمية توظيف خريج من قسم علوم الحاسب", "Namaa Digital recorded a hire from Computer Science"), days: 4, href: "/university" },
  ],
  faculty: [
    { id: "f1", kind: t("السجلات", "Logs"), text: t("أرسلت حصة النعيم سجل الأسبوع الثامن", "Hessa Alnaim submitted her week 8 log"), days: 0, unread: true, href: "/supervisor/logs" },
    { id: "f2", kind: t("الزيارات", "Visits"), text: t("زيارة ميدانية لنماء الرقمية غداً 10:00", "Field visit to Namaa Digital tomorrow at 10:00"), days: 0, unread: true, href: "/supervisor/visits" },
    { id: "f3", kind: t("الرسائل", "Messages"), text: t("رسالة من م. سلطان الدوسري", "Message from Eng. Sultan Aldossary"), days: 2, href: "/supervisor/messages" },
  ],
  investor: [
    { id: "i1", kind: t("المحفظة", "Portfolio"), text: t("تحديث الربع الثالث من رحلاتي", "Q3 update from Rihlati"), days: 0, unread: true, href: "/investor/updates" },
    { id: "i2", kind: t("المستندات", "Documents"), text: t("أُضيف تقرير الأداء السنوي لحاضنة موك هب", "The incubator's annual report was added"), days: 2, href: "/investor/documents" },
    { id: "i3", kind: t("الاجتماعات", "Meetings"), text: t("تأكد موعد اجتماع المتابعة الأحد 14 ديسمبر", "Follow-up meeting confirmed for Sun 14 Dec"), days: 3, href: "/investor/meetings" },
  ],
}

const companyChats: Conversation[] = [
  {
    id: "k1", kind: "applications", with: t("سارة الغامدي", "Sara Alghamdi"), role: t("مطور واجهات أمامية · مقابلة", "Front-end developer · Interview"), unread: 1, pinned: true,
    last: t("الثلاثاء الساعة 11 يناسبني، شكراً", "Tuesday at 11 works for me, thank you"), time: t("10:51", "10:51"),
    messages: [
      { from: "system", text: t("انتقلت سارة إلى مرحلة المقابلة", "Sara moved to the interview stage"), time: "" },
      { from: "me", text: t("مرحباً سارة، نود دعوتك لمقابلة مرئية مع الفريق. هل يناسبك الثلاثاء الساعة 11؟", "Hello Sara, we'd like to invite you to a video interview with the team. Does Tuesday at 11 work?"), time: "10:42" },
      { from: "them", text: t("الثلاثاء الساعة 11 يناسبني، شكراً", "Tuesday at 11 works for me, thank you"), time: "10:51" },
    ],
  },
  {
    id: "k2", kind: "teams", with: t("فريق رَوْح للتطبيقات", "Rawh Apps team"), role: t("عرض مشروع تطبيق العملاء", "Customer app project proposal"), unread: 0,
    last: t("أرفقنا عرض السعر والجدول الزمني", "We've attached the quote and timeline"), time: t("أمس", "Yesterday"),
    messages: [{ from: "them", text: t("أرفقنا عرض السعر والجدول الزمني لمشروع تطبيق العملاء.", "We've attached the quote and timeline for the customer app project."), time: "16:02", attachment: { name: "rawh-proposal.pdf", size: "1.2 MB" } }],
  },
  {
    id: "k3", kind: "applications", with: t("حصة النعيم", "Hessa Alnaim"), role: t("متدرب تعاوني · جديد", "Co-op trainee · New"), unread: 0,
    last: t("شكراً لكم على الفرصة", "Thank you for the opportunity"), time: t("5 ديسمبر", "5 Dec"),
    messages: [{ from: "them", text: t("شكراً لكم على الفرصة، أرفقت خطاب الجامعة.", "Thank you for the opportunity, I've attached the university letter."), time: "09:30", attachment: { name: "iau-coop-letter.pdf", size: "180 KB" } }],
  },
]

const universityChats: Conversation[] = [
  { id: "u1", kind: "applications", with: t("أفق للطاقة", "Ofoq Energy"), role: t("طلب ترخيص · براءة الطلاء النانوي", "Licence request · nano-coating patent"), unread: 1, pinned: true, last: t("نقترح اجتماعاً مع الباحث الرئيسي", "We suggest a meeting with the lead researcher"), time: t("11:20", "11:20"), messages: [{ from: "them", text: t("نقترح اجتماعاً مع الباحث الرئيسي لمناقشة شروط الترخيص.", "We suggest a meeting with the lead researcher to discuss licence terms."), time: "11:20" }] },
  { id: "u2", kind: "coop", with: t("م. سلطان الدوسري", "Eng. Sultan Aldossary"), role: t("نماء الرقمية · جهة تدريب", "Namaa Digital · Co-op provider"), unread: 0, last: t("نستطيع استقبال 6 متدربين الفصل القادم", "We can host 6 trainees next term"), time: t("أمس", "Yesterday"), messages: [{ from: "them", text: t("نستطيع استقبال 6 متدربين الفصل القادم في الخبر.", "We can host 6 trainees next term in Khobar."), time: "14:05" }] },
]

const facultyChats: Conversation[] = [
  { id: "f1", kind: "coop", with: t("حصة النعيم", "Hessa Alnaim"), role: t("متدربة · نماء الرقمية", "Trainee · Namaa Digital"), unread: 1, pinned: true, last: t("أرسلت سجل الأسبوع الثامن", "I've sent my week 8 log"), time: t("09:12", "09:12"), messages: [{ from: "them", text: t("أرسلت سجل الأسبوع الثامن، وأضفت أرقام التقرير الشهري.", "I've sent my week 8 log and added the monthly report numbers."), time: "09:12" }] },
  { id: "f2", kind: "coop", with: t("م. سلطان الدوسري", "Eng. Sultan Aldossary"), role: t("مشرف جهة التدريب", "Workplace supervisor"), unread: 0, last: t("بانتظاركم غداً الساعة 10", "Expecting you tomorrow at 10"), time: t("أمس", "Yesterday"), messages: [{ from: "them", text: t("بانتظاركم غداً الساعة 10 للزيارة الميدانية.", "Expecting you tomorrow at 10 for the field visit."), time: "15:40" }] },
]

const investorChats: Conversation[] = [
  { id: "i1", kind: "applications", with: t("فريق موك هب", "MockHub team"), role: t("علاقات المستثمرين، موك هب", "Investor relations, MockHub"), unread: 1, pinned: true, last: t("أرسلت لكم تقرير الربع الثالث", "I've sent you the Q3 report"), time: t("10:05", "10:05"), messages: [{ from: "them", text: t("أرسلت لكم تقرير الربع الثالث لرحلاتي.", "I've sent you the Q3 report for Rihlati."), time: "10:05", attachment: { name: "rihlati-q3-2026.pdf", size: "2.4 MB" } }] },
]

export function conversationsFor(role: string): Conversation[] {
  if (role === "company") return companyChats
  if (role === "university") return universityChats
  if (role === "faculty") return facultyChats
  if (role === "investor") return investorChats
  if (role === "student") return CONVERSATIONS
  return CONVERSATIONS.filter((c) => c.kind !== "coop")
}
