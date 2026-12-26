import type { Metadata } from "next"
import { CampaignStart } from "@/components/jobs-public/campaign-start"
import { POSTS } from "@/lib/data/posts"
import { PostsFilter } from "@/components/jobs-public/posts-filter"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الحملات والمحتوى" }

export default async function PostsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "الحملات والمحتوى", en: "Campaigns and content" })}</h1>
          <p className="text-muted-foreground">{tx(lang, { ar: "تقارير وأبحاث ومقالات من الجامعات والشركات والباحثين.", en: "Reports, research and articles from universities, companies and researchers." })}</p>
        </div>
        <CampaignStart />
      </div>
      <PostsFilter posts={POSTS} />
    </div>
  )
}
