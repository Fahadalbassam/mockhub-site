import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/* Co-op trainees at the company, and the skills a workplace supervisor rates, one at a time. */

export const RATING_LEVELS: Txt[] = [t("لم يبدأ", "Not started"), t("يحتاج مساعدة", "Needs help"), t("مقبول", "Fair"), t("جيد", "Good"), t("متمكن", "Strong")]

export type RatedSkill = { id: string; name: Txt; ask: Txt; parts: Txt[] }
export const IS_SKILLS: RatedSkill[] = [
  { id: "bi", name: t("Power BI ولوحات المؤشرات", "Power BI and dashboards"), ask: t("كيف تبني لوحة مؤشرات يفهمها الفريق؟", "How do they build a dashboard the team understands?"), parts: [t("اختيار المؤشر", "Choosing the measure"), t("التصميم", "Layout"), t("التحديث الآلي", "Automatic refresh")] },
  { id: "sql", name: t("SQL والاستعلامات", "SQL and queries"), ask: t("هل تكتب استعلامات صحيحة وسريعة دون مساعدة؟", "Do they write correct, fast queries without help?"), parts: [t("الربط", "Joins"), t("التجميع", "Aggregation"), t("الأداء", "Performance")] },
  { id: "clean", name: t("تنظيف البيانات", "Data cleaning"), ask: t("هل تكتشف الأخطاء والقيم الناقصة وتعالجها؟", "Do they find and fix errors and missing values?"), parts: [t("القيم الناقصة", "Missing values"), t("التكرار", "Duplicates"), t("توحيد الحقول", "Unifying fields")] },
  { id: "model", name: t("نمذجة البيانات وتصميم قواعدها", "Data modelling and database design"), ask: t("كيف تصمّم مخططاً للبيانات وتربط الجداول في عمل حقيقي؟", "How do they design a schema and link tables in real work?"), parts: [t("ربط الجداول", "Linking tables"), t("تصميم المخطط", "Schema design"), t("التطبيع", "Normalisation")] },
  { id: "present", name: t("عرض النتائج على الفريق", "Presenting results to the team"), ask: t("هل تشرح ما وجدته بوضوح ويفهمه غير المختصين؟", "Do they explain findings clearly to non-specialists?"), parts: [t("الوضوح", "Clarity"), t("الإيجاز", "Brevity"), t("الرد على الأسئلة", "Answering questions")] },
]

export type Trainee = { id: string; name: Txt; major: Txt; uni: Txt; week: number; weeks: number; due: Txt | null; rated?: number[] }
export const COMPANY_TRAINEES: Trainee[] = [
  { id: "t1", name: t("حصة النعيم", "Hessa Alnaim"), major: t("نظم المعلومات", "Information systems"), uni: t("جامعة الإمام عبدالرحمن", "Imam Abdulrahman University"), week: 8, weeks: 28, due: t("تقييم منتصف التدريب", "Mid-term rating") },
  { id: "t2", name: t("ريان الخالدي", "Rayan Alkhalidi"), major: t("علوم الحاسب", "Computer science"), uni: t("جامعة الإمام عبدالرحمن", "Imam Abdulrahman University"), week: 4, weeks: 28, due: null },
  { id: "t3", name: t("منيرة القحطاني", "Muneera Alqahtani"), major: t("نظم المعلومات", "Information systems"), uni: t("جامعة الملك فهد للبترول والمعادن", "KFUPM"), week: 14, weeks: 28, due: null, rated: [4, 4, 5, 3, 4] },
]
