import { ChromeGate } from "@/components/shell/chrome-gate"
import { HubTopBar } from "@/components/shell/hub-chrome"
import { SiteFooter } from "@/components/shell/site-footer"
import { SmoothHash } from "@/components/shell/smooth-hash"
import { langOf } from "@/lib/page"

export default async function HubLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="flex min-h-dvh flex-col">
      <ChromeGate><HubTopBar /></ChromeGate>
      <main className="flex-1">{children}</main>
      <ChromeGate><SiteFooter lang={lang} /></ChromeGate>
      <SmoothHash />
    </div>
  )
}
