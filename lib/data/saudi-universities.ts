import { t, type CityId } from "./core"
import type { Txt } from "@/lib/i18n"

/*
 * Saudi universities and their email domains (docs/PLATFORM-LOGIC.md,
 * "Companies and universities in the admin"). Public universities plus the
 * main private universities and colleges overseen by the Ministry of
 * Education. Sub-domains (e.g. student addresses) match their parent
 * domain. `verified: true` means the domain was confirmed on the
 * university's own website (Dec 2026); the others are not confirmed.
 * The `*.example.com` domains exist only for the made-up seed people.
 */

export type UniStatus = "not_on_platform" | "invited" | "active" | "paused"

export type RegistryUniversity = {
  id: string
  name: Txt
  short: Txt
  city: Txt
  /** Our city id where one exists, for profile pages. */
  cityId?: CityId
  domains: string[]
  kind: "public" | "private"
  status: UniStatus
  verified: boolean
  /** Invited university admins (seed). */
  admins: string[]
}

const u = (
  id: string, ar: string, en: string, shortAr: string, shortEn: string, cityAr: string, cityEn: string,
  domains: string[], kind: "public" | "private", status: UniStatus, verified: boolean, cityId?: CityId, admins: string[] = [],
): RegistryUniversity => ({ id, name: t(ar, en), short: t(shortAr, shortEn), city: t(cityAr, cityEn), cityId, domains, kind, status, verified, admins })

