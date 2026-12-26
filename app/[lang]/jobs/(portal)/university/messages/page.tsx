import { Suspense } from "react"
import type { Metadata } from "next"
import { MessagesScreen } from "@/components/messages/messages-screen"

export const metadata: Metadata = { title: "الرسائل" }

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesScreen />
    </Suspense>
  )
}
