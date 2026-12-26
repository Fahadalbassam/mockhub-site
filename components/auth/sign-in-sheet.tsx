"use client"

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { SignInFlow } from "@/components/auth/sign-in-flow"
import type { ArtProduct } from "@/components/auth/product-art"
import { useLang, useT } from "@/components/providers/lang"
import type { Account } from "@/lib/account"
import type { Txt } from "@/lib/i18n"

export type GateOptions = {
  /** Sheet heading, e.g. "Sign in to send your request". */
  title?: Txt
  line?: Txt
  /** Prefill the email (a work email typed in the form). */
  email?: string
  /** Open the role step on this choice for a new email. */
  role?: "company" | "individual"
}

export function SignInSheet({ open, onOpenChange, product, options, onDone }: { open: boolean; onOpenChange: (o: boolean) => void; product: ArtProduct; options: GateOptions; onDone: (a: Account) => void }) {
  const tr = useT()
  const lang = useLang()
  // Client-only (loaded on first use), so the width is known on the first render.
  const mobile = window.innerWidth < 1024
  const title = tr(options.title ?? { ar: "سجّل الدخول للمتابعة", en: "Sign in to continue" })
  const line = tr(options.line ?? { ar: "حساب واحد لكل منتجات موك هب، بلا كلمة مرور. يبقى ما كتبته كما هو.", en: "One account for every MockHub product, no password. What you typed stays as it is." })
  const flow = open ? <SignInFlow product={product} onDone={onDone} initialEmail={options.email} preferRole={options.role} intro={<span className="sr-only">{line}</span>} /> : null

  if (mobile)
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="max-h-[92dvh] pb-safe">
          <DrawerHeader>
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription>{line}</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto overscroll-contain px-4 pb-6">{flow}</div>
        </DrawerContent>
      </Drawer>
    )
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={lang === "ar" ? "left" : "right"} className="w-full overflow-y-auto overscroll-contain sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{line}</SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-8">{flow}</div>
      </SheetContent>
    </Sheet>
  )
}
