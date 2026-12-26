import type { Metadata } from "next"
import { TeamsBrowser } from "@/components/jobs-public/teams-browser"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "الفرق" }

export default async function TeamsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <div className="mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold md:text-4xl">{tx(lang, { ar: "الفرق المهنية", en: "Professional teams" })}</h1>
        <p className="text-muted-foreground">{tx(lang, { ar: "فرق جاهزة من المحترفين، توظفها لمشروع كامل بدل البحث عن كل شخص وحده.", en: "Ready teams of professionals you can hire for a whole project, instead of finding each person on your own." })}</p>
      </div>
      <TeamsBrowser />
    </div>
  )
}
