"use client"

import { Eye } from "lucide-react"
import { useT } from "@/components/providers/lang"
import { logViewAs } from "@/lib/server/admin-actions"
import { siteUrl } from "@/lib/sites"
import type { Txt } from "@/lib/i18n"

/**
 * "View as": opens the public page in a new tab, exactly as visitors see it,
 * and writes a "viewed as" entry to the audit log. Read only: no sign-in as the user.
 */
export function ViewAs({ target, path, label }: { target: `person:${string}` | `company:${string}`; path: string; label: Txt }) {
  const tr = useT()
  return (
    <div className="flex flex-col gap-1.5">
      <a
        href={siteUrl("jobs", path)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => void logViewAs(target)}
        className="inline-flex h-11 w-fit items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors hover:bg-muted"
      >
        <Eye className="size-4" aria-hidden /> {tr(label)}
        <span className="sr-only">{tr({ ar: "(تفتح في نافذة جديدة)", en: "(opens in a new tab)" })}</span>
      </a>
      <p className="text-xs text-muted-foreground">{tr({ ar: "للقراءة فقط، كما يراها الزوار. فتحها يُسجّل في سجل التدقيق.", en: "Read only, as visitors see it. Opening it is written to the audit log." })}</p>
    </div>
  )
}
