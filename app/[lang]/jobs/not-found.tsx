"use client"

import { NotFoundView } from "@/components/not-found-view"
import { SearchProvider } from "@/components/shell/search"
import { JobsTopBar } from "@/components/shell/jobs-topbar"
import { useLang } from "@/components/providers/lang"

export default function JobsNotFound() {
  return (
    <SearchProvider>
      <JobsTopBar />
      <NotFoundView lang={useLang()} />
    </SearchProvider>
  )
}
