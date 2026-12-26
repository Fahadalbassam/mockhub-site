import { t, CITIES, LEVELS, MV_FIELDS, DEPARTMENTS, SECTORS, SUPERVISED_COURSES } from "@/lib/data"
import type { Txt } from "@/lib/i18n"
import type { Role } from "@/lib/routes"

export type Question =
  | { name: string; kind: "text"; title: Txt; description?: Txt; placeholder?: Txt; inputMode?: "text" | "numeric" | "email"; autoComplete?: string; required?: boolean }
  | { name: string; kind: "choice" | "multi"; title: Txt; description?: Txt; choices: { value: string; label: Txt; hint?: Txt }[]; required?: boolean }

const cityChoices = (["riyadh", "jeddah", "dammam", "khobar", "ahsa", "dhahran", "makkah", "madinah"] as const).map((c) => ({ value: c, label: CITIES[c] }))
const nameQ = (title: Txt): Question => ({ name: "name", kind: "text", title, placeholder: t("الاسم كما يظهر للآخرين", "Your name as others will see it"), autoComplete: "name", required: true })

export const ONBOARDING: Record<Role, { intro: Txt; questions: Question[] }> = {
  individual: {
    intro: t("خمسة أسئلة قصيرة نبني بها لوحتك الأولى. يمكنك تخطي أي سؤال وتعديله لاحقاً.", "Five short questions to build your first dashboard. Skip any of them and change them later."),
    questions: [
      nameQ(t("ما اسمك؟", "What's your name?")),
      { name: "field", kind: "choice", title: t("في أي مجال تعمل أو تريد أن تعمل؟", "Which field do you work in, or want to?"), choices: MV_FIELDS.map((f) => ({ value: f.id, label: f.label })), required: true },
      { name: "level", kind: "choice", title: t("ما مستواك الآن؟", "Where are you now?"), choices: (["entry", "junior", "mid", "senior", "lead"] as const).map((l) => ({ value: l, label: LEVELS[l] })) },
      { name: "city", kind: "choice", title: t("أين تفضّل العمل؟", "Where would you like to work?"), choices: cityChoices },
      {
        name: "goals", kind: "multi", title: t("ما الذي تريده من موك هب؟", "What do you want from MockHub?"), description: t("اختر كل ما يناسبك.", "Choose all that apply."),
        choices: [
          { value: "job", label: t("وظيفة مناسبة", "A suitable job") },
          { value: "value", label: t("معرفة قيمتي السوقية", "Know my market value") },
          { value: "profile", label: t("ملف مهني تراه الشركات", "A profile companies see") },
          { value: "team", label: t("العمل ضمن فريق", "Work in a team") },
        ],
      },
    ],
  },
  student: {
    intro: t("أربعة أسئلة لربط ملفك بجامعتك وتدريبك التعاوني.", "Four questions to link your profile to your university and co-op."),
    questions: [
      nameQ(t("ما اسمك؟", "What's your name?")),
      { name: "major", kind: "choice", title: t("ما تخصصك؟", "What's your major?"), choices: DEPARTMENTS.map((d) => ({ value: d.id, label: d.name })), required: true },
      { name: "year", kind: "choice", title: t("في أي سنة دراسية؟", "Which year are you in?"), choices: [1, 2, 3, 4, 5].map((y) => ({ value: String(y), label: t(`السنة ${["الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة"][y - 1]}`, `Year ${y}`) })) },
      {
        name: "coop", kind: "choice", title: t("أين أنت من التدريب التعاوني؟", "Where are you with co-op?"),
        choices: [
          { value: "now", label: t("أتدرب الآن", "I'm in co-op now"), hint: t("نفتح لك ملف التدريب والسجل الأسبوعي", "We'll open your co-op file and weekly log") },
          { value: "next", label: t("أبدأ الفصل القادم", "I start next term"), hint: t("نعرض لك فرص التدريب من جامعتك أولاً", "We'll show your university's co-op openings first") },
          { value: "later", label: t("ليس بعد", "Not yet") },
        ],
      },
    ],
  },
  faculty: {
    intro: t("انضم إلى مساحة جامعتك بصفتك مشرفاً أكاديمياً. يعتمد مكتب الجامعة طلبك.", "Join your university's workspace as an academic supervisor. The university office approves your request."),
    questions: [
      nameQ(t("ما اسمك كما يظهر لطلابك؟", "Your name as your students will see it")),
      { name: "department", kind: "choice", title: t("ما قسمك؟", "Which department?"), choices: DEPARTMENTS.map((d) => ({ value: d.id, label: d.name })), required: true },
      { name: "courses", kind: "multi", title: t("ما المقررات التي تشرف عليها؟", "Which courses do you supervise?"), description: t("اختر كل ما يناسبك. نربطك بطلابها حين يعتمد المكتب طلبك.", "Choose all that apply. We link you to their students once the office approves your request."), choices: SUPERVISED_COURSES.map((c) => ({ value: c.id, label: c.label })) },
    ],
  },
  university: {
    intro: t("سجّل جامعتك مرة واحدة. يراجع فريق موك هب البيانات ثم تفتح لك مساحة الجامعة.", "Register your university once. MockHub's team reviews the details, then your university workspace opens."),
    questions: [
      nameQ(t("ما اسمك؟", "What's your name?")),
      { name: "office", kind: "choice", title: t("ما الجهة التي تمثلها؟", "Which office do you represent?"), choices: [{ value: "career", label: t("مكتب الخريجين والتوظيف", "Career and alumni office") }, { value: "coop", label: t("وحدة التدريب التعاوني", "Co-op unit") }, { value: "admissions", label: t("القبول والتسجيل", "Admissions and registration") }, { value: "research", label: t("عمادة البحث والابتكار", "Research and innovation deanship") }], required: true },
      { name: "departments", kind: "multi", title: t("بأي الأقسام نبدأ؟", "Which departments should we start with?"), description: t("يمكن إضافة البقية لاحقاً.", "You can add the rest later."), choices: DEPARTMENTS.map((d) => ({ value: d.id, label: d.name })) },
      { name: "list", kind: "choice", title: t("قائمة الطلاب والخريجين", "Student and graduate list"), choices: [{ value: "csv", label: t("رفع ملف CSV الآن", "Upload a CSV now"), hint: t("الربط مع نظام معلومات الطلاب لاحقاً", "Link to the student information system later") }, { value: "later", label: t("لاحقاً", "Later") }] },
    ],
  },
  company: {
    intro: t("أنشئ مساحة منشأتك. يمكنك كتابة مسودات الوظائف أثناء التحقق من المنشأة.", "Create your company workspace. You can draft jobs while the company is being verified."),
    questions: [
      nameQ(t("ما اسمك؟", "What's your name?")),
      { name: "company", kind: "text", title: t("ما اسم المنشأة؟", "What's the company called?"), placeholder: t("الاسم التجاري", "Trading name"), autoComplete: "organization", required: true },
      { name: "cr", kind: "text", title: t("رقم السجل التجاري", "Commercial registration number"), placeholder: t("10 أرقام", "10 digits"), inputMode: "numeric" },
      { name: "sector", kind: "choice", title: t("ما قطاع المنشأة؟", "Which sector?"), choices: (["tech", "energy", "finance", "health", "logistics", "food", "consulting", "hr"] as const).map((s) => ({ value: s, label: SECTORS[s] })) },
      {
        name: "needs", kind: "multi", title: t("من تبحثون عنه هذه السنة؟", "Who are you hiring this year?"),
        choices: [
          { value: "grads", label: t("حديثو التخرج", "New graduates") },
          { value: "coop", label: t("متدربون تعاونيون", "Co-op trainees") },
          { value: "experienced", label: t("ذوو خبرة", "Experienced staff") },
          { value: "teams", label: t("فرق جاهزة لمشروع", "Ready-made teams for a project") },
        ],
      },
    ],
  },
  investor: {
    intro: t("أهلاً بك في مساحة المستثمرين.", "Welcome to the investor space."),
    questions: [nameQ(t("ما اسمك؟", "What's your name?"))],
  },
}

