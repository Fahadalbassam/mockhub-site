import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { TeamPage } from "@/components/teams/team-page"
import { TEAMS } from "@/lib/data"

export function generateStaticParams() {
  return TEAMS.map((t) => ({ id: t.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const t = TEAMS.find((x) => x.id === id)
  return { title: t ? t.name.ar : "فريق" }
}

export default async function PublicTeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!TEAMS.some((t) => t.id === id)) notFound()
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
      <TeamPage id={id} mode="visitor" />
    </div>
  )
}
