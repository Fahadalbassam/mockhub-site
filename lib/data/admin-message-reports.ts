import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/*
 * Reported messages. Staff never browse private conversations: a report
 * carries only the reported message and two messages either side of it.
 */

export type ReportedLine = { from: "sender" | "reporter"; text: Txt; time: string }

export type MessageReport = {
  id: string
  /** Where the conversation happened. */
  context: Txt
  sender: { id: string; name: Txt; kind: Txt }
  reporter: { name: Txt; kind: Txt }
  reason: Txt
  days: number
  before: ReportedLine[]
  message: ReportedLine
  after: ReportedLine[]
}

export const MESSAGE_REPORT_DECISIONS = ["removed", "warned", "dismissed"] as const
export type MessageReportDecision = (typeof MESSAGE_REPORT_DECISIONS)[number]

export const MESSAGE_REPORT_LABELS: Record<MessageReportDecision, Txt> = {
  removed: t("أُزيلت الرسالة", "Message removed"),
  warned: t("نُبّه المرسل", "Sender warned"),
  dismissed: t("رُفض البلاغ", "Dismissed"),
}

export const MESSAGE_REPORTS: MessageReport[] = [
  {
    id: "mr1", days: 0,
    context: t("محادثة طلب توظيف · وظائف موك هب", "Job application chat · MockHub Jobs"),
    sender: { id: "nakheel", name: t("نخيل للتجارة", "Nakheel Trading"), kind: t("منشأة", "Company") },
    reporter: { name: t("فيصل الملحم", "Faisal Almulhim"), kind: t("فرد", "Person") },
    reason: t("طلب رسوم مقابل المقابلة", "Asked for a fee for the interview"),
    before: [
      { from: "sender", text: t("أهلاً فيصل، اطلعنا على ملفك ونود ترتيب مقابلة.", "Hello Faisal, we've seen your profile and would like to arrange an interview."), time: "10:02" },
      { from: "reporter", text: t("ممتاز، متى يناسبكم؟", "Great, when suits you?"), time: "10:05" },
    ],
    message: { from: "sender", text: t("قبل تحديد الموعد نحتاج تحويل 300 ريال رسوم تسجيل، تُسترد بعد التعيين.", "Before we book it we need a 300 riyal registration fee, refunded once you're hired."), time: "10:07" },
    after: [
      { from: "reporter", text: t("لم أسمع بهذا من قبل، هل هو مطلوب فعلاً؟", "I've never heard of this, is it really required?"), time: "10:11" },
      { from: "sender", text: t("نعم، هو إجراء معتاد لدينا لكل المتقدمين.", "Yes, it's our usual step for every applicant."), time: "10:12" },
    ],
  },
  {
    id: "mr2", days: 1,
    context: t("فريق مهني · وظائف موك هب", "Professional team · MockHub Jobs"),
    sender: { id: "p8", name: t("خالد الزهراني", "Khalid Alzahrani"), kind: t("فرد", "Person") },
    reporter: { name: t("أسماء الحربي", "Asma Alharbi"), kind: t("طالبة", "Student") },
    reason: t("أسلوب مسيء", "Abusive language"),
    before: [
      { from: "reporter", text: t("أرسلت الجزء الخاص بي من العرض، هل يمكنك مراجعته؟", "I sent my part of the presentation, could you review it?"), time: "21:30" },
      { from: "sender", text: t("رأيته.", "Saw it."), time: "21:44" },
    ],
    message: { from: "sender", text: t("بصراحة هذا عمل لا يُقدَّم، وأنتِ دائماً تؤخرين الفريق كله.", "Honestly this isn't fit to submit, and you always hold the whole team back."), time: "21:45" },
    after: [
      { from: "reporter", text: t("يمكنك أن تقول ما الذي يحتاج تعديلاً بدل هذا الكلام.", "You could say what needs changing instead of this."), time: "21:49" },
      { from: "sender", text: t("سأعدّله بنفسي.", "I'll fix it myself."), time: "21:52" },
    ],
  },
  {
    id: "mr3", days: 3,
    context: t("محادثة تدريب تعاوني · وظائف موك هب", "Co-op chat · MockHub Jobs"),
    sender: { id: "masar", name: t("مسار للخدمات اللوجستية", "Masar Logistics"), kind: t("منشأة", "Company") },
    reporter: { name: t("حصة النعيم", "Hessa Alnaim"), kind: t("طالبة", "Student") },
    reason: t("طلب رقم جوال شخصي خارج المنصة", "Asked for a personal mobile number off the platform"),
    before: [
      { from: "sender", text: t("تم قبولك مبدئياً في برنامج التدريب الصيفي.", "You've been provisionally accepted to the summer training programme."), time: "13:10" },
      { from: "reporter", text: t("شكراً جزيلاً! ما الخطوة التالية؟", "Thank you so much! What's the next step?"), time: "13:14" },
    ],
    message: { from: "sender", text: t("أرسلي رقم جوالك الشخصي لنكمل على واتساب بدل هنا.", "Send your personal mobile so we can continue on WhatsApp instead of here."), time: "13:15" },
    after: [
      { from: "reporter", text: t("أفضّل أن نكمل هنا إن أمكن.", "I'd rather we continue here if possible."), time: "13:20" },
      { from: "sender", text: t("لا بأس، سنرسل التفاصيل هنا.", "That's fine, we'll send the details here."), time: "13:26" },
    ],
  },
]
