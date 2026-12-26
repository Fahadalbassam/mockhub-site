import { t, type CityId, type SectorId } from "./core"
import type { Txt } from "@/lib/i18n"
import { recognisedUniversity, SAUDI_UNIVERSITIES, type RegistryUniversity, type SignInUniversity } from "./saudi-universities"

export type University = {
  id: string
  domain: string
  name: Txt
  short: Txt
  city: CityId
  founded: number
  students: number
  graduatesPerYear: number
}

/** Saudi university email domains map to a university, its name and mark. */
export const UNIVERSITIES: University[] = [
  { id: "iau", domain: "iau.edu.sa", name: t("جامعة الإمام عبدالرحمن بن فيصل", "Imam Abdulrahman Bin Faisal University"), short: t("جامعة الإمام عبدالرحمن", "IAU"), city: "dammam", founded: 1975, students: 45200, graduatesPerYear: 7800 },
  { id: "ksu", domain: "ksu.edu.sa", name: t("جامعة الملك سعود", "King Saud University"), short: t("جامعة الملك سعود", "KSU"), city: "riyadh", founded: 1957, students: 61300, graduatesPerYear: 11200 },
  { id: "kfupm", domain: "kfupm.edu.sa", name: t("جامعة الملك فهد للبترول والمعادن", "King Fahd University of Petroleum and Minerals"), short: t("جامعة الملك فهد", "KFUPM"), city: "dhahran", founded: 1963, students: 10800, graduatesPerYear: 2100 },
  { id: "kau", domain: "kau.edu.sa", name: t("جامعة الملك عبدالعزيز", "King Abdulaziz University"), short: t("جامعة الملك عبدالعزيز", "KAU"), city: "jeddah", founded: 1967, students: 74500, graduatesPerYear: 12900 },
  { id: "kfu", domain: "kfu.edu.sa", name: t("جامعة الملك فيصل", "King Faisal University"), short: t("جامعة الملك فيصل", "KFU"), city: "ahsa", founded: 1975, students: 38600, graduatesPerYear: 6400 },
  { id: "pnu", domain: "pnu.edu.sa", name: t("جامعة الأميرة نورة بنت عبدالرحمن", "Princess Nourah bint Abdulrahman University"), short: t("جامعة الأميرة نورة", "PNU"), city: "riyadh", founded: 1970, students: 33400, graduatesPerYear: 6100 },
  { id: "uqu", domain: "uqu.edu.sa", name: t("جامعة أم القرى", "Umm Al-Qura University"), short: t("جامعة أم القرى", "UQU"), city: "makkah", founded: 1981, students: 52100, graduatesPerYear: 8700 },
]

/** A full profile for any registry university; the richer seed above wins where it exists. */
function fromRegistry(r: Pick<RegistryUniversity, "id" | "name" | "domains"> & { short?: Txt; cityId?: CityId }): University {
  const seeded = UNIVERSITIES.find((x) => x.id === r.id)
  if (seeded) return seeded
  const reg = SAUDI_UNIVERSITIES.find((x) => x.id === r.id)
  return { id: r.id, domain: r.domains[0] ?? reg?.domains[0] ?? "", name: r.name, short: r.short ?? reg?.short ?? r.name, city: r.cityId ?? reg?.cityId ?? "riyadh", founded: 0, students: 0, graduatesPerYear: 0 }
}

/**
 * Matches the email's domain against every Saudi university on the registry
 * (paused ones excluded). Pass the list from GET /api/universities to include
 * staff changes; without it, the seed.
 */
export function universityFromEmail(email: string, list?: SignInUniversity[]): University | undefined {
  const r = recognisedUniversity(email, list)
  return r ? fromRegistry(r) : undefined
}

export function universityById(id: string) {
  const seeded = UNIVERSITIES.find((u) => u.id === id)
  if (seeded) return seeded
  const r = SAUDI_UNIVERSITIES.find((x) => x.id === id)
  return r ? fromRegistry(r) : undefined
}

export type Company = {
  id: string
  name: Txt
  sector: SectorId
  city: CityId
  size: Txt
  founded: number
  verified: boolean
  about: Txt
  followers: number
}

