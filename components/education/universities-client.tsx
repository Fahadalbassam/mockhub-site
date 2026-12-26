"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import dynamic from "next/dynamic"
import { useT } from "@/components/providers/lang"
import { useAccount } from "@/lib/account"
import { siteUrl } from "@/lib/sites"
import { cn } from "@/lib/utils"

/** The meeting form (calendar and step animation) loads when the sheet first opens. */
/* The sheet and the meeting form load on the first press. */
const Panel = dynamic(() => import("@/components/me/panel").then((m) => m.Panel), { ssr: false })
const MeetingBooking = dynamic(() => import("@/components/hub/meeting-booking").then((m) => m.MeetingBooking), { ssr: false, loading: () => <div className="h-96" aria-hidden /> })

/** «احجز عرضاً»: the meeting form, for a walkthrough of the university space. */
export function WalkthroughButton({ className }: { className?: string }) {
  const tr = useT()
  const [open, setOpen] = React.useState(false)
  const [used, setUsed] = React.useState(false)
  return (
    <>
      <Button variant="outline" className={cn("h-13 rounded-full border-foreground bg-transparent px-7 text-base", className)} onPointerEnter={() => void import("@/components/me/panel")} onClick={() => { setUsed(true); setOpen(true) }}>
        {tr({ ar: "احجز عرضاً", en: "Book a walkthrough" })}
      </Button>
      {used && <Panel open={open} onOpenChange={setOpen} title={tr({ ar: "احجز عرضاً لجامعتك", en: "Book a walkthrough for your university" })} description={tr({ ar: "نعرض لكم مساحة الجامعة بأرقامها في اجتماع مرئي أو في مكتب موك هب.", en: "We'll walk you through the university space with its figures, by video or at MockHub's office." })}>
        <div className="pb-6"><MeetingBooking purpose="universities" /></div>
      </Panel>}
    </>
  )
}

/**
 * A link into the university portal: the real screen for a signed-in university
 * office, otherwise Jobs sign-in for universities, coming back to that screen.
 */
export function UniversityLink({ path, className, children, ...rest }: { path: string; className?: string; children: React.ReactNode } & Omit<React.ComponentProps<"a">, "href">) {
  const account = useAccount()
  const office = account?.role === "university"
  // These screens belong to a university office's workspace. Anyone else (only invited offices can sign in
  // as one) goes to the join form on this page instead of a sign-in they can't complete.
  const href = office ? siteUrl("jobs", path) : "#join"
  return (
    <a href={href} className={className} {...rest}>
      {children}
    </a>
  )
}
