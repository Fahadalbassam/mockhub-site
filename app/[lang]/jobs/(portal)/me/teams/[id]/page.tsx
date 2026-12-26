import type { Metadata } from "next"
import { TeamPage } from "@/components/teams/team-page"
import { LED } from "@/components/teams/led"
import { TEAMS } from "@/lib/data"

export const metadata: Metadata = { title: "الفريق" }

export function generateStaticParams() {
  return TEAMS.map((t) => ({ id: t.id }))
}

export default async function TeamDetail({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params
  return <TeamPage id={id} mode={LED.includes(id) ? "lead" : "member"} backHref="/me/teams" />
}
