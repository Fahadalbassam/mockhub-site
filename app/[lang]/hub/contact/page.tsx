import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, Clock, MapPin } from "lucide-react"
import { ContactForm, type ContactType } from "@/components/hub/contact-form"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"

export const metadata: Metadata = { title: "تواصل معنا" }

const TYPES: ContactType[] = ["enquiry", "support", "partnership", "suggestion"]

export default async function ContactPage({ params, searchParams }: PageProps<"/[lang]/hub/contact">) {
  const lang = await langOf(params)
  const asked = (await searchParams).type
  const initial = TYPES.find((t) => t === asked) ?? "enquiry"
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight
  const direct = [
    { icon: MapPin, label: { ar: "المكتب", en: "Office" }, value: tx(lang, { ar: "الرياض، المنطقة الشرقية", en: "Riyadh, Eastern Province" }) },
    { icon: Clock, label: { ar: "ساعات العمل", en: "Hours" }, value: tx(lang, { ar: "الأحد إلى الخميس، 9 ص – 5 م", en: "Sunday to Thursday, 9 am – 5 pm" }) },
  ]
  const shortcuts = [
    { t: { ar: "تودّ الاستثمار؟ احجز اجتماعاً مع موك هب", en: "Looking to invest? Book a meeting with MockHub" }, href: "/investors" },
    { t: { ar: "تطلب بطاقة سيرة أو ستاند؟ اطلبه مباشرة", en: "Ordering a Seerah card or stand? Order directly" }, href: siteUrl("seerah", "/order") },
  ]
  return (
    <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 py-14 md:px-10 lg:grid-cols-[1fr_1.3fr] lg:py-20">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-semibold md:text-5xl">{tx(lang, { ar: "تواصل معنا", en: "Contact us" })}</h1>
          <p className="max-w-md text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "سؤال، أو طلب دعم، أو فكرة شراكة. يقرأ فريق موك هب كل رسالة ويردّ عليها بنفسه.", en: "A question, a support request or a partnership idea. MockHub's team reads every message and replies in person." })}</p>
        </div>
        <dl className="flex flex-col divide-y border-y">
          {direct.map((d) => (
            <div key={d.label.en} className="flex items-center gap-3 py-3.5">
              <d.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <dt className="w-32 shrink-0 text-sm text-muted-foreground">{tx(lang, d.label)}</dt>
              <dd className="min-w-0">
                <span className="font-medium">{d.value}</span>
              </dd>
            </div>
          ))}
        </dl>
        <ul className="flex flex-col gap-1">
          {shortcuts.map((s) => (
            <li key={s.href}>
              {s.href.startsWith("/") ? (
                <Link href={s.href} className="group flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground">{tx(lang, s.t)}<Arrow className="size-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden /></Link>
              ) : (
                <a href={s.href} className="group flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground">{tx(lang, s.t)}<Arrow className="size-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden /></a>
              )}
            </li>
          ))}
        </ul>
      </div>
      <ContactForm initial={initial} />
    </div>
  )
}
