import { JobsTopBar } from "@/components/shell/jobs-topbar"
import { SearchProvider } from "@/components/shell/search"
import { SiteFooter } from "@/components/shell/site-footer"
import { SmoothHash } from "@/components/shell/smooth-hash"
import { langOf } from "@/lib/page"

export default async function JobsPublicLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <SearchProvider>
      <div className="flex min-h-dvh flex-col">
        <JobsTopBar />
        <main className="flex-1">{children}</main>
        <SiteFooter lang={lang} />
      </div>
      <SmoothHash />
    </SearchProvider>
  )
}