export const SAUDI_UNIVERSITIES: RegistryUniversity[] = [
  // Public universities
  u("ksu", "جامعة الملك سعود", "King Saud University", "جامعة الملك سعود", "KSU", "الرياض", "Riyadh", ["ksu.edu.sa", "ksu.example.com"], "public", "active", true, "riyadh", ["alumni@ksu.example.com"]),
  u("kau", "جامعة الملك عبدالعزيز", "King Abdulaziz University", "جامعة الملك عبدالعزيز", "KAU", "جدة", "Jeddah", ["kau.edu.sa"], "public", "active", true, "jeddah"),
  u("kfupm", "جامعة الملك فهد للبترول والمعادن", "King Fahd University of Petroleum and Minerals", "جامعة الملك فهد", "KFUPM", "الظهران", "Dhahran", ["kfupm.edu.sa", "kfupm.example.com"], "public", "active", true, "dhahran", ["career@kfupm.example.com"]),
  u("kfu", "جامعة الملك فيصل", "King Faisal University", "جامعة الملك فيصل", "KFU", "الأحساء", "Al-Ahsa", ["kfu.edu.sa", "kfu.example.com"], "public", "invited", true, "ahsa", ["career@kfu.example.com"]),
  u("iau", "جامعة الإمام عبدالرحمن بن فيصل", "Imam Abdulrahman Bin Faisal University", "جامعة الإمام عبدالرحمن", "IAU", "الدمام", "Dammam", ["iau.edu.sa", "iau.example.com"], "public", "active", true, "dammam", ["career@iau.example.com", "coop@iau.example.com"]),
  u("uqu", "جامعة أم القرى", "Umm Al-Qura University", "جامعة أم القرى", "UQU", "مكة المكرمة", "Makkah", ["uqu.edu.sa"], "public", "active", true, "makkah"),
  u("iu", "الجامعة الإسلامية بالمدينة المنورة", "Islamic University of Madinah", "الجامعة الإسلامية", "IU", "المدينة المنورة", "Madinah", ["iu.edu.sa"], "public", "not_on_platform", true, "madinah"),
  u("imamu", "جامعة الإمام محمد بن سعود الإسلامية", "Imam Mohammad Ibn Saud Islamic University", "جامعة الإمام", "IMSIU", "الرياض", "Riyadh", ["imamu.edu.sa"], "public", "not_on_platform", false, "riyadh"),
  u("kku", "جامعة الملك خالد", "King Khalid University", "جامعة الملك خالد", "KKU", "أبها", "Abha", ["kku.edu.sa"], "public", "not_on_platform", true),
  u("qu", "جامعة القصيم", "Qassim University", "جامعة القصيم", "QU", "بريدة", "Buraydah", ["qu.edu.sa", "qu.example.com"], "public", "invited", true),
  u("taibahu", "جامعة طيبة", "Taibah University", "جامعة طيبة", "TU", "المدينة المنورة", "Madinah", ["taibahu.edu.sa"], "public", "not_on_platform", true, "madinah"),
  u("tu", "جامعة الطائف", "Taif University", "جامعة الطائف", "TU", "الطائف", "Taif", ["tu.edu.sa"], "public", "not_on_platform", false),
  u("uoh", "جامعة حائل", "University of Hail", "جامعة حائل", "UoH", "حائل", "Hail", ["uoh.edu.sa"], "public", "not_on_platform", true),
  u("jazanu", "جامعة جازان", "Jazan University", "جامعة جازان", "JazanU", "جازان", "Jazan", ["jazanu.edu.sa"], "public", "not_on_platform", false),
  u("ju", "جامعة الجوف", "Jouf University", "جامعة الجوف", "JU", "سكاكا", "Sakaka", ["ju.edu.sa"], "public", "not_on_platform", true),
  u("bu", "جامعة الباحة", "Al-Baha University", "جامعة الباحة", "BU", "الباحة", "Al-Baha", ["bu.edu.sa"], "public", "not_on_platform", false),
  u("ut", "جامعة تبوك", "University of Tabuk", "جامعة تبوك", "UT", "تبوك", "Tabuk", ["ut.edu.sa"], "public", "not_on_platform", true),
  u("nu", "جامعة نجران", "Najran University", "جامعة نجران", "NU", "نجران", "Najran", ["nu.edu.sa"], "public", "not_on_platform", false),
  u("nbu", "جامعة الحدود الشمالية", "Northern Border University", "جامعة الحدود الشمالية", "NBU", "عرعر", "Arar", ["nbu.edu.sa"], "public", "not_on_platform", true),
  u("pnu", "جامعة الأميرة نورة بنت عبدالرحمن", "Princess Nourah bint Abdulrahman University", "جامعة الأميرة نورة", "PNU", "الرياض", "Riyadh", ["pnu.edu.sa"], "public", "active", true, "riyadh"),
  u("psau", "جامعة الأمير سطام بن عبدالعزيز", "Prince Sattam bin Abdulaziz University", "جامعة الأمير سطام", "PSAU", "الخرج", "Al-Kharj", ["psau.edu.sa"], "public", "not_on_platform", true),
  u("su", "جامعة شقراء", "Shaqra University", "جامعة شقراء", "SU", "شقراء", "Shaqra", ["su.edu.sa"], "public", "not_on_platform", false),
  u("mu", "جامعة المجمعة", "Majmaah University", "جامعة المجمعة", "MU", "المجمعة", "Al-Majmaah", ["mu.edu.sa"], "public", "not_on_platform", false),
  u("seu", "الجامعة السعودية الإلكترونية", "Saudi Electronic University", "الجامعة الإلكترونية", "SEU", "الرياض", "Riyadh", ["seu.edu.sa"], "public", "not_on_platform", false, "riyadh"),
  u("uj", "جامعة جدة", "University of Jeddah", "جامعة جدة", "UJ", "جدة", "Jeddah", ["uj.edu.sa"], "public", "not_on_platform", true, "jeddah"),
  u("ub", "جامعة بيشة", "University of Bisha", "جامعة بيشة", "UB", "بيشة", "Bisha", ["ub.edu.sa"], "public", "not_on_platform", false),
  u("uhb", "جامعة حفر الباطن", "University of Hafr Al Batin", "جامعة حفر الباطن", "UHB", "حفر الباطن", "Hafr Al Batin", ["uhb.edu.sa"], "public", "not_on_platform", false),
  u("ksau", "جامعة الملك سعود بن عبدالعزيز للعلوم الصحية", "King Saud bin Abdulaziz University for Health Sciences", "جامعة العلوم الصحية", "KSAU-HS", "الرياض", "Riyadh", ["ksau-hs.edu.sa"], "public", "not_on_platform", false, "riyadh"),
  // Private universities and colleges
  u("kaust", "جامعة الملك عبدالله للعلوم والتقنية", "King Abdullah University of Science and Technology", "كاوست", "KAUST", "ثول", "Thuwal", ["kaust.edu.sa"], "private", "not_on_platform", true),
  u("alfaisal", "جامعة الفيصل", "Alfaisal University", "جامعة الفيصل", "Alfaisal", "الرياض", "Riyadh", ["alfaisal.edu"], "private", "not_on_platform", false, "riyadh"),
  u("psu", "جامعة الأمير سلطان", "Prince Sultan University", "جامعة الأمير سلطان", "PSU", "الرياض", "Riyadh", ["psu.edu.sa"], "private", "not_on_platform", false, "riyadh"),
  u("effat", "جامعة عفت", "Effat University", "جامعة عفت", "Effat", "جدة", "Jeddah", ["effatuniversity.edu.sa"], "private", "not_on_platform", false, "jeddah"),
  u("dah", "جامعة دار الحكمة", "Dar Al-Hekma University", "جامعة دار الحكمة", "DAH", "جدة", "Jeddah", ["dah.edu.sa"], "private", "not_on_platform", false, "jeddah"),
  u("yu", "جامعة اليمامة", "Al Yamamah University", "جامعة اليمامة", "YU", "الرياض", "Riyadh", ["yu.edu.sa"], "private", "not_on_platform", true, "riyadh"),
  u("pmu", "جامعة الأمير محمد بن فهد", "Prince Mohammad bin Fahd University", "جامعة الأمير محمد بن فهد", "PMU", "الخبر", "Khobar", ["pmu.edu.sa", "pmu.example.com"], "private", "invited", true, "khobar"),
  u("arabou", "الجامعة العربية المفتوحة", "Arab Open University", "الجامعة العربية المفتوحة", "AOU", "الرياض", "Riyadh", ["arabou.edu.sa"], "private", "not_on_platform", false, "riyadh"),
  u("ubt", "جامعة الأعمال والتكنولوجيا", "University of Business and Technology", "جامعة الأعمال والتكنولوجيا", "UBT", "جدة", "Jeddah", ["ubt.edu.sa"], "private", "not_on_platform", true, "jeddah"),
  u("fbsu", "جامعة فهد بن سلطان", "Fahad Bin Sultan University", "جامعة فهد بن سلطان", "FBSU", "تبوك", "Tabuk", ["fbsu.edu.sa"], "private", "not_on_platform", false),
  u("dau", "جامعة دار العلوم", "Dar Al Uloom University", "جامعة دار العلوم", "DAU", "الرياض", "Riyadh", ["dau.edu.sa"], "private", "not_on_platform", true, "riyadh"),
  u("um", "جامعة المعرفة", "Almaarefa University", "جامعة المعرفة", "UM", "الرياض", "Riyadh", ["um.edu.sa"], "private", "not_on_platform", true, "riyadh"),
  u("riyadh", "جامعة رياض العلم", "Riyadh Elm University", "جامعة رياض العلم", "REU", "الرياض", "Riyadh", ["riyadh.edu.sa"], "private", "not_on_platform", false, "riyadh"),
  u("upm", "جامعة الأمير مقرن بن عبدالعزيز", "University of Prince Mugrin", "جامعة الأمير مقرن", "UPM", "المدينة المنورة", "Madinah", ["upm.edu.sa"], "private", "not_on_platform", true, "madinah"),
  u("sr", "جامعة سليمان الراجحي", "Sulaiman Al Rajhi University", "جامعة سليمان الراجحي", "SRU", "البكيرية", "Al Bukayriyah", ["sr.edu.sa"], "private", "not_on_platform", true),
  u("uom", "جامعة المستقبل", "Mustaqbal University", "جامعة المستقبل", "UoM", "بريدة", "Buraydah", ["uom.edu.sa"], "private", "not_on_platform", false),
  u("ibnsina", "كلية ابن سينا الأهلية للعلوم الطبية", "Ibn Sina National College for Medical Studies", "كلية ابن سينا", "ISNC", "جدة", "Jeddah", ["ibnsina.edu.sa"], "private", "not_on_platform", false, "jeddah"),
  u("bmc", "كليات البترجي الطبية", "Batterjee Medical College", "كليات البترجي", "BMC", "جدة", "Jeddah", ["bmc.edu.sa"], "private", "not_on_platform", false, "jeddah"),
  u("arabeast", "كليات الشرق العربي", "Arab East Colleges", "كليات الشرق العربي", "AEC", "الرياض", "Riyadh", ["arabeast.edu.sa"], "private", "not_on_platform", false, "riyadh"),
]

