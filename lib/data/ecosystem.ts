import { t } from "./core"
import { CLASSES } from "./campus"
import type { Txt } from "@/lib/i18n"

/*
 * The MockHub life cycle: one graduating class goes once around the loop each year
 * (university → student → company → city → MockHub → academic department → university),
 * and each lap starts a little higher. Figures come from the university's class data.
 */

export type CycleStation = { k: "uni" | "stu" | "co" | "grad" | "mockhub" | "course"; name: Txt; line: Txt }

export const CYCLE_STATIONS: CycleStation[] = [
  { k: "uni", name: t("الجامعة", "University"), line: t("تربط طلابها", "Links its students") },
  { k: "stu", name: t("الطالب", "Student"), line: t("يلمس بطاقته ويتدرب", "Taps a card, starts a co-op") },
  { k: "co", name: t("الشركة", "Company"), line: t("تقيّم وتوظّف", "Rates and hires") },
  { k: "grad", name: t("المدينة", "The city"), line: t("الخريج يعمل فيها براتب أعلى", "Where the graduate works, on a better salary") },
  { k: "mockhub", name: t("موك هب", "MockHub"), line: t("تجمع التقييمات وتقرأ الفجوة", "Gathers ratings, finds the gap") },
  { k: "course", name: t("القسم الأكاديمي", "Academic department"), line: t("يدخل المقرر الخطة الدراسية", "The course joins the study plan") },
]

/** Where each station sits on the scene image, in % of its width and height (from the scene generator). */
export const CYCLE_ANCHORS: { x: number; y: number; side: "left" | "right" | "center" }[][] = [
  [{ x: 14.87, y: 69.44, side: "left" }, { x: 31.88, y: 90.71, side: "left" }, { x: 65.9, y: 90.71, side: "right" }, { x: 82.91, y: 69.44, side: "right" }, { x: 65.9, y: 48.18, side: "right" }, { x: 31.88, y: 48.18, side: "left" }],
  [{ x: 14.87, y: 52.78, side: "left" }, { x: 31.88, y: 74.04, side: "left" }, { x: 65.9, y: 74.04, side: "right" }, { x: 82.91, y: 52.78, side: "right" }, { x: 65.9, y: 31.51, side: "right" }, { x: 31.88, y: 31.51, side: "left" }],
  [{ x: 14.87, y: 36.11, side: "left" }, { x: 31.88, y: 57.37, side: "left" }, { x: 65.9, y: 57.37, side: "right" }, { x: 82.91, y: 36.11, side: "right" }, { x: 65.9, y: 14.85, side: "right" }, { x: 31.88, y: 14.85, side: "left" }],
]

const classes = [CLASSES["2024"], CLASSES["2025"], CLASSES["2026"]]
const partnerHires = (c: (typeof classes)[number]) => c.employers.reduce((s, e) => s + e.n, 0)

export type CycleYear = { name: Txt; course: Txt; note: Txt; rate: number; months: number; salary: number; hires: number }

export const CYCLE_YEARS: CycleYear[] = classes.map((c, i) => ({
  name: [t("السنة الأولى", "Year one"), t("السنة الثانية", "Year two"), t("السنة الثالثة", "Year three")][i],
  course: [t("أول دفعة تُقاس، فلا مقرر بعد", "The first class measured, so no course yet"), t("الكتابة المهنية بالإنجليزية", "Professional writing in English"), t("نمذجة البيانات للأعمال", "Data modelling for business")][i],
  note: [t("الدورة الأولى تجمع البيانات.", "The first lap gathers the data."), t("أول مقرر مقترح يدخل الخطة.", "The first suggested course joins the plan."), t("الدورة الثالثة، والهدف 80٪.", "The third lap, aiming for 80%.")][i],
  rate: Math.round((c.employed / c.tracked) * 100),
  months: c.monthsToJob,
  salary: c.salaryMedian,
  hires: partnerHires(c),
}))

/* ---------- One step, three who gain ---------- */

export type OneStepRow = { title: Txt; sub: Txt; uni: Txt; student: Txt; company: Txt }

