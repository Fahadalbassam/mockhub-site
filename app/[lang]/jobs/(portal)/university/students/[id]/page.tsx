import type { Metadata } from "next"
import { StudentDetail } from "@/components/university/students"
import { STUDENTS } from "@/lib/data/org-extra"

export const metadata: Metadata = { title: "ملف الطالب" }

export function generateStaticParams() {
  return STUDENTS.map((s) => ({ id: s.id }))
}

export default async function Page({ params }: { params: Promise<{ lang: string; id: string }> }) {
  return <StudentDetail id={(await params).id} />
}
