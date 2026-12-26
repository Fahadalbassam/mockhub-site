"use client"

import { usePublicPath } from "@/lib/use-public-path"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { useLang, useT } from "@/components/providers/lang"
import { useCrumbExtra } from "@/components/shell/crumbs"
import { matchRoute, type Portal } from "@/lib/routes"
import { cn } from "@/lib/utils"

/** `compact`: on phones the page title has moved into the top bar, so the way back shows as a chevron only. */
export function PortalBreadcrumbs({ portal, compact = false }: { portal: Portal; compact?: boolean }) {
  const path = usePublicPath()
  const lang = useLang()
  const tr = useT()
  const extra = useCrumbExtra()
  const match = matchRoute(portal, path)
  const Back = lang === "ar" ? ChevronRight : ChevronLeft

  const crumbs: { title: string; href?: string }[] = [{ title: tr(portal.title), href: portal.base }]
  if (match && match.node.href !== portal.base) {
    match.trail.forEach((t) => crumbs.push({ title: tr(t) }))
    crumbs.push({ title: tr(match.node.title), href: match.node.href })
  }
  if (extra) crumbs.push({ title: tr(extra) })
  const last = crumbs.length - 1
  const parent = [...crumbs.slice(0, last)].reverse().find((c) => c.href)

  return (
    <>
      {/* Phones: just the way back to the parent. */}
      {parent && last > 0 ? (
        <Link
          href={parent.href!}
          aria-label={compact ? parent.title : undefined}
          className={cn("flex min-h-11 shrink-0 items-center gap-1 text-sm text-muted-foreground lg:hidden", compact && "min-w-11 justify-center")}
        >
          <Back className={compact ? "size-5" : "size-4"} aria-hidden={compact || undefined} />
          {!compact && parent.title}
        </Link>
      ) : null}
      <Breadcrumb className="hidden min-w-0 lg:block">
        <BreadcrumbList className="flex-nowrap">
          {crumbs.map((c, i) => (
            <span key={i} className="contents">
              {i > 0 && <BreadcrumbSeparator className="rtl:rotate-180" />}
              <BreadcrumbItem className="min-w-0">
                {i === last ? (
                  <BreadcrumbPage className="truncate">{c.title}</BreadcrumbPage>
                ) : c.href ? (
                  <BreadcrumbLink render={<Link href={c.href} />} className="truncate">{c.title}</BreadcrumbLink>
                ) : (
                  <span className="truncate">{c.title}</span>
                )}
              </BreadcrumbItem>
            </span>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    </>
  )
}
