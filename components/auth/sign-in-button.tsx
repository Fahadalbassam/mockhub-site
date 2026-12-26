"use client"

import { Button } from "@/components/ui/button"
import { useSignInGate } from "@/components/auth/sign-in-gate"
import type { ArtProduct } from "@/components/auth/product-art"
import { useT } from "@/components/providers/lang"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** "Sign in" on a page that needs an account: the sheet opens here and the page carries on signed in. */
export function SignInButton({ product, title, label, then, className }: { product: ArtProduct; title?: Txt; label?: Txt; then?: () => void; className?: string }) {
  const tr = useT()
  const gate = useSignInGate(product)
  return (
    <Button className={cn("h-11 rounded-full px-6", className)} onClick={() => gate.require(() => then?.(), { title })}>
      {tr(label ?? { ar: "تسجيل الدخول", en: "Sign in" })}
    </Button>
  )
}
