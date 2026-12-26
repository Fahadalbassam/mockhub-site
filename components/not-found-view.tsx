import Link from "next/link"
import { Pattern } from "@/components/brand/pattern"
import { Button } from "@/components/ui/button"
import { tx, type Lang } from "@/lib/i18n"

export function NotFoundView({ lang, home = "/" }: { lang: Lang; home?: string }) {
  return (
    <div className="relative flex min-h-[70dvh] items-center justify-center overflow-hidden px-6 py-20">
      <Pattern name="check" className="opacity-80" />
      <div className="relative flex max-w-md flex-col items-center gap-5 rounded-3xl bg-background/90 px-8 py-10 text-center">
        <svg viewBox="0 0 120 120" className="size-20 text-stone" aria-hidden>
          <path d="M28 98 A46 46 0 1 1 98 92" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeDasharray="6 14" />
          <circle cx="60" cy="60" r="8" fill="currentColor" />
        </svg>
        <h1 className="text-2xl font-semibold">{tx(lang, { ar: "لم نجد هذه الصفحة", en: "We couldn't find this page" })}</h1>
        <p className="leading-relaxed text-muted-foreground">
          {tx(lang, { ar: "ربما تغيّر الرابط أو أُغلقت الصفحة. ابدأ من الرئيسية أو ابحث عمّا تريد.", en: "The link may have changed or the page was closed. Start from home or search for what you need." })}
        </p>
        <Button render={<Link href={home} />} className="h-11 rounded-full px-6">{tx(lang, { ar: "العودة للرئيسية", en: "Back to home" })}</Button>
      </div>
    </div>
  )
}
