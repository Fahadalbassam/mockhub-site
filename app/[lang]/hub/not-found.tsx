"use client"

import { NotFoundView } from "@/components/not-found-view"
import { useLang } from "@/components/providers/lang"

export default function HubNotFound() {
  return <NotFoundView lang={useLang()} />
}
