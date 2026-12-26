import type { Metadata } from "next"
import { PortalFeed } from "@/components/feed/portal-feed"
import { langOf } from "@/lib/page"

export const metadata: Metadata = { title: "المستجدات" }

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return <PortalFeed lang={lang} base="/university" audience="university" />
}
