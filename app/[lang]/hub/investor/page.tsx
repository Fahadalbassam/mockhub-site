import type { Metadata } from "next"
import { InvestorHome } from "@/components/investor/investor"

export const metadata: Metadata = { title: "استثماراتي" }

export default function Page() {
  return <InvestorHome />
}
