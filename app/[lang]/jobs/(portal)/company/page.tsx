import type { Metadata } from "next"
import { CompanyDashboard } from "@/components/company/dashboard"

export const metadata: Metadata = { title: "الرئيسية" }

export default function CompanyHome() {
  return <CompanyDashboard />
}
