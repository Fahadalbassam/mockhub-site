import type { Metadata } from "next"
import { ApplicationDetail } from "@/components/me/applications"
import { ALL_EXAMPLE_APPLICATIONS } from "@/lib/data"

export const metadata: Metadata = { title: "طلب التقديم" }
export const dynamicParams = true

export function generateStaticParams() {
  return ALL_EXAMPLE_APPLICATIONS.map((a) => ({ id: a.id }))
}

export default async function ApplicationPage({ params }: PageProps<"/[lang]/jobs/me/applications/[id]">) {
  return <ApplicationDetail id={(await params).id} />
}
