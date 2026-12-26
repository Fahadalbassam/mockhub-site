import { ChromeGate } from "@/components/shell/chrome-gate"
import { IncubatorTopBar } from "@/components/incubator/chrome"
import { SiteFooter } from "@/components/shell/site-footer"
import { langOf } from "@/lib/page"

export default async function IncubatorLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="flex min-h-dvh flex-col">
      <ChromeGate><IncubatorTopBar /></ChromeGate>
      <main className="flex-1">{children}</main>
      <ChromeGate><SiteFooter lang={lang} /></ChromeGate>
    </div>
  )
}
