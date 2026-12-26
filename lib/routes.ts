import type { LucideIcon } from "lucide-react"
import {
  Grid3x3,
  BadgeCheck,
  BarChart3,
  Bookmark,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  FlaskConical,
  GraduationCap,
  Hexagon,
  House,
  Inbox,
  Layers,
  LineChart,
  Megaphone,
  MessagesSquare,
  Search,
  Sprout,
  Eye,
  UserRound,
  Users,
  UsersRound,
  Wallet,
  Settings,
  BookOpen,
  Handshake,
  Compass,
  ClipboardCheck,
  Calculator,
  Newspaper,
} from "lucide-react"
import { t } from "@/lib/data/core"
import type { Txt } from "@/lib/i18n"

export type Role = "individual" | "student" | "company" | "university" | "faculty" | "investor"

export const ROLE_LABELS: Record<Role, Txt> = {
  individual: t("فرد", "Individual"),
  student: t("طالب", "Student"),
  company: t("منشأة", "Company"),
  university: t("مكتب الجامعة", "University office"),
  faculty: t("عضو هيئة تدريس", "Faculty"),
  investor: t("مستثمر", "Investor"),
}

export type RouteNode = {
  id: string
  title: Txt
  /** Shorter label for the phone's bottom bar. */
  short?: Txt
  href?: string
  icon?: LucideIcon
  /** Words that also find this page in search. */
  keywords?: Txt
  /** Shown in breadcrumbs and search, not in the sidebar. */
  hidden?: boolean
  /** Other paths that keep this item current (Home stays lit on its feed view). */
  also?: string[]
  /** Only for these roles (e.g. co-op for students). */
  only?: Role[]
  children?: RouteNode[]
}

export type Portal = {
  id: "me" | "company" | "university" | "supervisor" | "investor"
  base: string
  title: Txt
  roles: Role[]
  nav: RouteNode[]
  /** The bottom-nav main action. */
  action: PortalAction
  /** A different main action for some roles in this portal (e.g. students' weekly log). */
  roleActions?: Partial<Record<Role, PortalAction>>
  /** The product the portal lives on (default MockHub Jobs). The investor space belongs to the hub. */
  site?: "jobs" | "hub"
}

export type PortalAction = { title: Txt; /** Label under the bottom-nav button. */ short?: Txt; href: string; icon: LucideIcon }

