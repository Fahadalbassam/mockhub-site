import type { Metadata } from "next"
import { SupervisorHome } from "@/components/supervisor/supervisor"

export const metadata: Metadata = { title: "طلابي المتدربون" }

export default function Page() {
  return <SupervisorHome />
}
