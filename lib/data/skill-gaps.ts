import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/*
 * Skill gaps for the university portal: what workplace supervisors said about
 * the university's co-op trainees, per programme and skill, against every
 * trainee in the same major on MockHub. Below ten ratings nothing is shown.
 */

export const GAP_SKILLS: Txt[] = [
  t("المعرفة التخصصية", "Subject knowledge"),
  t("الأدوات والبرمجيات", "Tools and software"),
  t("النمذجة والتصميم", "Modelling and design"),
  t("حل المشكلات", "Problem solving"),
  t("التواصل والعرض", "Communication"),
  t("الكتابة المهنية", "Professional writing"),
]

export type GapProgramme = { id: string; name: Txt; ratings: number; companies: number; v: number[] | null; b: number[] | null }
export const GAP_PROGRAMMES: GapProgramme[] = [
  { id: "is", name: t("نظم المعلومات", "Information systems"), ratings: 14, companies: 6, v: [3.9, 4.1, 2.4, 3.6, 3.7, 3.3], b: [3.7, 3.7, 3.5, 3.5, 3.6, 3.4] },
  { id: "cs", name: t("علوم الحاسب", "Computer science"), ratings: 22, companies: 9, v: [3.8, 3.9, 3.4, 3.7, 3.1, 2.7], b: [3.7, 3.8, 3.5, 3.6, 3.4, 3.3] },
  { id: "acc", name: t("المحاسبة", "Accounting"), ratings: 11, companies: 5, v: [3.7, 2.6, 3.2, 3.4, 3.6, 3.5], b: [3.6, 3.4, 3.3, 3.4, 3.5, 3.4] },
  { id: "hr", name: t("إدارة الموارد البشرية", "Human resources"), ratings: 9, companies: 4, v: null, b: null },
  { id: "ee", name: t("الهندسة الكهربائية", "Electrical engineering"), ratings: 12, companies: 5, v: [3.6, 3.0, 3.5, 3.8, 2.9, 3.2], b: [3.6, 3.4, 3.5, 3.6, 3.3, 3.3] },
  { id: "ce", name: t("الهندسة المدنية", "Civil engineering"), ratings: 10, companies: 4, v: [3.9, 2.5, 3.6, 3.5, 3.4, 3.1], b: [3.7, 3.3, 3.5, 3.5, 3.4, 3.3] },
]

export type GapRecommendation = { key: string; course: Txt; why: Txt[]; said: Txt; level: Txt }
/** Keyed "programme-skill". A suggestion exists only where the gap is wide and the course fits the programme. */
export const GAP_RECOMMENDATIONS: GapRecommendation[] = [
  { key: "is-2", course: t("نمذجة البيانات للأعمال", "Data modelling for business"), level: t("اختياري · 3 ساعات · المستوى السادس", "Elective · 3 hours · Level 6"), said: t("تحتاج مساعدة في ربط الجداول وتصميم المخطط من الصفر.", "Need help linking tables and designing a schema from scratch."), why: [t("يوافق مخرج التعلم الرابع في خطة نظم المعلومات", "Fits learning outcome 4 of the information systems plan"), t("مطلوب في 27 فرصة مفتوحة الآن", "Asked for in 27 open roles right now"), t("ثلاث شركات تعرض مشاريع تطبيقية له", "Three companies offer applied projects for it")] },
  { key: "cs-5", course: t("الكتابة التقنية والتوثيق", "Technical writing and documentation"), level: t("اختياري · ساعتان · المستوى الخامس", "Elective · 2 hours · Level 5"), said: t("الكود جيد، لكن التوثيق وتقارير المهام مختصرة وغير واضحة.", "The code is good, but documentation and task reports are short and unclear."), why: [t("يوافق مخرج التواصل المهني في خطة علوم الحاسب", "Fits the professional communication outcome of the computer science plan"), t("يطلبه 7 من 9 شركات قيّمت طلابكم", "Asked for by 7 of the 9 companies that rated your students")] },
  { key: "acc-1", course: t("أنظمة تخطيط الموارد في المحاسبة", "ERP systems in accounting"), level: t("إجباري مقترح · 3 ساعات · المستوى السابع", "Proposed core · 3 hours · Level 7"), said: t("يعرفون المعايير جيداً، ويحتاجون وقتاً طويلاً لتعلم نظام الشركة.", "They know the standards well, but take a long time to learn the company's system."), why: [t("يوافق مخرج التطبيقات المحاسبية في الخطة", "Fits the accounting applications outcome of the plan"), t("يظهر SAP في 64% من وظائف المحاسبة على موك هب", "SAP appears in 64% of accounting jobs on MockHub")] },
  { key: "ce-1", course: t("إدارة المشاريع بـ Primavera", "Project management with Primavera"), level: t("اختياري · 3 ساعات · المستوى الثامن", "Elective · 3 hours · Level 8"), said: t("الحسابات الإنشائية قوية، والجدولة على البرامج ضعيفة.", "Structural calculations are strong; scheduling in software is weak."), why: [t("يوافق مخرج إدارة المشاريع الإنشائية", "Fits the construction project management outcome"), t("تطلبه 3 من 4 شركات هندسية قيّمت طلابكم", "Asked for by 3 of the 4 engineering companies that rated your students")] },
]

/** A short note for cells without a course suggestion. */
export function gapNote(diff: number): Txt {
  if (diff >= 0.3) return t("أعلى من التخصص. شاركوا ما يعمل هنا مع بقية البرامج.", "Above the major. Share what works here with the other programmes.")
  if (diff > -0.3) return t("في مستوى التخصص على موك هب. لا شيء يستدعي تغييراً الآن.", "In line with the major on MockHub. Nothing calls for a change now.")
  return t("أقل من التخصص، لكن الفجوة لم تتسع بعد لتستدعي مقرراً. نتابعها مع تقييمات الفصل القادم.", "Below the major, but not wide enough to call for a course yet. We'll follow it with next term's ratings.")
}
