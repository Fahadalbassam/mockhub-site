"use client"

import { useLang } from "@/components/providers/lang"
import { tx, type Txt } from "@/lib/i18n"

/*
 * «لمسة واحدة بدل الورق»: the printed card pulled apart into its layers.
 * The drawing is a text-free SVG; the printed words sit on top in the same
 * card-plane matrices, so they use the site's own font and language.
 */

const VB = [150, 140, 980, 740] as const
const FRONT = "matrix(1.89834 0.62143 1.00936 -1.16873 430 289.13048)"
const BACK = "matrix(1.89834 0.62143 1.00936 -1.16873 430 644.91733)"
const LABELS: { y: number; name: Txt; line?: Txt }[] = [
  { y: 405.7, name: { ar: "الوجه الأمامي", en: "The front" }, line: { ar: "مطبوع باسمك", en: "Printed with your name" } },
  { y: 642.9, name: { ar: "شريحة NFC", en: "NFC chip" }, line: { ar: "تحمل رابط ملفك فقط، لا بياناتك", en: "Holds only the link to your profile, not your data" } },
  { y: 761.5, name: { ar: "الوجه الخلفي", en: "The back" } },
]
const pct = (v: number, i: 0 | 1) => `${((v - VB[i]) / VB[i + 2]) * 100}%`

export function SeerahLayers({ className }: { className?: string }) {
  const lang = useLang()
  const ar = lang === "ar"
  return (
    <figure dir="ltr" className={className}>
      <div className="overflow-hidden rounded-3xl bg-[#F6F4EF] px-[3%] py-[4%]">
      <div className="relative" style={{ aspectRatio: `${VB[2]} / ${VB[3]}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/scenes/seerah-card-layers.svg" alt="" width={VB[2]} height={VB[3]} className="absolute inset-0 size-full" />
        <svg viewBox={VB.join(" ")} className="absolute inset-0 size-full" aria-hidden>
          <g transform={FRONT}>
            <g transform="scale(1,-1)">
              <text x="74" y="8" textAnchor="end" direction={ar ? "rtl" : "ltr"} fontSize="15" fontWeight="600" fill="#1F1D1A" style={{ textAnchor: ar ? "start" : "end" }}>{ar ? "حصة النعيم" : "Hessa Alnaim"}</text>
              <text x="74" y="26" direction={ar ? "rtl" : "ltr"} fontSize="8" fill="#4A463F" style={{ textAnchor: ar ? "start" : "end" }}>{ar ? "نظم المعلومات · جامعة الإمام عبدالرحمن" : "Information systems · IAU"}</text>
            </g>
          </g>
          <g transform={BACK}>
            <g transform="scale(1,-1)">
              <text x="0" y="22" textAnchor="middle" direction={ar ? "rtl" : "ltr"} fontSize="8.5" fill="#4A463F">{ar ? "قرّب البطاقة من ستاند موك هب أو من أي هاتف" : "Hold the card to a MockHub Stand or any phone"}</text>
            </g>
          </g>
        </svg>
        {LABELS.map((l) => (
          <div key={l.name.en} dir={ar ? "rtl" : "ltr"} className="absolute w-[26%] -translate-y-1/2 ps-1 text-start" style={{ left: pct(862, 0), top: pct(l.y, 1) }}>
            <b className="block text-xs font-semibold text-[#1F1D1A] sm:text-sm">{tx(lang, l.name)}</b>
            {l.line && <span className="hidden text-xs leading-snug text-[#4A463F] sm:block">{tx(lang, l.line)}</span>}
          </div>
        ))}
      </div>
      </div>
      <figcaption dir={ar ? "rtl" : "ltr"} className="mt-2 text-center text-sm text-muted-foreground">{tx(lang, { ar: "بطاقة حقيقية بمقاس بطاقة البنك", en: "A real card, the size of a bank card" })}</figcaption>
    </figure>
  )
}
