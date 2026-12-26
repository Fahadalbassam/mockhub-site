"use client"

import { ErrorView } from "@/components/error-view"

/** Any page that fails inside a site keeps the site's language and theme. */
export default function SiteError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return <ErrorView retry={unstable_retry} digest={error.digest} />
}