export const PORTALS: Portal[] = [
  {
    id: "me",
    base: "/me",
    title: t("بوابة الأفراد", "Personal portal"),
    roles: ["individual", "student"],
    action: { title: t("ابحث عن وظيفة", "Find jobs"), short: t("الوظائف", "Jobs"), href: "/me/jobs", icon: Briefcase },
    roleActions: {
      student: { title: t("أضف السجل الأسبوعي", "Add weekly log"), short: t("السجل", "Weekly log"), href: "/me/coop?log=new", icon: ClipboardList },
    },
    nav: [
      { id: "me-home", title: t("الرئيسية", "Home"), href: "/me", icon: House, also: ["/me/feed"], keywords: t("لوحة التحكم الدعوات قائمة الإكمال", "dashboard invitations checklist") },
      { id: "me-feed", title: t("المستجدات", "Feed"), href: "/me/feed", icon: Newspaper, hidden: true, keywords: t("جديد فرص فعاليات أخبار تخصيص", "new openings events news customise") },
      {
        id: "me-opps", title: t("الفرص", "Opportunities"), icon: Briefcase,
        children: [
          { id: "me-jobs", title: t("استكشاف الوظائف", "Explore jobs"), short: t("الوظائف", "Jobs"), href: "/me/jobs", icon: Search, keywords: t("بحث وظيفة تقديم تنبيه", "search job apply alert") },
          { id: "me-apps", title: t("طلباتي", "My applications"), href: "/me/applications", icon: Inbox, keywords: t("مراحل الطلب مقابلة سحب", "stages interview withdraw") },
          { id: "me-saved", title: t("المحفوظة", "Saved"), href: "/me/saved", icon: Bookmark, keywords: t("وظائف محفوظة", "saved jobs") },
        ],
      },
      { id: "me-mv", title: t("قيمتي السوقية", "My market value"), short: t("قيمتي", "My value"), href: "/me/market-value", icon: LineChart, keywords: t("الراتب الحاسبة تقدير الأجر", "salary calculator estimate pay") },
      { id: "me-coop", title: t("التدريب التعاوني", "Co-op"), href: "/me/coop", icon: GraduationCap, only: ["student"], keywords: t("سجل أسبوعي ساعات المشرف شهادة", "weekly log hours supervisor certificate") },
      {
        id: "me-presence", title: t("حضوري المهني", "My presence"), icon: UserRound,
        children: [
          { id: "me-profile", title: t("الملف المهني", "Profile"), href: "/me/profile", icon: UserRound, keywords: t("نبذة مهارات خبرة تعليم خصوصية", "bio skills experience education privacy") },
          { id: "me-cv", title: t("السيرة الذاتية", "CV"), href: "/me/cv", icon: FileText, keywords: t("رفع السيرة جاهزية أنظمة الفرز", "upload CV readiness ATS") },
          { id: "me-campaigns", title: t("حملاتي", "My campaigns"), href: "/me/campaigns", icon: Megaphone, keywords: t("متاح للعمل استعراض مشاريع", "open to work showcase") },
          { id: "me-teams", title: t("فرقي", "My teams"), href: "/me/teams", icon: UsersRound, keywords: t("فريق دعوة أعضاء", "team invite members") },
        ],
      },
      { id: "me-messages", title: t("الرسائل", "Messages"), href: "/me/messages", icon: MessagesSquare, keywords: t("محادثات مكالمة صوتية مرئية", "conversations voice video call") },
      { id: "me-viewers", title: t("من شاهد ملفي", "Who viewed my profile"), href: "/me/viewers", icon: Eye, hidden: true, keywords: t("زيارات الملف الشركات مشاهدات", "profile views companies visits") },
      { id: "me-verify", title: t("توثيق الشهادة", "Credential verification"), href: "/me/verification", icon: BadgeCheck, hidden: true, keywords: t("توثيق الشهادة الجامعة إفادة تخرج", "verify degree university graduation letter") },
      { id: "me-settings", title: t("الإعدادات", "Settings"), href: "/me/settings", icon: Settings, hidden: true, keywords: t("الإشعارات الخصوصية الأمان اللغة المظهر", "notifications privacy security language appearance") },
    ],
  },
  {
    id: "company",
    base: "/company",
    title: t("بوابة المنشأة", "Company portal"),
    roles: ["company"],
    action: { title: t("نشر وظيفة", "Post a job"), short: t("نشر وظيفة", "Post job"), href: "/company/jobs/new", icon: Briefcase },
    nav: [
      { id: "co-home", title: t("الرئيسية", "Home"), href: "/company", icon: House, also: ["/company/feed"], keywords: t("لوحة التحكم مسار التوظيف", "dashboard hiring pipeline") },
      { id: "co-feed", title: t("المستجدات", "Feed"), href: "/company/feed", icon: Newspaper, hidden: true, keywords: t("مرشحون متاحون للعمل خريجون نشر فعالية إعلان", "candidates open to work graduates publish event announcement") },
      {
        id: "co-hiring", title: t("التوظيف", "Hiring"), icon: Briefcase,
        children: [
          { id: "co-jobs", title: t("الوظائف", "Jobs"), href: "/company/jobs", icon: Briefcase, keywords: t("إعلان نشر مسودة إغلاق تجديد", "post draft close renew") },
          { id: "co-applicants", title: t("المتقدمون", "Applicants"), href: "/company/applicants", icon: Inbox, keywords: t("لوحة المراحل فرز مقابلة", "board stages screening interview") },
          { id: "co-campaigns", title: t("حملات الاستقطاب", "Recruitment campaigns"), href: "/company/campaigns", icon: Megaphone, keywords: t("حملة دعوة مرشحين", "campaign invite candidates") },
        ],
      },
      {
        id: "co-talent-g", title: t("الكفاءات", "Talent"), icon: Users,
        children: [
          { id: "co-talent", title: t("استكشاف الكفاءات", "Explore talent"), short: t("الكفاءات", "Talent"), href: "/company/talent", icon: Users, keywords: t("مرشحين بحث دعوة", "candidates search invite") },
          { id: "co-trainees", title: t("المتدربون", "Trainees"), href: "/company/trainees", icon: GraduationCap, keywords: t("تدريب تعاوني تقييم مشرف مهارات", "co-op rating supervisor skills") },
          { id: "co-teams", title: t("الفرق المهنية", "Professional teams"), href: "/company/teams", icon: UsersRound, keywords: t("توظيف فريق مشروع", "hire a team project") },
        ],
      },
      { id: "co-messages", title: t("الرسائل", "Messages"), href: "/company/messages", icon: MessagesSquare },
      {
        id: "co-org", title: t("المنشأة", "Company"), icon: Building2,
        children: [
          { id: "co-profile", title: t("ملف المنشأة", "Company profile"), href: "/company/profile", icon: Building2, keywords: t("الصفحة العامة التوثيق", "public page verification") },
          { id: "co-members", title: t("الفريق", "Team members"), href: "/company/members", icon: Users, keywords: t("دعوة مسؤول توظيف صلاحيات", "invite recruiter roles") },
        ],
      },
      { id: "co-billing", title: t("الاشتراك والفوترة", "Plan and billing"), href: "/company/billing", icon: Wallet, hidden: true, keywords: t("خطة فاتورة ضريبية ميسر دفع", "plan tax invoice Moyasar payment") },
      { id: "co-settings", title: t("الإعدادات", "Settings"), href: "/company/settings", icon: Settings, hidden: true },
    ],
  },
  {
    id: "university",
    base: "/university",
    title: t("بوابة الجامعة", "University portal"),
    roles: ["university"],
    action: { title: t("نشر تحديث", "Publish an update"), short: t("تحديث", "Update"), href: "/university/updates", icon: FileText },
    nav: [
      { id: "un-home", title: t("الرئيسية", "Home"), href: "/university", icon: House, also: ["/university/feed"], keywords: t("مؤشرات التوظيف الأداء رؤية 2030", "employment KPIs performance Vision 2030") },
      { id: "un-feed", title: t("المستجدات", "Feed"), href: "/university/feed", icon: Newspaper, hidden: true, keywords: t("توظيف الخريجين طلبات تدريب نشر فعالية", "graduates hired co-op requests publish event") },
      {
        id: "un-students-g", title: t("الطلاب والتوظيف", "Students and employment"), icon: GraduationCap,
        children: [
          { id: "un-students", title: t("دليل الطلاب والخريجين", "Students and graduates"), short: t("الطلاب", "Students"), href: "/university/students", icon: GraduationCap },
          { id: "un-opps", title: t("الفرص والشراكات", "Opportunities"), href: "/university/opportunities", icon: Handshake },
          { id: "un-coop", title: t("التدريب التعاوني", "Co-op"), href: "/university/coop", icon: ClipboardList, keywords: t("إشراف زيارة سجلات", "supervision visits logs") },
        ],
      },
      {
        id: "un-academic", title: t("الأكاديمي", "Academic"), icon: BookOpen,
        children: [
          { id: "un-depts", title: t("الأقسام والبرامج", "Departments"), href: "/university/departments", icon: Layers },
          { id: "un-skills", title: t("فجوات المهارات", "Skill gaps"), href: "/university/skills", icon: Grid3x3, keywords: t("تقييمات المشرفين مقرر مقترح خطة دراسية", "supervisor ratings suggested course study plan") },
          { id: "un-updates", title: t("التحديثات والمناهج", "Updates and curricula"), href: "/university/updates", icon: FileText },
        ],
      },
      {
        id: "un-research", title: t("البحث والابتكار", "Research and innovation"), icon: FlaskConical,
        children: [
          { id: "un-campaigns", title: t("حملات الأطروحات", "Thesis campaigns"), href: "/university/campaigns", icon: Megaphone, keywords: t("براءة اختراع ترخيص شراكة", "patent licence partnership") },
          { id: "un-incubator", title: t("الحاضنة", "Incubator"), href: "/university/incubator", icon: Hexagon },
        ],
      },
      {
        id: "un-identity", title: t("الهوية والتوثيق", "Identity and verification"), icon: BadgeCheck,
        children: [
          { id: "un-profile", title: t("الملف المؤسسي", "Institution profile"), href: "/university/profile", icon: Building2 },
          { id: "un-verify", title: t("التوثيق الأكاديمي", "Credential verification"), short: t("التوثيق", "Verify"), href: "/university/verifications", icon: BadgeCheck },
          { id: "un-team", title: t("الفريق", "Team"), href: "/university/team", icon: Users },
        ],
      },
      { id: "un-messages", title: t("الرسائل", "Messages"), href: "/university/messages", icon: MessagesSquare },
      { id: "un-settings", title: t("الإعدادات", "Settings"), href: "/university/settings", icon: Settings, hidden: true },
    ],
  },
  {
    id: "supervisor",
    base: "/supervisor",
    title: t("بوابة الإشراف", "Supervision"),
    roles: ["faculty"],
    action: { title: t("جدولة زيارة", "Schedule a visit"), short: t("زيارة", "Visit"), href: "/supervisor/visits", icon: CalendarDays },
    nav: [
      { id: "fa-home", title: t("طلابي المتدربون", "My trainees"), short: t("طلابي", "Trainees"), href: "/supervisor", icon: Users },
      { id: "fa-visits", title: t("المواعيد والزيارات", "Meetings and visits"), short: t("الزيارات", "Visits"), href: "/supervisor/visits", icon: CalendarDays },
      { id: "fa-logs", title: t("السجلات الأسبوعية", "Weekly logs"), short: t("السجلات", "Logs"), href: "/supervisor/logs", icon: ClipboardList },
      { id: "fa-evaluations", title: t("تقييمات التدريب", "Co-op evaluations"), short: t("التقييمات", "Evaluations"), href: "/supervisor/evaluations", icon: ClipboardCheck },
      { id: "fa-research", title: t("البحث وحملات القسم", "Research and department campaigns"), short: t("البحث", "Research"), href: "/supervisor/research", icon: FlaskConical },
      { id: "fa-messages", title: t("الرسائل", "Messages"), href: "/supervisor/messages", icon: MessagesSquare },
      { id: "fa-settings", title: t("الإعدادات", "Settings"), href: "/supervisor/settings", icon: Settings, hidden: true },
    ],
  },
  {
    id: "investor",
    base: "/investor",
    site: "hub",
    title: t("مساحة المستثمر", "Investor space"),
    roles: ["investor"],
    action: { title: t("حجز اجتماع", "Book a meeting"), short: t("اجتماع", "Meeting"), href: "/investor/meetings", icon: CalendarDays },
    nav: [
      { id: "in-home", title: t("استثماراتي", "My investments"), short: t("محفظتي", "Portfolio"), href: "/investor", icon: Wallet },
      { id: "in-portfolio", title: t("المستجدات", "Feed"), href: "/investor/updates", icon: Newspaper, keywords: t("تحديثات المحفظة تمويل جولة الحاضنة", "portfolio updates funding round incubator") },
      { id: "in-docs", title: t("المستندات", "Documents"), href: "/investor/documents", icon: FileText },
      { id: "in-meetings", title: t("الاجتماعات", "Meetings"), href: "/investor/meetings", icon: CalendarDays },
      { id: "in-messages", title: t("الرسائل", "Messages"), href: "/investor/messages", icon: MessagesSquare },
      { id: "in-settings", title: t("الإعدادات", "Settings"), href: "/investor/settings", icon: Settings, hidden: true },
    ],
  },
]