export type ChecklistItem = { id: string; title: Txt; href: string }

export const CHECKLISTS: Record<Role, ChecklistItem[]> = {
  individual: [
    { id: "profile", title: t("أكمل ملفك المهني", "Complete your profile"), href: "/me/profile" },
    { id: "cv", title: t("ارفع سيرتك واعرف جاهزيتها", "Upload your CV and see its readiness"), href: "/me/cv" },
    { id: "value", title: t("احسب قيمتك السوقية", "Work out your market value"), href: "/me/market-value" },
    { id: "apply", title: t("قدّم على أول وظيفة", "Apply to your first job"), href: "/me/jobs" },
  ],
  student: [
    { id: "profile", title: t("أكمل ملفك المهني", "Complete your profile"), href: "/me/profile" },
    { id: "coop", title: t("راجع ملف تدريبك التعاوني", "Review your co-op file"), href: "/me/coop" },
    { id: "cv", title: t("ارفع سيرتك", "Upload your CV"), href: "/me/cv" },
    { id: "value", title: t("احسب قيمتك السوقية", "Work out your market value"), href: "/me/market-value" },
  ],
  faculty: [
    { id: "trainees", title: t("راجع قائمة متدربيك", "Review your trainees"), href: "/supervisor" },
    { id: "logs", title: t("اعتمد السجلات المعلقة", "Approve waiting logs"), href: "/supervisor/logs" },
    { id: "visit", title: t("جدول أول زيارة ميدانية", "Schedule your first field visit"), href: "/supervisor/visits" },
    { id: "evaluations", title: t("راجع مواعيد تقييمات التدريب", "Check when co-op evaluations are due"), href: "/supervisor/evaluations" },
  ],
  university: [
    { id: "profile", title: t("أكمل الملف المؤسسي", "Complete the institution profile"), href: "/university/profile" },
    { id: "departments", title: t("راجع الأقسام والبرامج", "Review departments and programmes"), href: "/university/departments" },
    { id: "students", title: t("ارفع قائمة الطلاب", "Upload the student list"), href: "/university/students" },
    { id: "faculty", title: t("ادعُ المشرفين الأكاديميين", "Invite academic supervisors"), href: "/university/coop" },
  ],
  company: [
    { id: "profile", title: t("أكمل ملف المنشأة", "Complete the company profile"), href: "/company/profile" },
    { id: "job", title: t("انشر أول وظيفة", "Post your first job"), href: "/company/jobs/new" },
    { id: "team", title: t("ادعُ زملاءك في التوظيف", "Invite your recruiting colleagues"), href: "/company/members" },
    { id: "plan", title: t("اختر خطة الاشتراك", "Choose a plan"), href: "/company/billing" },
  ],
  investor: [
    { id: "docs", title: t("راجع اتفاقية الاستثمار", "Review the investment agreement"), href: "/investor/documents" },
    { id: "meeting", title: t("احجز اجتماع المتابعة", "Book the follow-up meeting"), href: "/investor/meetings" },
  ],
}
