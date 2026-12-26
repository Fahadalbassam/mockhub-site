"use client"

import { CreditCard, Presentation, ShoppingBag } from "lucide-react"
import { ProductTopBar } from "@/components/shell/product-chrome"
import { useAccount } from "@/lib/account"

export function SeerahTopBar() {
  const account = useAccount()
  const org = account?.role === "company" || account?.role === "university"
  return (
    <ProductTopBar
      site="seerah"
      product="seerah"
      mine={org ? { title: { ar: "ستانداتي", en: "My stands" }, href: "/my-card", icon: Presentation } : { title: { ar: "بطاقتي", en: "My card" }, href: "/my-card", icon: CreditCard }}
      nav={[
        { id: "order", title: { ar: "اطلب", en: "Order" }, href: "/order", icon: ShoppingBag },
        { id: "stand", title: { ar: "الستاند", en: "The stand" }, href: "/stand", icon: Presentation },
      ]}
    />
  )
}
