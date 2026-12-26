import { t, type CityId, type Level, type WorkType } from "./core"
import type { Txt } from "@/lib/i18n"

export type Job = {
  id: string
  title: Txt
  company: string
  city: CityId
  type: WorkType
  level: Level
  salary: [number, number]
  days: number
  skills: string[]
  applicants: number
  summary: Txt
  duties: Txt[]
  requirements: Txt[]
  status: "active" | "review" | "draft" | "closed" | "expired" | "archived"
}

export const JOBS: Job[] = [
  {
    id: "j101", title: t("مطور واجهات أمامية", "Front-end developer"), company: "namaa", city: "riyadh", type: "hybrid", level: "mid", salary: [11000, 15000], days: 2, applicants: 46, status: "active",
    skills: ["React", "TypeScript", "Next.js", "Tailwind"],
    summary: t("تنضم إلى فريق منصات الخدمات الحكومية لبناء واجهات سريعة وسهلة الوصول.", "Join the government services team building fast, accessible interfaces."),
    duties: [t("بناء صفحات ومكونات قابلة لإعادة الاستخدام", "Build reusable pages and components"), t("تحسين الأداء وإمكانية الوصول", "Improve performance and accessibility"), t("العمل مع المصممين على نظام التصميم", "Work with designers on the design system")],
    requirements: [t("خبرة 3 سنوات في React", "3 years of React"), t("إتقان TypeScript", "Strong TypeScript"), t("معرفة بالواجهات العربية من اليمين لليسار", "Experience with right-to-left Arabic interfaces")],
  },
  {
    id: "j102", title: t("محلل بيانات", "Data analyst"), company: "khebra", city: "riyadh", type: "full", level: "junior", salary: [9000, 12000], days: 1, applicants: 88, status: "active",
    skills: ["SQL", "Power BI", "Python", "Excel"],
    summary: t("تحليل بيانات التمويل وبناء لوحات متابعة للإدارة.", "Analyse financing data and build management dashboards."),
    duties: [t("إعداد تقارير شهرية للمحفظة", "Prepare monthly portfolio reports"), t("بناء لوحات Power BI", "Build Power BI dashboards"), t("تنظيف البيانات وتوثيقها", "Clean and document data")],
    requirements: [t("بكالوريوس في الإحصاء أو نظم المعلومات", "Bachelor's in statistics or information systems"), t("إتقان SQL", "Strong SQL")],
  },
  {
    id: "j103", title: t("مهندس أمن سيبراني", "Cyber security engineer"), company: "waha", city: "khobar", type: "full", level: "senior", salary: [18000, 24000], days: 4, applicants: 31, status: "active",
    skills: ["SOC", "SIEM", "ISO 27001", "Network security"],
    summary: t("قيادة مركز العمليات الأمنية لعملاء المنطقة الشرقية.", "Lead the security operations centre for Eastern Province clients."),
    duties: [t("مراقبة التهديدات والاستجابة للحوادث", "Monitor threats and respond to incidents"), t("مراجعة الضوابط وفق الهيئة الوطنية للأمن السيبراني", "Review controls against NCA requirements")],
    requirements: [t("6 سنوات خبرة", "6 years of experience"), t("شهادة CISSP أو ما يعادلها", "CISSP or equivalent")],
  },
  {
    id: "j104", title: t("مهندس مدني موقع", "Site civil engineer"), company: "rawasi", city: "dammam", type: "full", level: "mid", salary: [12000, 16000], days: 6, applicants: 54, status: "active",
    skills: ["AutoCAD", "Primavera", "Site supervision"],
    summary: t("الإشراف على تنفيذ مشاريع الطرق والمرافق في الدمام.", "Supervise road and utility projects in Dammam."),
    duties: [t("متابعة جودة التنفيذ", "Track construction quality"), t("إعداد التقارير الأسبوعية للموقع", "Write weekly site reports")],
    requirements: [t("عضوية هيئة المهندسين", "Saudi Council of Engineers membership"), t("4 سنوات خبرة ميدانية", "4 years on site")],
  },
  {
    id: "j105", title: t("أخصائي موارد بشرية", "HR specialist"), company: "tamkeen", city: "riyadh", type: "full", level: "junior", salary: [8000, 10500], days: 3, applicants: 112, status: "active",
    skills: ["Recruitment", "Mudad", "Qiwa", "Onboarding"],
    summary: t("إدارة رحلة الموظف من التوظيف حتى أول ستة أشهر.", "Run the employee journey from hiring to the first six months."),
    duties: [t("فرز المتقدمين وجدولة المقابلات", "Screen applicants and schedule interviews"), t("إدارة العقود في منصة قوى", "Manage contracts on Qiwa")],
    requirements: [t("بكالوريوس في الموارد البشرية أو إدارة الأعمال", "Bachelor's in HR or business"), t("معرفة بنظام العمل السعودي", "Knowledge of Saudi labour law")],
  },
  {
    id: "j106", title: t("مطور تطبيقات جوال", "Mobile app developer"), company: "sahab", city: "jeddah", type: "remote", level: "mid", salary: [12000, 17000], days: 8, applicants: 39, status: "active",
    skills: ["Flutter", "Dart", "Firebase", "REST"],
    summary: t("تطوير تطبيق إدارة الخدمات السحابية للعملاء.", "Build the cloud management app for customers."),
    duties: [t("بناء شاشات جديدة ونشرها", "Build and ship new screens"), t("كتابة اختبارات آلية", "Write automated tests")],
    requirements: [t("خبرة سنتين في Flutter", "2 years of Flutter"), t("تطبيق منشور على المتاجر", "An app published on the stores")],
  },
  {
    id: "j107", title: t("مشرف عمليات مستودع", "Warehouse operations supervisor"), company: "masar", city: "dammam", type: "full", level: "mid", salary: [9500, 12500], days: 5, applicants: 67, status: "active",
    skills: ["WMS", "SAP", "Team leadership"],
    summary: t("إدارة فريق الاستلام والتوزيع في مستودع ميناء الملك عبدالعزيز.", "Lead receiving and dispatch at the King Abdulaziz Port warehouse."),
    duties: [t("تنظيم الورديات", "Plan shifts"), t("متابعة مؤشرات الدقة والسرعة", "Track accuracy and speed")],
    requirements: [t("خبرة 3 سنوات في المستودعات", "3 years in warehousing")],
  },
  {
    id: "j108", title: t("مهندس طاقة متجددة", "Renewable energy engineer"), company: "ofoq", city: "dhahran", type: "full", level: "senior", salary: [19000, 26000], days: 9, applicants: 28, status: "active",
    skills: ["PV design", "PVsyst", "Grid studies"],
    summary: t("تصميم محطات الطاقة الشمسية لمشاريع رؤية 2030.", "Design solar plants for Vision 2030 projects."),
    duties: [t("دراسات الجدوى الفنية", "Technical feasibility studies"), t("مراجعة تصاميم المقاولين", "Review contractor designs")],
    requirements: [t("6 سنوات خبرة", "6 years of experience"), t("ماجستير في الهندسة الكهربائية ميزة", "Master's in electrical engineering is a plus")],
  },
  {
    id: "j109", title: t("أخصائي تسويق رقمي", "Digital marketing specialist"), company: "ahsafood", city: "ahsa", type: "full", level: "junior", salary: [7500, 10000], days: 12, applicants: 74, status: "active",
    skills: ["Content", "Meta Ads", "Analytics", "Arabic copywriting"],
    summary: t("إدارة حملات منتجات التمور في السوق المحلي والخليجي.", "Run campaigns for date products in Saudi and Gulf markets."),
    duties: [t("تخطيط المحتوى الشهري", "Plan monthly content"), t("قياس أداء الحملات", "Measure campaign results")],
    requirements: [t("كتابة عربية ممتازة", "Excellent Arabic writing")],
  },
  {
    id: "j110", title: t("أخصائي معلوماتية صحية", "Health informatics specialist"), company: "ruaya", city: "khobar", type: "full", level: "mid", salary: [11000, 14500], days: 7, applicants: 22, status: "active",
    skills: ["HL7", "FHIR", "EHR", "SQL"],
    summary: t("ربط أنظمة العيادات بالسجل الصحي الموحد.", "Connect clinic systems to the unified health record."),
    duties: [t("إدارة واجهات الربط", "Manage integrations"), t("تدريب الطواقم على النظام", "Train staff on the system")],
    requirements: [t("بكالوريوس معلوماتية صحية", "Bachelor's in health informatics")],
  },
  {
    id: "j111", title: t("متدرب تعاوني: تطوير برمجيات", "Co-op trainee: software development"), company: "namaa", city: "khobar", type: "coop", level: "entry", salary: [3000, 4000], days: 3, applicants: 140, status: "active",
    skills: ["JavaScript", "Git", "SQL"],
    summary: t("تدريب تعاوني لمدة 28 أسبوعاً مع فريق المنتجات في الخبر.", "A 28-week co-op with the product team in Khobar."),
    duties: [t("العمل على مهام حقيقية مع مرشد", "Work on real tasks with a mentor"), t("تقديم عرض في نهاية التدريب", "Present at the end of the co-op")],
    requirements: [t("طالب في السنة الأخيرة", "Final-year student"), t("خطاب من الجامعة", "A letter from the university")],
  },
  {
    id: "j112", title: t("متدرب تعاوني: هندسة كهربائية", "Co-op trainee: electrical engineering"), company: "ofoq", city: "dhahran", type: "coop", level: "entry", salary: [3500, 4500], days: 10, applicants: 96, status: "active",
    skills: ["MATLAB", "AutoCAD Electrical"],
    summary: t("تدريب في قسم الدراسات الكهربائية.", "A co-op in the electrical studies department."),
    duties: [t("المساعدة في دراسات الأحمال", "Help with load studies")],
    requirements: [t("طالب هندسة كهربائية", "Electrical engineering student")],
  },
  {
    id: "j113", title: t("مدير منتج", "Product manager"), company: "namaa", city: "riyadh", type: "full", level: "senior", salary: [20000, 27000], days: 14, applicants: 58, status: "active",
    skills: ["Roadmaps", "User research", "Agile"],
    summary: t("قيادة منتج الدفع الإلكتروني للجهات الحكومية.", "Lead the e-payment product for government clients."),
    duties: [t("تحديد الأولويات مع أصحاب المصلحة", "Set priorities with stakeholders")],
    requirements: [t("5 سنوات في إدارة المنتجات", "5 years in product management")],
  },
  {
    id: "j114", title: t("محاسب أول", "Senior accountant"), company: "masar", city: "dammam", type: "full", level: "senior", salary: [13000, 17000], days: 18, applicants: 49, status: "active",
    skills: ["IFRS", "SAP FI", "ZATCA"],
    summary: t("إدارة الإقفال الشهري والفوترة الإلكترونية.", "Run the monthly close and e-invoicing."),
    duties: [t("الإقفال الشهري", "Monthly close")],
    requirements: [t("شهادة SOCPA", "SOCPA certificate")],
  },
]

export function jobById(id: string) {
  return JOBS.find((j) => j.id === id)
}

/** Jobs the company in the prototype (Namaa) manages, in every state. */
export const COMPANY_JOBS: Pick<Job, "id" | "title" | "city" | "type" | "status" | "applicants" | "days">[] = [
  ...JOBS.filter((j) => j.company === "namaa").map(({ id, title, city, type, status, applicants, days }) => ({ id, title, city, type, status, applicants, days })),
  { id: "j151", title: t("مصمم تجربة مستخدم", "UX designer"), city: "riyadh", type: "hybrid", status: "review", applicants: 0, days: 1 },
  { id: "j152", title: t("مهندس DevOps", "DevOps engineer"), city: "khobar", type: "full", status: "draft", applicants: 0, days: 0 },
  { id: "j153", title: t("كاتب محتوى تقني", "Technical writer"), city: "riyadh", type: "remote", status: "closed", applicants: 63, days: 52 },
  { id: "j154", title: t("مطور واجهات خلفية", "Back-end developer"), city: "riyadh", type: "full", status: "expired", applicants: 81, days: 64 },
  { id: "j155", title: t("محلل أعمال", "Business analyst"), city: "riyadh", type: "full", status: "archived", applicants: 120, days: 140 },
]
