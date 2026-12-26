import type { Metadata } from "next"
import { UniversityDashboard } from "@/components/university/dashboard"

export const metadata: Metadata = { title: "الأداء" }

export default function UniversityHome() {
  return <UniversityDashboard />
}
