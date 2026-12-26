import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/*
 * The support inbox: conversations people, companies and universities start
 * from "Contact support" in their portal. Staff replies, notes, assignment and
 * status are stored on top of these threads (lib/server/admin-store.ts).
 */

export type SupportParty = "person" | "company" | "university"
export type SupportStatus = "open" | "waiting" | "solved"
export type SupportProduct = "jobs" | "seerah" | "incubator" | "hub"

/** user: the person who wrote in; staff: a reply they see; note: internal, only staff see it. */
export type SupportMessage = { id: string; from: "user" | "staff" | "note"; text: Txt; at: number; by?: string }

export type SupportThread = {
  id: string
  party: SupportParty
  name: Txt
  /** The workspace they wrote from, when it isn't a personal account. */
  org?: Txt
  email: string
  subject: Txt
  product: SupportProduct
  status: SupportStatus
  /** Staff email, or undefined when no one has picked it up. */
  assignee?: string
  messages: SupportMessage[]
}

export const SUPPORT_PARTY: Record<SupportParty, Txt> = {
  person: t("فرد", "Person"),
  company: t("منشأة", "Company"),
  university: t("جامعة", "University"),
}

export const SUPPORT_STATUS: Record<SupportStatus, Txt> = {
  open: t("مفتوحة", "Open"),
  waiting: t("بانتظار ردهم", "Waiting on them"),
  solved: t("محلولة", "Solved"),
}

export const SUPPORT_PRODUCT: Record<SupportProduct, Txt> = {
  jobs: t("وظائف موك هب", "MockHub Jobs"),
  seerah: t("سيرة موك هب", "MockHub Seerah"),
  incubator: t("حاضنة موك هب الرقمية", "MockHub Digital Incubator"),
  hub: t("مجموعة موك هب", "MockHub Group"),
}

/** A colleague on the support team, so "mine" and "unassigned" both have threads to show. */
export const SUPPORT_COLLEAGUE = "maha.support@mockhub.example.com"

/** How staff appear in a thread. Anyone else shows by the first part of their email. */
export const STAFF_NAMES: Record<string, Txt> = {
  [SUPPORT_COLLEAGUE]: t("مها من الدعم", "Maha, support"),
  "support@mockhub.example.com": t("فريق الدعم", "Support team"),
}

const at = (day: number, h: number, m: number) => Date.UTC(2026, 11, day, h - 3, m)

