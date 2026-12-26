import { BarChart3, BookOpen, Briefcase, BriefcaseBusiness, Building2, Calculator, GraduationCap, UsersRound } from "lucide-react"
import type { NavItem } from "@/components/shell/site-nav"
import { siteUrl } from "@/lib/sites"

/*
 * The top bars' menus, grouped: a Home link, then a few groups that open a panel of
 * links with one line each. The phone "More" drawers show the same groups.
 * Order: the main task second (Jobs), the feed third. "Campaigns and content" moved
 * into the Market group when the feed took its place in the bar.
 */

/** MockHub Jobs (paths on jobs.). */
export const JOBS_NAV: NavItem[] = [
  { id: "home", title: { ar: "الرئيسية", en: "Home" }, href: "/" },
  {
    id: "work",
    title: { ar: "الوظائف", en: "Jobs" },
    links: [
      { id: "jobs", title: { ar: "الوظائف", en: "Jobs" }, line: { ar: "وظائف من شركات موثقة برواتب معلنة", en: "Jobs from verified companies, with published salaries" }, href: "/jobs", icon: Briefcase },
      { id: "companies", title: { ar: "الشركات", en: "Companies" }, line: { ar: "صفحات الشركات ووظائفها المفتوحة", en: "Company pages and their open jobs" }, href: "/companies", icon: Building2 },
      { id: "teams", title: { ar: "الفرق", en: "Teams" }, line: { ar: "فرق متخصصة جاهزة لمشروعك", en: "Specialist teams ready for your project" }, href: "/teams", icon: UsersRound },
    ],
  },
  { id: "feed", title: { ar: "المستجدات", en: "Feed" }, href: "/feed" },
  {
    id: "market",
    title: { ar: "السوق", en: "Market" },
    links: [
      { id: "value", title: { ar: "القيمة السوقية", en: "Market value" }, line: { ar: "تقدير مبدئي من أربعة أسئلة، بلا تسجيل", en: "A first estimate from four questions, no sign-up" }, href: "/market-value", icon: Calculator },
      { id: "indicators", title: { ar: "مؤشرات السوق", en: "Market indicators" }, line: { ar: "الرواتب والمهارات والقطاعات في المملكة", en: "Salaries, skills and sectors in the Kingdom" }, href: "/market", icon: BarChart3 },
      { id: "posts", title: { ar: "الحملات والمحتوى", en: "Campaigns and content" }, line: { ar: "تقارير وأبحاث ومقالات من الجامعات والشركات", en: "Reports, research and articles from universities and companies" }, href: "/posts", icon: BookOpen },
    ],
  },
  {
    id: "orgs",
    title: { ar: "للجهات", en: "For organisations" },
    links: [
      { id: "for-universities", title: { ar: "للجامعات", en: "For universities" }, line: { ar: "مؤشرات الاحتياج، وقيمة الخريجين، وأبحاث تتحول إلى شركات", en: "Need indicators, graduates' value, and research that becomes companies" }, href: "/#universities", icon: GraduationCap },
      { id: "for-employers", title: { ar: "لأصحاب العمل", en: "For employers" }, line: { ar: "انشر الوظيفة، وافرز المتقدمين، واستقبل الخريجين", en: "Post the job, sort applicants, receive graduates" }, href: "/#companies", icon: Building2 },
    ],
  },
]

/** The hub (paths on the group's own domain; Jobs sections are absolute). */
export const HUB_NAV_ITEMS: NavItem[] = [
  { id: "home", title: { ar: "الرئيسية", en: "Home" }, href: "/" },
  {
    id: "orgs",
    title: { ar: "للجهات", en: "For organisations" },
    links: [
      { id: "universities", title: { ar: "الجامعات", en: "Universities" }, line: { ar: "برنامج الشراكة على وظائف موك هب", en: "The partnership programme on MockHub Jobs" }, href: siteUrl("jobs", "/#universities"), icon: GraduationCap },
      { id: "employers", title: { ar: "الشركات", en: "Companies" }, line: { ar: "التوظيف والفرز والخريجون على وظائف موك هب", en: "Hiring, sorting and graduates on MockHub Jobs" }, href: siteUrl("jobs", "/#companies"), icon: Building2 },
      { id: "investors", title: { ar: "المستثمرون", en: "Investors" }, line: { ar: "نبدأ مع كل مستثمر باجتماع", en: "We start with every investor in a meeting" }, href: "/investors", icon: BriefcaseBusiness },
    ],
  },
  { id: "consulting", title: { ar: "الاستشارات", en: "Consulting" }, href: "/#consulting" },
  { id: "about", title: { ar: "عن موك هب", en: "About MockHub" }, href: "/about" },
]

export { BookOpen }
