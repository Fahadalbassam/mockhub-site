import type { Metadata } from "next"
import { OrderForm } from "@/components/seerah/order-form"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "اطلب" }

export default async function OrderPage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ item?: string }> }) {
  const lang = await langOf(params)
  const item = (await searchParams).item === "stand" ? "stand" : "card"
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-14">
      <h1 className="mb-2 text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "اطلب من سيرة موك هب", en: "Order from MockHub Seerah" })}</h1>
      <p className="mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">{tx(lang, { ar: "بطاقة باسمك تفتح ملفك بلمسة، أو ستاند لجناحك يجمع ملفات من يزوره. نؤكد الطلب وتفاصيله على بريدك.", en: "A card with your name that opens your profile with a tap, or a stand for your booth that collects the profiles of everyone who visits. We confirm the order and its details by email." })}</p>
      <OrderForm initial={item} />
    </div>
  )
}
