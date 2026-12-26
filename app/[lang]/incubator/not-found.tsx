"use client"

import { NotFoundView } from "@/components/not-found-view"
import { useLang } from "@/components/providers/lang"

export default function IncubatorNotFound() {
  return <NotFoundView lang={useLang()} />
}
