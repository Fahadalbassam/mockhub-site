import type { Metadata } from "next"
import { FeedView } from "@/components/feed/feed"
import { FEEDS } from "@/lib/data/feed"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "المستجدات" }

/** The public feed: anyone reads it; pressing an action signed out opens the sign-in sheet. */
export default async function FeedPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "المستجدات", en: "Feed" })}</h1>
        <p className="max-w-2xl text-muted-foreground">{tx(lang, FEEDS.guest.lead)}</p>
      </div>
      <FeedView />
    </div>
  )
}
