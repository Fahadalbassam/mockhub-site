import type { Metadata } from "next"
import { MyCard } from "@/components/seerah/my-card"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "بطاقتي" }

export default async function MyCardPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:px-8 md:py-14">
      <h1 className="mb-8 text-3xl font-semibold">{tx(lang, { ar: "مساحتي في سيرة", en: "My Seerah" })}</h1>
      <MyCard />
    </div>
  )
}
