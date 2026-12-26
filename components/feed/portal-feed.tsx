import { PageHeader } from "@/components/page-header"
import { HomeTabs } from "@/components/feed/home-tabs"
import { FeedView } from "@/components/feed/feed"
import { FEEDS, type FeedAudience } from "@/lib/data/feed"
import { tx, type Lang } from "@/lib/i18n"

/** The feed inside a workspace: Home's second view. */
export function PortalFeed({ lang, base, audience }: { lang: Lang; base: "/me" | "/company" | "/university"; audience: FeedAudience }) {
  return (
    <>
      <PageHeader className="mb-4 md:mb-5" title={tx(lang, { ar: "المستجدات", en: "Feed" })} description={tx(lang, FEEDS[audience].lead)} />
      <HomeTabs base={base} className="mb-6" />
      <FeedView />
    </>
  )
}
