"use client"

import { FileText, FlaskConical, Handshake, Hexagon, Layers } from "lucide-react"
import { ProductTopBar } from "@/components/shell/product-chrome"

export function IncubatorTopBar() {
  return (
    <ProductTopBar
      site="incubator"
      product="incubator"
      mine={{ title: { ar: "طلبي", en: "My application" }, href: "/my", icon: FileText }}
      nav={[
        { id: "programmes", title: { ar: "البرامج", en: "Programmes" }, short: { ar: "المسارات", en: "Tracks" }, href: "/#programmes", icon: Layers },
        { id: "portfolio", title: { ar: "المحفظة", en: "Portfolio" }, href: "/portfolio", icon: Hexagon },
        { id: "research", title: { ar: "الأبحاث", en: "Research" }, href: "/research", icon: FlaskConical },
        { id: "partners", title: { ar: "الشركاء", en: "Partners" }, href: "/partners", icon: Handshake },
      ]}
    />
  )
}