/** Public pages of MockHub Jobs. */
export const JOBS_PUBLIC: RouteNode[] = [
  { id: "pub-home", title: t("الرئيسية", "Home"), href: "/", icon: House },
  { id: "pub-jobs", title: t("الوظائف", "Jobs"), href: "/jobs", icon: Briefcase, keywords: t("بحث وظيفة مدينة نوع الدوام", "search job city work type") },
  { id: "pub-feed", title: t("المستجدات", "Feed"), href: "/feed", icon: Newspaper, keywords: t("جديد فعاليات يوم توظيف إعلانات تدريب", "new events hiring day announcements co-op") },
  { id: "pub-companies", title: t("الشركات", "Companies"), href: "/companies", icon: Building2 },
  { id: "pub-teams", title: t("الفرق", "Teams"), href: "/teams", icon: UsersRound },
  { id: "pub-value", title: t("القيمة السوقية", "Market value"), href: "/market-value", icon: Calculator, keywords: t("احسب قيمتك راتب تقدير شريحة", "calculate your value salary estimate tier") },
  { id: "pub-posts", title: t("الحملات والمحتوى", "Campaigns and content"), href: "/posts", icon: BookOpen },
  { id: "pub-market", title: t("مؤشرات السوق", "Market indicators"), href: "/market", icon: BarChart3, keywords: t("رواتب مهارات قطاعات رؤية 2030", "salaries skills sectors Vision 2030") },
]