export const ONE_STEP: OneStepRow[] = [
  {
    title: t("لمسة بطاقة في يوم المهنة", "A card tap at the careers day"),
    sub: t("بطاقة سيرة على ستاند الشركة", "A Seerah card on the company's stand"),
    uni: t("تُحسب الزيارات والمقابلات في مؤشرات مركز التوظيف.", "Visits and interviews count in the careers office's figures."),
    student: t("يصل ملفه كاملاً وموثّقاً من جامعته، بلا أوراق.", "Their profile arrives whole and verified by the university, no paper."),
    company: t("قائمة متقدمين جاهزة بدل أوراق تُفرز بعد المعرض.", "A ready list of applicants instead of papers to sort after the fair."),
  },
  {
    title: t("تقييم أسبوعي في التدريب", "A weekly co-op rating"),
    sub: t("المشرف يقيّم مهارة واحدة كل مرة", "The supervisor rates one skill at a time"),
    uni: t("يرى المشرف الأكاديمي الأداء أولاً بأول.", "The academic supervisor sees progress as it happens."),
    student: t("يعرف أين يقف قبل أن يتخرج، لا بعده.", "They know where they stand before graduating, not after."),
    company: t("تعرف من تعرض عليه وظيفة حين ينتهي التدريب.", "It knows who to offer a job when the co-op ends."),
  },
  {
    title: t("فجوة تتكرر، فمقرر مقترح", "A repeated gap becomes a course"),
    sub: t("نمذجة البيانات للأعمال · نظم المعلومات", "Data modelling for business · Information systems"),
    uni: t("مقرر يسد الفجوة ويدخل الخطة الدراسية.", "A course that closes the gap joins the study plan."),
    student: t("يتعلم المهارة الناقصة، فترتفع قيمته من 10,100 إلى 10,500 ر.س.", "Learns the missing skill, and their value rises from SAR 10,100 to 10,500."),
    company: t("موظف جديد يحتاج أسابيع تدريب أقل.", "A new hire needs fewer weeks of training."),
  },
  {
    title: t("توظيف عبر وظائف موك هب", "Hiring through MockHub Jobs"),
    sub: t("من الطلب إلى العرض في مكان واحد", "From application to offer in one place"),
    uni: t("نسبة التوظيف من 69٪ إلى 74٪، والهدف 80٪.", "Employment rises from 69% to 74%, aiming for 80%."),
    student: t("راتب أول وسيط 9,800 ر.س، ويعرف نطاقه قبل أن يفاوض.", "A median first salary of SAR 9,800, with the range known before negotiating."),
    company: t("شاغر يُملأ في 4.2 أشهر بدل 5.4.", "A vacancy filled in 4.2 months instead of 5.4."),
  },
  {
    title: t("متابعة الخريج بعد سنة", "Following the graduate for a year"),
    sub: t("سؤالان بعد 3 أشهر و12 شهراً", "Two questions, at 3 and 12 months"),
    uni: t("بيانات حقيقية لتصنيفها واعتماد برامجها.", "Real data for its ranking and programme accreditation."),
    student: t("سجل مهني يكبر معه من أول وظيفة.", "A career record that grows from the first job."),
    company: t("تعرف أي جامعة يأتي منها أفضل موظفيها.", "It learns which university its best people come from."),
  },
]

/* ---------- One class, start to finish (Hessa's co-op) ---------- */

export type StoryStep = { when: Txt; kicker: Txt; title: Txt; text: Txt }

