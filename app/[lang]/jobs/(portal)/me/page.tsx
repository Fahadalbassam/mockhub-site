import type { Metadata } from "next"
import { MeDashboard } from "@/components/me/dashboard"

export const metadata: Metadata = { title: "الرئيسية" }

export default function MeHome() {
  return <MeDashboard />
}
