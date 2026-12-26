"use client"

import { ChevronDown } from "lucide-react"
import { NavigationMenu as Primitive } from "@base-ui/react/navigation-menu"
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "@/components/ui/navigation-menu"
import { useT } from "@/components/providers/lang"
import { isGroup, NAV_TRIGGER, NavAnchor, useActive, type NavItem } from "@/components/shell/site-nav"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** The real navigation menu (loaded on first approach; see site-nav.tsx). */
export function SiteNavMenu({ items, label, className, defaultOpen }: { items: NavItem[]; label: Txt; className?: string; defaultOpen?: string | null }) {
  const tr = useT()
  const active = useActive()
  return (
    <NavigationMenu aria-label={tr(label)} defaultValue={defaultOpen ?? undefined} className={cn("max-w-none flex-none", className)}>
      <NavigationMenuList className="gap-0.5">
        {items.map((i) =>
          isGroup(i) ? (
            <NavigationMenuItem key={i.id} value={i.id}>
              <Primitive.Trigger className={cn(NAV_TRIGGER, "group/trigger", i.links.some((l) => active(l.href)) && "text-foreground")}>
                {tr(i.title)} <ChevronDown className="size-3.5 opacity-70 transition-transform duration-300 group-data-popup-open/trigger:rotate-180" aria-hidden />
              </Primitive.Trigger>
              <NavigationMenuContent>
                <ul className={cn("grid gap-1 p-1.5", i.links.length > 3 ? "w-[34rem] grid-cols-2" : "w-[22rem]")}>
                  {i.links.map((l) => (
                    <li key={l.id}>
                      <NavigationMenuLink render={<NavAnchor href={l.href} />} active={active(l.href)} className="flex items-start gap-3 rounded-xl p-3">
                        {l.icon && <l.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />}
                        <span className="flex flex-col gap-1">
                          <span className="text-[0.95rem] font-medium leading-none">{tr(l.title)}</span>
                          {l.line && <span className="text-sm leading-snug text-muted-foreground">{tr(l.line)}</span>}
                        </span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
          ) : (
            <NavigationMenuItem key={i.id}>
              <NavigationMenuLink render={<NavAnchor href={i.href} />} active={active(i.href)} aria-current={active(i.href) ? "page" : undefined} className={cn(NAV_TRIGGER, "p-0 px-3 hover:bg-transparent focus:bg-transparent data-active:bg-transparent", active(i.href) && "text-foreground")}>
                {tr(i.title)}
              </NavigationMenuLink>
            </NavigationMenuItem>
          ),
        )}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