export function portalForRole(role: Role): Portal {
  return PORTALS.find((p) => p.roles.includes(role))!
}

/** The bottom-nav main action for a role in a portal. */
export function actionFor(portal: Portal, role: Role): PortalAction {
  return portal.roleActions?.[role] ?? portal.action
}

/** The product a portal lives on. */
export function portalSite(portal: Portal): "jobs" | "hub" {
  return portal.site ?? "jobs"
}

/** The product a signed-in path belongs to (a portal page, or MockHub Jobs for anything else). */
export function siteOfPath(path: string): "jobs" | "hub" {
  const p = portalForPath(path.split(/[?#]/)[0])
  return p ? portalSite(p) : "jobs"
}

export function portalForPath(path: string): Portal | undefined {
  return PORTALS.find((p) => path === p.base || path.startsWith(p.base + "/"))
}

export function navFor(portal: Portal, role: Role): RouteNode[] {
  const keep = (n: RouteNode): boolean => !n.only || n.only.includes(role)
  return portal.nav.filter(keep).map((n) => (n.children ? { ...n, children: n.children.filter(keep) } : n))
}

/** Flatten a nav tree into pages with their trail of parent titles. */
export function flatten(nodes: RouteNode[], trail: Txt[] = []): { node: RouteNode; trail: Txt[] }[] {
  return nodes.flatMap((n) => [
    ...(n.href ? [{ node: n, trail }] : []),
    ...(n.children ? flatten(n.children, [...trail, n.title]) : []),
  ])
}

/** Best match for a path: the deepest page whose href is a prefix. */
export function matchRoute(portal: Portal, path: string) {
  const pages = flatten(portal.nav)
  return pages
    .filter(({ node }) => path === node.href || (node.href !== portal.base && path.startsWith(node.href + "/")))
    .sort((a, b) => b.node.href!.length - a.node.href!.length)[0]
}

export const JOBS_NAME = t("وظائف موك هب", "MockHub Jobs")
export { Compass, Sprout }
