import { t } from "./core"
import type { Txt } from "@/lib/i18n"

/* Announcements staff send to users: a short notice to chosen roles on a chosen product. */

export const AUDIENCES = ["individual", "student", "company", "university", "faculty"] as const
export type Audience = (typeof AUDIENCES)[number]

export const AUDIENCE_LABELS: Record<Audience, Txt> = {
  individual: t("الأفراد", "Individuals"),
  student: t("الطلاب", "Students"),
  company: t("المنشآت", "Companies"),
  university: t("مكاتب الجامعات", "University offices"),
  faculty: t("أعضاء هيئة التدريس", "Faculty"),
}

/** Accounts behind each audience, used for the reach shown before and after sending. */
export const AUDIENCE_SIZE: Record<Audience, number> = {
  individual: 18420,
  student: 9640,
  company: 1240,
  university: 31,
  faculty: 618,
}

export const ANNOUNCE_PRODUCTS = ["all", "jobs", "seerah", "incubator"] as const
export type AnnounceProduct = (typeof ANNOUNCE_PRODUCTS)[number]

export const ANNOUNCE_PRODUCT_LABELS: Record<AnnounceProduct, Txt> = {
  all: t("كل المنتجات", "Every product"),
  jobs: t("وظائف موك هب", "MockHub Jobs"),
  seerah: t("سيرة موك هب", "MockHub Seerah"),
  incubator: t("حاضنة موك هب الرقمية", "MockHub Digital Incubator"),
}

/** Share of an audience active on each product (everyone sees "all"). */
const PRODUCT_SHARE: Record<AnnounceProduct, number> = { all: 1, jobs: 0.96, seerah: 0.22, incubator: 0.08 }

export function reachOf(audience: Audience[], product: AnnounceProduct) {
  return Math.round(audience.reduce((n, a) => n + AUDIENCE_SIZE[a], 0) * PRODUCT_SHARE[product])
}

export type Announcement = {
  id: string
  title: Txt
  body: Txt
  audience: Audience[]
  product: AnnounceProduct
  /** When it goes out (in the future while scheduled). */
  at: number
  reach: number
  by: string
  /** Set when read: still waiting for its time. */
  scheduled?: boolean
}

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "an-3", by: "support@mockhub.example.com", at: Date.UTC(2026, 11, 6, 6, 0), audience: ["student", "faculty", "university"], product: "jobs",
    title: t("فتح التسجيل في التدريب الصيفي", "Summer co-op registration is open"),
    body: t("يمكن للطلاب التقديم على فرص التدريب الصيفي حتى 15 يناير. مكاتب الجامعات ترى الطلبات في لوحة التدريب.", "Students can apply for summer co-op places until 15 January. University offices see applications on the co-op board."),
    reach: reachOf(["student", "faculty", "university"], "jobs"),
  },
  {
    id: "an-2", by: "support@mockhub.example.com", at: Date.UTC(2026, 10, 28, 7, 30), audience: ["company"], product: "jobs",
    title: t("فواتير ضريبية جديدة", "New tax invoices"),
    body: t("تصدر الفواتير الآن برقم المنشأة الضريبي تلقائياً. راجعوا بياناتكم في الإعدادات ← الفوترة.", "Invoices now carry your VAT number automatically. Check your details in Settings → Billing."),
    reach: reachOf(["company"], "jobs"),
  },
  {
    id: "an-1", by: "support@mockhub.example.com", at: Date.UTC(2026, 10, 18, 9, 0), audience: ["individual", "student"], product: "seerah",
    title: t("بطاقات سيرة بتصميم جديد", "Seerah cards in a new finish"),
    body: t("أصبحت بطاقات سيرة متاحة بلون الرمل، ويصل الطلب خلال ثلاثة أيام عمل.", "Seerah cards now come in sand, delivered within three working days."),
    reach: reachOf(["individual", "student"], "seerah"),
  },
]
