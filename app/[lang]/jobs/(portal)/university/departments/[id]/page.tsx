import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { DepartmentNeedView } from "@/components/university/department-need"
import { DEPARTMENTS } from "@/lib/data"
import { DEPARTMENT_NEED } from "@/lib/data/education"

export const metadata: Metadata = { title: "احتياج القسم" }

export function generateStaticParams() {
  return DEPARTMENTS.filter((d) => DEPARTMENT_NEED[d.id]).map((d) => ({ id: d.id }))
}

export default async function Page({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params
  if (!DEPARTMENT_NEED[id]) notFound()
  return <DepartmentNeedView id={id} />
}
