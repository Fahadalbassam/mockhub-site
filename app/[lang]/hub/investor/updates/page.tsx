import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { FeedView } from "@/components/feed/feed"
import { FEEDS } from "@/lib/data/feed"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "المستجدات" }

/** The investor's feed: what was "Portfolio updates", plus companies seeking funding that MockHub has checked. */
export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <>
      <PageHeader title={tx(lang, { ar: "المستجدات", en: "Feed" })} description={tx(lang, FEEDS.investor.lead)} />
      <FeedView hub />
    </>
  )
}