/** What sign-in needs from the registry. GET /api/universities serves it with staff changes applied. */
export type SignInUniversity = { id: string; name: Txt; status: UniStatus; domains: string[] }

/** The first entry whose domains match this email. Sub-domains match their parent domain. */
export function matchUniversity<T extends { domains: string[] }>(email: string, list: T[]): T | undefined {
  const domain = email.trim().toLowerCase().split("@")[1]
  if (!domain) return undefined
  return list.find((x) => x.domains.some((d) => domain === d || domain.endsWith("." + d)))
}

/** The registry entry whose domains match this email, if any. */
export function registryFromEmail(email: string): RegistryUniversity | undefined {
  return matchUniversity(email, SAUDI_UNIVERSITIES)
}

/**
 * The university sign-in recognises for this email. A university staff
 * paused is treated like one that isn't listed. Without `list`, the seed.
 */
export function recognisedUniversity(email: string, list?: SignInUniversity[]): SignInUniversity | undefined {
  const match = matchUniversity<SignInUniversity>(email, list ?? SAUDI_UNIVERSITIES)
  return match && match.status !== "paused" ? match : undefined
}

/** An academic Saudi address (.edu.sa) whose university is not recognised (unlisted or paused). */
export function isUnlistedEduSa(email: string, list?: SignInUniversity[]) {
  const domain = email.trim().toLowerCase().split("@")[1] ?? ""
  return domain.endsWith(".edu.sa") && !recognisedUniversity(email, list)
}

