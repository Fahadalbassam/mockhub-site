import { Suspense } from "react"
import type { Metadata } from "next"
import { CollectedList } from "@/components/seerah/collected-list"

export const metadata: Metadata = { title: "الملفات المجمعة" }

export default function CollectedPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:px-8 md:py-14">
      <Suspense><CollectedList /></Suspense>
    </div>
  )
}