export const COMPANIES: Company[] = [
  { id: "namaa", name: t("نماء الرقمية", "Namaa Digital"), sector: "tech", city: "riyadh", size: t("200–500 موظف", "200–500 employees"), founded: 2016, verified: true, followers: 4820, about: t("تبني نماء منصات رقمية للجهات الحكومية والقطاع المالي، وفريقها في الرياض والخبر.", "Namaa builds digital platforms for government and finance, with teams in Riyadh and Khobar.") },
  { id: "waha", name: t("مجموعة الواحة للتقنية", "Al Waha Technology Group"), sector: "tech", city: "khobar", size: t("500–1000 موظف", "500–1,000 employees"), founded: 2009, verified: true, followers: 6110, about: t("حلول البنية التحتية والأمن السيبراني لشركات المنطقة الشرقية.", "Infrastructure and cyber security for companies across the Eastern Province.") },
  { id: "rawasi", name: t("رواسي للاستشارات الهندسية", "Rawasi Engineering Consultants"), sector: "consulting", city: "dammam", size: t("100–200 موظف", "100–200 employees"), founded: 2004, verified: true, followers: 2390, about: t("تصميم وإشراف على مشاريع البنية التحتية والمدن.", "Design and supervision of infrastructure and urban projects.") },
  { id: "khebra", name: t("بيت الخبرة المالية", "Bait Al Khebra Finance"), sector: "finance", city: "riyadh", size: t("200–500 موظف", "200–500 employees"), founded: 2012, verified: true, followers: 3870, about: t("خدمات التمويل والاستشارات المالية للمنشآت الصغيرة والمتوسطة.", "Financing and advisory for small and medium businesses.") },
  { id: "ahsafood", name: t("دار الأحساء للأغذية", "Dar Al-Ahsa Foods"), sector: "food", city: "ahsa", size: t("500+ موظف", "500+ employees"), founded: 1998, verified: true, followers: 1940, about: t("من أكبر منتجي التمور ومشتقاتها في المملكة.", "One of the Kingdom's largest producers of dates and date products.") },
  { id: "sahab", name: t("سحاب للحلول السحابية", "Sahab Cloud Solutions"), sector: "tech", city: "jeddah", size: t("50–100 موظف", "50–100 employees"), founded: 2019, verified: false, followers: 1210, about: t("استضافة سحابية محلية تحفظ البيانات داخل المملكة.", "Local cloud hosting that keeps data inside the Kingdom.") },
  { id: "masar", name: t("مسار للخدمات اللوجستية", "Masar Logistics"), sector: "logistics", city: "dammam", size: t("1000+ موظف", "1,000+ employees"), founded: 2001, verified: true, followers: 5230, about: t("نقل وتخزين وتوزيع عبر موانئ الخليج والمنافذ البرية.", "Transport, warehousing and distribution across Gulf ports and land borders.") },
  { id: "ofoq", name: t("أفق للطاقة", "Ofoq Energy"), sector: "energy", city: "dhahran", size: t("500–1000 موظف", "500–1,000 employees"), founded: 2011, verified: true, followers: 7340, about: t("خدمات هندسية لقطاعي الطاقة التقليدية والمتجددة.", "Engineering services for conventional and renewable energy.") },
  { id: "tamkeen", name: t("تمكين للموارد البشرية", "Tamkeen HR"), sector: "hr", city: "riyadh", size: t("50–100 موظف", "50–100 employees"), founded: 2015, verified: true, followers: 980, about: t("استشارات التوظيف وبناء فرق العمل للشركات الناشئة.", "Hiring advice and team building for growing companies.") },
  { id: "ruaya", name: t("رؤية الصحية", "Ruaya Health"), sector: "health", city: "khobar", size: t("200–500 موظف", "200–500 employees"), founded: 2013, verified: true, followers: 2660, about: t("شبكة عيادات تخصصية ومركز للتحول الرقمي الصحي.", "A network of specialist clinics and a digital health centre.") },
]

export function companyById(id: string) {
  return COMPANIES.find((c) => c.id === id)!
}