export const STORY_STEPS: StoryStep[] = [
  { when: t("اليوم الأول", "Day one"), kicker: t("يوم المهنة", "Careers day"), title: t("حصة تلمس بطاقتها", "Hessa taps her card"), text: t("حصة النعيم، طالبة نظم معلومات في جامعة الإمام عبدالرحمن، تقف عند جناح نماء الرقمية. تلمس بطاقة سيرة على ستاند موك هب، فيُفتح ملفها على الشاشة ويصل إلى الشركة في اللحظة نفسها، دون ورقة.", "Hessa Alnaim, an information systems student at Imam Abdulrahman University, stops at Namaa Digital's booth. She taps her Seerah card on the MockHub Stand, her profile opens on the screen and reaches the company at once, with no paper.") },
  { when: t("اليوم الأول", "Day one"), kicker: t("في اليوم نفسه", "The same day"), title: t("نماء ترى السِّيَر مرتبة", "Namaa sees the CVs in order"), text: t("هند السالم، مسؤولة التوظيف، تفتح قائمة من لمسوا بطاقاتهم في الجناح. كل طالب موثّق من جامعته، ومرتّب بحسب ملاءمته لفرصة التدريب. حصة في الأعلى.", "Hind Alsalem, the recruiter, opens the list of everyone who tapped at the booth. Each student is verified by their university and ranked by fit for the co-op. Hessa is at the top.") },
  { when: t("الأسبوع 1", "Week 1"), kicker: t("بداية التدريب", "The co-op starts"), title: t("ملف تدريب واحد يراه الجميع", "One co-op file everyone sees"), text: t("تبدأ حصة تدريباً تعاونياً لمدة 28 أسبوعاً. تكتب سجلها كل أسبوع، ويعتمده د. أحمد البوعينين من الجامعة، ويتابعها م. سلطان الدوسري في الشركة.", "Hessa starts a 28-week co-op. She writes her log each week; Dr. Ahmed Albuainain approves it at the university and Eng. Sultan Aldossary follows her at the company.") },
  { when: t("الأسبوع 8", "Week 8"), kicker: t("التقييم", "The rating"), title: t("المشرف يقيّم المهارات", "The supervisor rates her skills"), text: t("في منتصف التدريب يقيّم م. سلطان مهارات تخصصها. قوية في التقارير ولوحات المؤشرات، وضعيفة في نمذجة البيانات وتصميم قواعدها.", "Halfway through, Eng. Sultan rates the skills of her major. Strong in reports and dashboards, weak in data modelling and database design.") },
  { when: t("الأسبوع 10", "Week 10"), kicker: t("موك هب تقرأ", "MockHub reads"), title: t("ليست حصة وحدها", "It isn't only Hessa"), text: t("حين تجتمع تقييمات 14 متدرباً من القسم نفسه في 6 شركات، تظهر المهارة نفسها ضعيفة في 9 منها. هنا فقط، ومع عشرة أشخاص أو أكثر، تعرضها موك هب.", "When the ratings of 14 trainees from the same department at 6 companies come together, the same skill is weak in 9 of them. Only then, with ten people or more, does MockHub show it.") },
  { when: t("الأسبوع 11", "Week 11"), kicker: t("التوصية", "The suggestion"), title: t("مقرر يوافق التخصص", "A course that fits the major"), text: t("تقترح موك هب على القسم مقرراً في نمذجة البيانات، بعد أن تتأكد أنه يوافق مخرجات خطة نظم المعلومات ويطلبه السوق. القرار للقسم وحده.", "MockHub suggests a data modelling course to the department, after checking it fits the information systems plan's outcomes and the market asks for it. The decision is the department's alone.") },
  { when: t("الشهر الرابع", "Month four"), kicker: t("القسم", "The department"), title: t("الخطة تتحدث", "The plan is updated"), text: t("يعرض القسم المقرر على مجلسه ليبدأ في الفصل القادم. وفي الوقت نفسه تظهر لحصة دورة قصيرة في ملفها، فلا تنتظر الخطة لتسد فجوتها.", "The department takes the course to its council, to start next term. Meanwhile a short course appears in Hessa's profile, so she doesn't wait for the plan to close her gap.") },
  { when: t("الأسبوع 28", "Week 28"), kicker: t("النهاية والبداية", "An end and a start"), title: t("الحلقة تُغلق", "The loop closes"), text: t("إن عرضت نماء على حصة وظيفة، يصل السجل إلى الجامعة وحده ويدخل مؤشراتها. والدفعة التالية تدخل التدريب وقد درست ما نقص من قبلها.", "If Namaa offers Hessa a job, the record reaches the university by itself and counts in its figures. And the next class starts its co-op having studied what the last one lacked.") },
]
