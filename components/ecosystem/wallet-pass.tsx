"use client"

import * as React from "react"
import { Nfc, Plus } from "lucide-react"
import { SeerahMark } from "@/components/brand/logos"
import { useLang } from "@/components/providers/lang"
import { tx, type Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** A QR code drawn in the browser (the qrcode package loads only with the pass). */
export function useQr(url: string) {
  const [svg, setSvg] = React.useState("")
  React.useEffect(() => {
    let live = true
    import("qrcode").then((Q) => Q.toString(url, { type: "svg", margin: 0, color: { dark: "#1F1D1A", light: "#FFFFFF" } })).then((s) => { if (live) setSvg(s) })
    return () => { live = false }
  }, [url])
  return svg
}

export type PassField = { label: Txt; value: Txt | string }

/** The Seerah card as a phone wallet pass: same link, same tap as the printed card. */
export function WalletPass({ name, fields, opens, qrUrl, handle, className }: { name: string; fields: PassField[]; opens: Txt; qrUrl: string; handle: string; className?: string }) {
  const lang = useLang()
  const qr = useQr(qrUrl)
  const v = (x: Txt | string) => (typeof x === "string" ? x : tx(lang, x))
  return (
    <div className={cn("relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-[#1F1D1A] p-5 text-[#F5F2EC] shadow-[0_24px_48px_-24px_rgba(31,29,26,0.55)]", className)}>
      {/* two faint hexagons, the only motif on the pass */}
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute -end-8 top-16 w-32 opacity-[0.05]" aria-hidden><polygon points="50,2 92,26 92,74 50,98 8,74 8,26" fill="currentColor" /></svg>
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold"><SeerahMark className="size-6 text-[#D8C9AE]" />{tx(lang, { ar: "سيرة موك هب", en: "MockHub Seerah" })}</span>
        <span className="text-[0.7rem] text-[#C9C2B6]">{tx(lang, { ar: "بطاقة مهنية", en: "Career card" })}</span>
      </div>
      <div>
        <span className="text-[0.7rem] text-[#C9C2B6]">{tx(lang, { ar: "الاسم", en: "Name" })}</span>
        <p className="text-2xl font-semibold leading-tight">{name}</p>
      </div>
      {fields.length > 0 && (
        <dl className="grid grid-cols-2 gap-3">
          {fields.map((f) => (
            <div key={f.label.en} className="flex min-w-0 flex-col">
              <dt className="text-[0.7rem] text-[#C9C2B6]">{tx(lang, f.label)}</dt>
              <dd className="text-sm leading-snug">{v(f.value)}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="flex items-center justify-between gap-3 border-t border-[#3A3631] pt-3">
        <div className="flex flex-col">
          <span className="text-[0.7rem] text-[#C9C2B6]">{tx(lang, { ar: "اللمسة تفتح", en: "A tap opens" })}</span>
          <span className="text-sm">{tx(lang, opens)}</span>
        </div>
        <Nfc className="size-6 text-[#C9C2B6]" aria-hidden />
      </div>
      <div className="mx-auto flex flex-col items-center gap-2">
        <div className="size-32 rounded-xl bg-white p-2.5 [&_svg]:size-full" aria-label={tx(lang, { ar: "رمز QR لملفك", en: "QR code for your profile" })} role="img" dangerouslySetInnerHTML={{ __html: qr }} />
        <span dir="ltr" className="text-[0.7rem] text-[#C9C2B6]">seerah · {handle}</span>
      </div>
    </div>
  )
}

/** The pass inside a phone's wallet, with two other passes peeking above it. */
export function WalletPhone({ children, className }: { children: React.ReactNode; className?: string }) {
  const lang = useLang()
  return (
    <div className={cn("mx-auto w-full max-w-[19rem] rounded-[2.6rem] bg-[#1F1D1A] p-2.5 shadow-[0_30px_60px_-30px_rgba(31,29,26,0.6)] dark:bg-[#0F0E0D] dark:ring-1 dark:ring-[#3A3631]", className)}>
      <div className="flex flex-col gap-3 overflow-hidden rounded-[2.1rem] bg-[#F1F0EC] px-3.5 pb-6 pt-3 text-[#1F1D1A]">
        <div dir="ltr" className="flex items-center justify-between px-2 text-xs font-semibold"><span>9:41</span><span className="h-2.5 w-5 rounded-sm border border-[#1F1D1A]" aria-hidden /></div>
        <div className="flex items-center justify-between px-1">
          <span className="text-xl font-semibold">{tx(lang, { ar: "المحفظة", en: "Wallet" })}</span>
          <span className="flex size-7 items-center justify-center rounded-full bg-[#E5E3DE]" aria-hidden><Plus className="size-4" /></span>
        </div>
        <div aria-hidden className="relative -mb-24 flex flex-col">
          <span className="h-16 rounded-t-2xl bg-[#8C877D] px-4 pt-2.5 text-xs font-medium text-white">{tx(lang, { ar: "بطاقة البنك", en: "Bank card" })}</span>
          <span className="-mt-8 h-16 rounded-t-2xl bg-[#D8C9AE] px-4 pt-2.5 text-xs font-medium">{tx(lang, { ar: "تذكرة الطيران · الدمام", en: "Boarding pass · Dammam" })}</span>
        </div>
        <div className="relative pt-8">{children}</div>
        <p className="text-center text-xs text-[#4A463F]">{tx(lang, { ar: "قرّب الهاتف من ستاند موك هب", en: "Hold the phone to a MockHub Stand" })}</p>
      </div>
    </div>
  )
}
