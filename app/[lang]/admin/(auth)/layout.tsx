import type { Metadata } from "next"
import { GroupMark } from "@/components/brand/logos"
import { Pattern } from "@/components/brand/pattern"
import { langOf } from "@/lib/page"
import { tx } from "@/lib/i18n"

export const metadata: Metadata = { title: "إدارة موك هب", robots: { index: false, follow: false } }

export default async function AdminAuthLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const lang = await langOf(params)
  return (
    <div className="relative flex min-h-dvh items-center justify-center px-5 py-12">
      <Pattern name="honeycomb" still />
      <div className="relative flex w-full max-w-sm flex-col gap-7 rounded-3xl border bg-card p-7">
        <div className="flex items-center gap-3">
          <GroupMark className="size-9" />
          <div className="flex flex-col">
            <span className="font-semibold">{tx(lang, { ar: "إدارة موك هب", en: "MockHub admin" })}</span>
            <span className="text-sm text-muted-foreground">{tx(lang, { ar: "لفريق موك هب فقط", en: "For MockHub staff only" })}</span>
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}
