import Link from "next/link"
import { GroupMark } from "@/components/brand/logos"
import { tx, type Lang } from "@/lib/i18n"
import { siteUrl } from "@/lib/sites"

const COLS = [
  {
    title: { ar: "المنتجات", en: "Products" },
    links: [
      { t: { ar: "وظائف موك هب", en: "MockHub Jobs" }, href: siteUrl("jobs", "/") },
      { t: { ar: "سيرة موك هب", en: "MockHub Seerah" }, href: siteUrl("seerah", "/") },
      { t: { ar: "حاضنة موك هب الرقمية", en: "MockHub Digital Incubator" }, href: siteUrl("incubator", "/") },
      { t: { ar: "رحلاتي", en: "Rihlati" }, href: siteUrl("hub", "/rihlati") },
    ],
  },
  {
    title: { ar: "موك هب", en: "MockHub" },
    links: [
      { t: { ar: "عن موك هب", en: "About MockHub" }, href: siteUrl("hub", "/about") },
      { t: { ar: "الاستشارات", en: "Consulting" }, href: siteUrl("hub", "/#consulting") },
      { t: { ar: "المستثمرون", en: "Investors" }, href: siteUrl("hub", "/investors") },
      { t: { ar: "تواصل معنا", en: "Contact" }, href: siteUrl("hub", "/contact") },
    ],
  },
  {
    title: { ar: "للجهات", en: "For organisations" },
    links: [
      { t: { ar: "الشركات", en: "Companies" }, href: siteUrl("jobs", "/signin?as=company") },
      { t: { ar: "الجامعات", en: "Universities" }, href: siteUrl("jobs", "/#universities") },
      { t: { ar: "مؤشرات السوق", en: "Market indicators" }, href: siteUrl("jobs", "/market") },
    ],
  },
]

/*
 * Footer background: one seamless two-tone hexagon grid anchored on the centre
 * line, with the incubator trio as three real cells of it (no text), centred
 * above the columns. Still, so nothing jumps.
 */
const CELL = (x: number, y: number) => ({
  l: `${x},${y} ${x - 28},${y + 16} ${x - 28},${y + 60} ${x},${y + 76}`,
  r: `${x},${y} ${x + 28},${y + 16} ${x + 28},${y + 60} ${x},${y + 76}`,
})
const TRIO: [number, string, string][] = [
  [-60, "#D8C9AE", "#C4B391"],
  [0, "#B3AEA4", "#A29D93"],
  [60, "#8C877D", "#787369"],
]

function FooterHexagons() {
  return (
    <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
      <svg x="50%" y="-42" overflow="visible">
        <defs>
          <pattern id="footer-hex" width="60" height="128" patternUnits="userSpaceOnUse">
            {[[30, 2], [0, 66], [60, 66], [0, -62], [60, -62]].map(([x, y]) => {
              const c = CELL(x, y)
              return (
                <g key={`${x}-${y}`}>
                  <polygon points={c.l} fill="var(--hex-l)" />
                  <polygon points={c.r} fill="var(--hex-r)" />
                </g>
              )
            })}
          </pattern>
        </defs>
        <rect x="-4000" y="-200" width="8000" height="4000" fill="url(#footer-hex)" />
        {TRIO.map(([x, l, r]) => {
          const c = CELL(x, 66)
          return (
            <g key={x}>
              <polygon points={c.l} fill={l} />
              <polygon points={c.r} fill={r} />
            </g>
          )
        })}
      </svg>
    </svg>
  )
}

export function SiteFooter({ lang }: { lang: Lang; pattern?: string }) {
  return (
    <footer className="relative mt-16 overflow-hidden md:mt-24 border-t bg-paper-muted pb-[calc(var(--bottom-nav-h,6rem)+1.5rem)] lg:pb-0">
      <FooterHexagons />
      <div className="relative mx-auto grid max-w-7xl grid-cols-3 gap-x-4 gap-y-8 px-5 pt-34 pb-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-10 md:px-10 md:pb-14">
        <div className="col-span-3 flex flex-col gap-4 md:col-span-1">
          <Link href={siteUrl("hub", "/")} className="flex items-center gap-3">
            <GroupMark className="size-9" />
            <span className="text-lg font-semibold">{tx(lang, { ar: "مجموعة موك هب", en: "MockHub Group" })}</span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {tx(lang, {
              ar: "موك هب، الرياض. منصة سعودية واحدة للعمل والمواهب والنمو، وبياناتها داخل المملكة.",
              en: "MockHub, Riyadh. One Saudi platform for work, talent and growth, with its data kept in the Kingdom.",
            })}
          </p>
          {/* Vision 2030: the logo as issued for light, colours inverted for dark */}
          <span role="img" aria-label={tx(lang, { ar: "رؤية 2030", en: "Vision 2030" })} className="mt-2 block h-11 w-[66px]">
            <img src="/brand/vision-2030-light.webp" alt="" width={170} height={114} loading="lazy" decoding="async" className="size-full object-contain dark:hidden" />
            <img src="/brand/vision-2030-dark.webp" alt="" width={170} height={114} loading="lazy" decoding="async" className="hidden size-full object-contain dark:block" />
          </span>
        </div>
        {COLS.map((c) => (
          <div key={c.title.en} className="flex flex-col gap-3">
            <div className="text-sm font-semibold">{tx(lang, c.title)}</div>
            <ul className="flex flex-col gap-1">
              {c.links.map((l) => (
                <li key={l.t.en}>
                  <a href={l.href} className="flex min-h-10 items-center text-sm text-muted-foreground transition-colors hover:text-foreground">{tx(lang, l.t)}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="relative mx-auto flex max-w-7xl flex-col gap-2 border-t px-5 py-6 text-xs text-muted-foreground md:flex-row md:flex-wrap md:justify-between md:px-10">
        <p className="md:w-full">
          {tx(lang, {
            ar: "نموذج تصميمي غير رسمي من فهد البسام.",
            en: "Unofficial mockup by Fahad Al-Bassam.",
          })}
        </p>
        <span>© {new Date().getFullYear()} {tx(lang, { ar: "مجموعة موك هب", en: "MockHub Group" })}</span>
        <span>{tx(lang, { ar: "بياناتك ومحادثاتك محفوظة داخل المملكة وفق نظام حماية البيانات الشخصية.", en: "Your data and conversations stay in the Kingdom under the Personal Data Protection Law." })}</span>
      </div>
    </footer>
  )
}
