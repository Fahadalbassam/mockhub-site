"use client"

import * as React from "react"
import Link from "next/link"
import { Pattern } from "@/components/brand/pattern"
import { Button } from "@/components/ui/button"
import { useT } from "@/components/providers/lang"

/** Shown when a page fails to load: a calm note, try again, or go home. */
export function ErrorView({ retry, digest }: { retry: () => void; digest?: string }) {
  const tr = useT()
  return (
    <div className="relative flex min-h-[70dvh] items-center justify-center overflow-hidden px-6 py-20">
      <Pattern name="check" className="opacity-80" still />
      <div className="relative flex max-w-md flex-col items-center gap-5 rounded-3xl bg-background/90 px-8 py-10 text-center" role="alert">
        <svg viewBox="0 0 120 120" className="size-20 text-stone" aria-hidden>
          <path d="M60 14 100 37v46L60 106 20 83V37Z" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
          <path d="M60 42v24" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          <circle cx="60" cy="80" r="5" fill="currentColor" />
        </svg>
        <h1 className="text-2xl font-semibold">{tr({ ar: "تعذّر فتح هذه الصفحة", en: "This page didn't open" })}</h1>
        <p className="leading-relaxed text-muted-foreground">
          {tr({ ar: "حدث خلل مؤقت من جهتنا. أعد المحاولة، وإن تكرر فارجع للرئيسية.", en: "Something went wrong on our side. Try again, and if it happens again, go back home." })}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={retry} className="h-11 rounded-full px-6">{tr({ ar: "أعد المحاولة", en: "Try again" })}</Button>
          <Button variant="outline" render={<Link href="/" />} className="h-11 rounded-full px-6">{tr({ ar: "العودة للرئيسية", en: "Back to home" })}</Button>
        </div>
        {digest && <p className="text-xs text-muted-foreground" dir="ltr">{digest}</p>}
      </div>
    </div>
  )
}