export const SUPPORT_THREADS: SupportThread[] = [
  {
    id: "st1", party: "person", name: t("ريم الشهري", "Reem Alshehri"), email: "reem.alshehri@example.com", product: "jobs", status: "open",
    subject: t("لا تظهر شهادتي في الملف", "My certificate doesn't show on my profile"),
    messages: [
      { id: "st1-1", from: "user", at: at(8, 9, 14), text: t("السلام عليكم، رفعت شهادة PMP أمس ولا تظهر في ملفي المهني حتى الآن.", "Hello, I uploaded my PMP certificate yesterday and it still doesn't show on my profile.") },
      { id: "st1-2", from: "user", at: at(8, 9, 16), text: t("الملف بصيغة PDF وحجمه 1.2 ميغابايت.", "The file is a PDF, 1.2 MB.") },
    ],
  },
  {
    id: "st3", party: "company", name: t("لمى العمري", "Lama Alomari"), org: t("نماء الرقمية", "Namaa Digital"), email: "lama@namaa.example.com", product: "jobs", status: "open",
    subject: t("إضافة مسؤولة توظيف ثانية", "Adding a second recruiter"),
    messages: [
      { id: "st3-1", from: "user", at: at(8, 8, 2), text: t("دعونا زميلتنا هيفاء إلى مساحة المنشأة لكن الدعوة تقول إنها منتهية.", "We invited our colleague Haifa to the company workspace but the invitation says it has expired.") },
      { id: "st3-2", from: "note", by: SUPPORT_COLLEAGUE, at: at(8, 8, 20), text: t("الدعوة أُرسلت قبل 9 أيام، والدعوات تنتهي بعد 7. يكفي إرسالها من جديد.", "The invitation went out 9 days ago and invitations expire after 7. Sending it again is enough.") },
    ],
    assignee: SUPPORT_COLLEAGUE,
  },
  {
    id: "st4", party: "university", name: t("د. سامي الدوسري", "Dr. Sami Aldossary"), org: t("جامعة الإمام عبدالرحمن", "IAU"), email: "career@iau.example.com", product: "jobs", status: "open",
    subject: t("رفع قائمة الخريجين", "Uploading the graduate list"),
    messages: [
      { id: "st4-1", from: "user", at: at(7, 13, 40), text: t("نحاول رفع قائمة خريجي الفصل الأول، والنظام يرفض 112 صفاً بسبب رقم الهوية.", "We're uploading the first-term graduate list and 112 rows are rejected over the ID number.") },
      { id: "st4-2", from: "staff", by: SUPPORT_COLLEAGUE, at: at(7, 14, 5), text: t("أهلاً د. سامي، هل يمكنك إرسال صف واحد من الصفوف المرفوضة بعد حذف رقم الهوية منه؟", "Hello Dr. Sami, could you send one of the rejected rows with the ID number removed?") },
      { id: "st4-3", from: "user", at: at(8, 7, 55), text: t("أرسلته لكم على بريد الدعم. لاحظنا أن الأرقام التي تبدأ بصفر تختفي.", "I've sent it to the support email. We noticed numbers starting with zero lose it.") },
    ],
  },
  {
    id: "st5", party: "person", name: t("عبدالله المطيري", "Abdullah Almutairi"), email: "a.mutairi@example.com", product: "seerah", status: "waiting",
    subject: t("بطاقة سيرة لا تفتح الملف", "Seerah card doesn't open the profile"),
    messages: [
      { id: "st5-1", from: "user", at: at(6, 18, 10), text: t("وصلتني بطاقة سيرة، وعند تقريبها من الجوال لا يحدث شيء.", "My Seerah card arrived, and nothing happens when I hold it to my phone.") },
      { id: "st5-2", from: "staff", by: "support@mockhub.example.com", at: at(6, 18, 42), text: t("شكراً عبدالله. هل خاصية NFC مفعلة في جوالك؟ في الآيفون تُقرأ البطاقة من أعلى الجهاز.", "Thank you Abdullah. Is NFC on in your phone? On an iPhone the card is read at the top of the device.") },
    ],
    assignee: SUPPORT_COLLEAGUE,
  },
  {
    id: "st6", party: "company", name: t("بندر القحطاني", "Bandar Alqahtani"), org: t("قمة للمقاولات", "Qimma Contracting"), email: "talent@qimma.example.com", product: "jobs", status: "open",
    subject: t("متى يُوثَّق سجلنا التجاري؟", "When will our CR be verified?"),
    messages: [
      { id: "st6-1", from: "user", at: at(8, 10, 30), text: t("رفعنا السجل التجاري قبل ثلاثة أيام، وإعلاناتنا ما زالت بانتظار المراجعة.", "We uploaded our commercial registration three days ago and our posts are still awaiting review.") },
    ],
  },
  {
    id: "st7", party: "person", name: t("نورة الغامدي", "Noura Alghamdi"), email: "noura.ghamdi@example.com", product: "incubator", status: "waiting",
    subject: t("تعديل طلب الاحتضان", "Editing an incubator application"),
    messages: [
      { id: "st7-1", from: "user", at: at(5, 11, 0), text: t("أرسلت طلب احتضان لمشروعي ونسيت إرفاق العرض التقديمي.", "I sent an incubator application for my project and forgot to attach the pitch deck.") },
      { id: "st7-2", from: "staff", by: "support@mockhub.example.com", at: at(5, 12, 15), text: t("لا بأس يا نورة، أرسلي العرض هنا وسنضيفه إلى طلبك.", "No problem Noura, send the deck here and we'll add it to your application.") },
    ],
  },
  {
    id: "st2", party: "company", name: t("هند السبيعي", "Hind Alsubaie"), org: t("بيت الخبرة المالية", "Bait Al Khebra"), email: "billing@khebra.example.com", product: "jobs", status: "solved",
    subject: t("تعديل بيانات الفاتورة الضريبية", "Change tax invoice details"),
    messages: [
      { id: "st2-1", from: "user", at: at(7, 9, 5), text: t("نحتاج تعديل الرقم الضريبي في فاتورة نوفمبر.", "We need the VAT number changed on the November invoice.") },
      { id: "st2-2", from: "staff", by: SUPPORT_COLLEAGUE, at: at(7, 10, 20), text: t("عُدّلت الفاتورة وأُعيد إرسالها إلى billing@khebra.example.com.", "The invoice is corrected and was sent again to billing@khebra.example.com.") },
      { id: "st2-3", from: "user", at: at(7, 10, 41), text: t("وصلت، شكراً لكم.", "Received, thank you.") },
    ],
    assignee: SUPPORT_COLLEAGUE,
  },
]

/** Saved replies: one tap puts the text in the composer, staff edit before sending. */
export const SAVED_REPLIES: { id: string; title: Txt; body: Txt }[] = [
  { id: "hello", title: t("ترحيب واستلام", "Greeting"), body: t("أهلاً بك، وصلتنا رسالتك ونعمل عليها الآن. سنعود إليك خلال يوم عمل.", "Hello, we have your message and are on it now. We'll come back to you within one working day.") },
  { id: "details", title: t("طلب تفاصيل", "Ask for details"), body: t("شكراً لك. هل يمكنك إرسال لقطة شاشة لما يظهر لك، ونوع الجهاز والمتصفح؟", "Thank you. Could you send a screenshot of what you see, and your device and browser?") },
  { id: "invite", title: t("إعادة إرسال دعوة", "Resend an invitation"), body: t("الدعوات تنتهي بعد 7 أيام. أرسلها مرة أخرى من الإعدادات ← الفريق، وستصل خلال دقائق.", "Invitations expire after 7 days. Send it again from Settings → Team and it will arrive within minutes.") },
  { id: "verify", title: t("مدة التوثيق", "Verification time"), body: t("نراجع السجل التجاري خلال يومي عمل. ستصلك رسالة فور الانتهاء، وتظهر إعلاناتكم تلقائياً بعد التوثيق.", "We review commercial registrations within two working days. You'll get a message as soon as it's done, and your posts go live automatically.") },
  { id: "solved", title: t("إغلاق بعد الحل", "Closing"), body: t("سعدنا بخدمتك. إن احتجت أي شيء آخر فاكتب لنا هنا في أي وقت.", "Glad we could help. If you need anything else, write to us here any time.") },
]