export const UNI_STATUS_LABELS: Record<UniStatus, Txt> = {
  not_on_platform: t("ليست على موك هب بعد", "Not on MockHub yet"),
  invited: t("مدعوة", "Invited"),
  active: t("نشطة", "Active"),
  paused: t("موقوفة", "Paused"),
}

/*
 * Public universities on the Ministry of Education's list
 * (moe.gov.sa/en/education/higher-education/universitieslist, checked 7 Dec 2026).
 * The Ministry lists 29, each with its website on the same domain we hold above.
 * KAUST is on that list, so the admin counts it as public although its entry
 * above says private. The Ministry lists Saudi Electronic
 * University (seu.edu.sa) as "Prince Musaid bin Abdulrahman University"; the
 * entry above keeps the name the university's own site uses.
 * Logos: none are stored yet. Each university's logo should be taken from its
 * own site with permission before it is shown.
 */
export const MOE_PUBLIC_UNIVERSITY_IDS = [
  "uqu", "iu", "imamu", "ksu", "kau", "kfupm", "kfu", "kku", "qu", "taibahu", "tu", "uoh", "jazanu", "ju", "bu",
  "ut", "nu", "nbu", "pnu", "ksau", "iau", "psau", "su", "mu", "seu", "uj", "ub", "kaust", "uhb",
] as const
