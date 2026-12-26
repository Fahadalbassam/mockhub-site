import { t } from "./core"
import type { Txt } from "@/lib/i18n"

export type Post = { id: string; audience: "universities" | "companies" | "researchers"; kind: Txt; title: Txt; excerpt: Txt; author: Txt; days: number; minutes: number; body: Txt[] }

export const POSTS: Post[] = [
  {
    id: "p-salaries-2026", audience: "companies", kind: t("تقرير", "Report"), days: 3, minutes: 6,
    title: t("رواتب التقنية في المنطقة الشرقية 2026", "Tech salaries in the Eastern Province, 2026"),
    excerpt: t("ارتفع متوسط رواتب مطوري البرمجيات 6% عن العام الماضي، والفجوة بين الخبر والرياض تضيق.", "Average software developer pay rose 6% on last year, and the gap between Khobar and Riyadh is closing."),
    author: t("فريق بيانات موك هب", "MockHub data team"),
    body: [
      t("اعتمد التقرير على 18 ألف سجل رواتب من الهيئة العامة للإحصاء وبيانات المنصة بين يناير ونوفمبر 2026.", "The report draws on 18,000 salary records from GASTAT and platform data between January and November 2026."),
      t("أكبر ارتفاع كان في الأمن السيبراني (8%) ثم تحليل البيانات (7%). أدوار الواجهات الأمامية بقيت قريبة من متوسط السوق.", "The biggest rise was in cyber security (8%), then data analytics (7%). Front-end roles stayed close to the market average."),
      t("نوصي الشركات بنشر نطاق الراتب في الإعلان: الإعلانات ذات الرواتب المعلنة تجذب ضعف المتقدمين تقريباً.", "We recommend companies publish the salary range: posts with published salaries draw about twice the applicants."),
    ],
  },
  {
    id: "p-coop-guide", audience: "universities", kind: t("دليل", "Guide"), days: 8, minutes: 5,
    title: t("كيف تبني برنامج تدريب تعاوني يتحول إلى توظيف", "How to build a co-op programme that turns into hires"),
    excerpt: t("ثلاث ممارسات من جامعة الإمام عبدالرحمن رفعت نسبة التوظيف بعد التدريب إلى 41%.", "Three practices from IAU that lifted hiring after co-op to 41%."),
    author: t("أ. منيرة الخالدي", "Muneera Alkhalidi"),
    body: [
      t("ابدأ بجهة تدريب واحدة قوية لكل قسم، واجعل المشرف في جهة التدريب شريكاً في التقييم.", "Start with one strong provider per department, and make the workplace supervisor a partner in evaluation."),
      t("السجل الأسبوعي بالأرقام يساعد الطالب في مقابلته الأولى أكثر من أي شهادة.", "A weekly log with numbers helps the student in their first interview more than any certificate."),
    ],
  },
  {
    id: "p-nano-coating", audience: "researchers", kind: t("بحث", "Research"), days: 15, minutes: 7,
    title: t("طلاء نانوي يخفض حرارة الألواح الشمسية 9 درجات", "A nano-coating that cools solar panels by 9°C"),
    excerpt: t("براءة اختراع من جامعة الإمام عبدالرحمن جاهزة للترخيص والتجربة الميدانية.", "A patent from IAU ready for licensing and field trials."),
    author: t("د. سامي العبدالقادر", "Dr. Sami Alabdulqader"),
    body: [t("أظهرت التجربة في الأحساء زيادة في الإنتاج بنسبة 4.6% خلال أشهر الصيف.", "Trials in Al-Ahsa showed a 4.6% output gain over the summer months.")],
  },
  {
    id: "p-first-interview", audience: "companies", kind: t("مقال", "Article"), days: 21, minutes: 4,
    title: t("ما الذي يبحث عنه مسؤولو التوظيف في أول مقابلة", "What recruiters look for in a first interview"),
    excerpt: t("آراء 40 مسؤول توظيف من الشرقية والرياض.", "Views from 40 recruiters in the Eastern Province and Riyadh."),
    author: t("هند السالم", "Hind Alsalem"),
    body: [t("المرونة في التعلم والقدرة على شرح مشروع واحد بعمق تتقدمان على عدد الشهادات.", "Willingness to learn and explaining one project in depth outrank the number of certificates.")],
  },
]
