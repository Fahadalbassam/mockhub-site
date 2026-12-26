import { t, type CityId } from "./core"
import type { Txt } from "@/lib/i18n"

export type Person = {
  id: string
  name: Txt
  headline: Txt
  city: CityId
  university?: string
  major?: Txt
  years: number
  skills: string[]
  open: boolean
  username: string
}

export const PEOPLE: Person[] = [
  { id: "p1", username: "sara.alghamdi", name: t("سارة الغامدي", "Sara Alghamdi"), headline: t("مطورة واجهات أمامية", "Front-end developer"), city: "khobar", university: "iau", major: t("علوم الحاسب", "Computer science"), years: 3, skills: ["React", "TypeScript", "Figma"], open: true },
  { id: "p2", username: "abdullah.alqahtani", name: t("عبدالله القحطاني", "Abdullah Alqahtani"), headline: t("محلل بيانات", "Data analyst"), city: "riyadh", university: "ksu", major: t("الإحصاء", "Statistics"), years: 2, skills: ["SQL", "Power BI", "Python"], open: true },
  { id: "p3", username: "noura.alotaibi", name: t("نورة العتيبي", "Noura Alotaibi"), headline: t("مهندسة برمجيات", "Software engineer"), city: "riyadh", university: "pnu", major: t("نظم المعلومات", "Information systems"), years: 4, skills: ["Node.js", "PostgreSQL", "AWS"], open: false },
  { id: "p4", username: "faisal.almulhim", name: t("فيصل الملحم", "Faisal Almulhim"), headline: t("مهندس كهربائي", "Electrical engineer"), city: "ahsa", university: "kfu", major: t("الهندسة الكهربائية", "Electrical engineering"), years: 1, skills: ["MATLAB", "PVsyst", "AutoCAD"], open: true },
  { id: "p5", username: "reem.alshehri", name: t("ريم الشهري", "Reem Alshehri"), headline: t("مصممة تجربة مستخدم", "UX designer"), city: "jeddah", university: "kau", major: t("التصميم الجرافيكي", "Graphic design"), years: 5, skills: ["Figma", "User research", "Prototyping"], open: true },
  { id: "p6", username: "mohammed.alharbi", name: t("محمد الحربي", "Mohammed Alharbi"), headline: t("مهندس أمن سيبراني", "Cyber security engineer"), city: "dammam", university: "kfupm", major: t("هندسة الحاسب", "Computer engineering"), years: 6, skills: ["SOC", "SIEM", "Python"], open: false },
  { id: "p7", username: "lama.aldossary", name: t("لمى الدوسري", "Lama Aldossary"), headline: t("أخصائية موارد بشرية", "HR specialist"), city: "dammam", university: "iau", major: t("إدارة الموارد البشرية", "Human resources management"), years: 2, skills: ["Recruitment", "Qiwa", "Onboarding"], open: true },
  { id: "p8", username: "khalid.alzahrani", name: t("خالد الزهراني", "Khalid Alzahrani"), headline: t("مطور تطبيقات جوال", "Mobile developer"), city: "jeddah", university: "kau", major: t("علوم الحاسب", "Computer science"), years: 3, skills: ["Flutter", "Swift", "Firebase"], open: true },
  { id: "p9", username: "hessa.alnaim", name: t("حصة النعيم", "Hessa Alnaim"), headline: t("طالبة نظم معلومات، تدريب تعاوني", "Information systems student, co-op"), city: "ahsa", university: "iau", major: t("نظم المعلومات", "Information systems"), years: 0, skills: ["SQL", "Power BI"], open: true },
  { id: "p10", username: "yousef.alsubaie", name: t("يوسف السبيعي", "Yousef Alsubaie"), headline: t("مهندس مدني", "Civil engineer"), city: "dammam", university: "kfupm", major: t("الهندسة المدنية", "Civil engineering"), years: 4, skills: ["AutoCAD", "Primavera", "Revit"], open: true },
  { id: "p11", username: "joud.alshammari", name: t("جود الشمري", "Joud Alshammari"), headline: t("محاسبة", "Accountant"), city: "riyadh", university: "ksu", major: t("المحاسبة", "Accounting"), years: 2, skills: ["IFRS", "SAP", "Excel"], open: true },
  { id: "p12", username: "turki.alamri", name: t("تركي العمري", "Turki Alamri"), headline: t("طالب هندسة كهربائية", "Electrical engineering student"), city: "dhahran", university: "kfupm", major: t("الهندسة الكهربائية", "Electrical engineering"), years: 0, skills: ["MATLAB", "Arduino"], open: true },
]

export function personById(id: string) {
  return PEOPLE.find((p) => p.id === id)!
}

/** Staff and supervisors who appear around the user. */
export const CONTACTS = {
  recruiterNamaa: { name: t("هند السالم", "Hind Alsalem"), role: t("مسؤولة التوظيف، نماء الرقمية", "Recruiter, Namaa Digital") },
  recruiterKhebra: { name: t("ماجد العنزي", "Majed Alanazi"), role: t("مدير الموارد البشرية، بيت الخبرة", "HR manager, Bait Al Khebra") },
  academicSupervisor: { name: t("د. أحمد البوعينين", "Dr. Ahmed Albuainain"), role: t("المشرف الأكاديمي، قسم نظم المعلومات", "Academic supervisor, Information Systems") },
  workplaceSupervisor: { name: t("م. سلطان الدوسري", "Eng. Sultan Aldossary"), role: t("مشرف جهة التدريب، نماء الرقمية", "Workplace supervisor, Namaa Digital") },
  careerOffice: { name: t("أ. منيرة الخالدي", "Muneera Alkhalidi"), role: t("مكتب الخريجين والتوظيف", "Career and alumni office") },
}
