"use client"

import { usePublicPath } from "@/lib/use-public-path"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarRail,
} from "@/components/ui/sidebar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { GroupMark, JobsMark } from "@/components/brand/logos"
import { useLang, useT } from "@/components/providers/lang"
import { universityById } from "@/lib/data"
import type { Account } from "@/lib/account"
import { navFor, portalSite, type Portal, type RouteNode } from "@/lib/routes"

function isActive(path: string, node: RouteNode, base: string) {
  if (!node.href) return false
  return node.href === base ? path === base || !!node.also?.includes(path) : path === node.href || path.startsWith(node.href + "/")
}

export function PortalSidebar({ portal, account }: { portal: Portal; account: Account }) {
  const path = usePublicPath()
  const lang = useLang()
  const tr = useT()
  const nav = navFor(portal, account.role).filter((n) => !n.hidden)
  const uni = account.university ? universityById(account.university) : undefined

  return (
    <Sidebar collapsible="icon" side={lang === "ar" ? "right" : "left"} className="border-sidebar-border">
      <SidebarHeader className="px-3 pt-4 group-data-[collapsible=icon]:px-2">
        <Link href={portal.base} className="flex min-h-11 items-center gap-2.5 overflow-hidden rounded-lg px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          {portalSite(portal) === "hub" ? <GroupMark className="size-7 shrink-0 group-data-[collapsible=icon]:size-6" /> : <JobsMark className="size-7 shrink-0 group-data-[collapsible=icon]:size-6" />}
          <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold">{portalSite(portal) === "hub" ? tr({ ar: "مجموعة موك هب", en: "MockHub Group" }) : tr({ ar: "وظائف موك هب", en: "MockHub Jobs" })}</span>
            <span className="truncate text-xs text-muted-foreground">{uni ? tr(uni.short) : tr(portal.title)}</span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu className="gap-1">
            {nav.map((node) =>
              node.children ? (
                <Collapsible
                  key={node.id}
                  defaultOpen={node.children.some((c) => isActive(path, c, portal.base))}
                  render={<SidebarMenuItem />}
                >
                  <CollapsibleTrigger
                    render={<SidebarMenuButton tooltip={tr(node.title)} className="h-10 [&[data-panel-open]>svg:last-child]:rotate-180" />}
                  >
                    {node.icon && <node.icon />}
                    <span>{tr(node.title)}</span>
                    <ChevronDown className="ms-auto transition-transform" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {node.children.map((child) => (
                        <SidebarMenuSubItem key={child.id}>
                          <SidebarMenuSubButton render={<Link href={child.href!} />} isActive={isActive(path, child, portal.base)} className="h-9">
                            <span>{tr(child.title)}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              ) : (
                <SidebarMenuItem key={node.id}>
                  <SidebarMenuButton render={<Link href={node.href!} />} isActive={isActive(path, node, portal.base)} tooltip={tr(node.title)} className="h-10">
                    {node.icon && <node.icon />}
                    <span>{tr(node.title)}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ),
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="px-3 pb-4 group-data-[collapsible=icon]:hidden">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {tr({ ar: "بياناتك ومحادثاتك محفوظة داخل المملكة.", en: "Your data and conversations stay in the Kingdom." })}
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
