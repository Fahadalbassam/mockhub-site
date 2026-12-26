"use client"

import * as React from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { goToSite } from "@/lib/handoff"
import { useTheme } from "next-themes"
import { Check, Languages, LogOut, Moon, Repeat, Settings, Sun, UserRound, Wallet, type LucideIcon } from "lucide-react"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { UserAvatar } from "@/components/shell/user-avatar"
import { switchLang, useLang, useT } from "@/components/providers/lang"
import { useIsMobile } from "@/hooks/use-mobile"
import { signOut, useAccount, type Account } from "@/lib/account"
import { portalForRole, ROLE_LABELS } from "@/lib/routes"
import { siteUrl } from "@/lib/sites"
import type { Txt } from "@/lib/i18n"

/* The phone sheet (and the drawer library) loads the first time it opens. */
const AccountSheet = dynamic(() => import("@/components/shell/account-sheet").then((m) => m.AccountSheet), { ssr: false })

export type AccountLink = { href: string; title: Txt; icon: LucideIcon }

/** Profile, settings and (for companies) billing. Faculty and investors have no profile page of their own. */
function linksFor(account: Account): AccountLink[] {
  const base = portalForRole(account.role).base
  const profile: Partial<Record<Account["role"], string>> = { company: "/company/profile", university: "/university/profile", individual: "/me/profile", student: "/me/profile" }
  const links: AccountLink[] = []
  const p = profile[account.role]
  if (p) links.push({ href: p, title: { ar: "الملف", en: "Profile" }, icon: UserRound })
  links.push({ href: `${base}/settings`, title: { ar: "الإعدادات", en: "Settings" }, icon: Settings })
  if (account.role === "company") links.push({ href: "/company/billing", title: { ar: "الاشتراك والفوترة", en: "Plan and billing" }, icon: Wallet })
  return links
}

const switchAccount = () => {
  signOut()
  window.location.href = "/signin"
}
const signOutAll = () => {
  signOut()
  goToSite(siteUrl("hub", "/"))
}

export function AccountMenu() {
  const account = useAccount()
  const lang = useLang()
  const tr = useT()
  const isMobile = useIsMobile()
  const { resolvedTheme, setTheme } = useTheme()
  const [sheet, setSheet] = React.useState(false)
  const [sheetUsed, setSheetUsed] = React.useState(false)
  if (!account) return <div className="size-10 pointer-coarse:size-11" aria-hidden />
  const links = linksFor(account)
  const label = tr({ ar: "قائمة الحساب", en: "Account menu" })

  // Phones and tablets: a bottom sheet with large rows.
  if (isMobile) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            setSheetUsed(true)
            setSheet(true)
          }}
          onPointerDown={() => void import("@/components/shell/account-sheet")}
          className="flex size-10 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:size-11"
          aria-label={label}
          aria-haspopup="dialog"
        >
          <UserAvatar name={account.name} className="size-10" />
        </button>
        {sheetUsed && <AccountSheet open={sheet} onOpenChange={setSheet} account={account} links={links} onSwitch={switchAccount} onSignOut={signOutAll} />}
      </>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label={label}>
        <UserAvatar name={account.name} className="size-10" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
            <span className="text-sm font-semibold text-foreground">{account.name}</span>
            <span className="truncate text-xs font-normal text-muted-foreground">{account.email}</span>
            <span className="text-xs font-normal text-muted-foreground">{tr(ROLE_LABELS[account.role])}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {links.map((l) => (
          <DropdownMenuItem key={l.href} render={<Link href={l.href} />}>
            <l.icon /> {tr(l.title)}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Languages /> {tr({ ar: "اللغة", en: "Language" })}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onClick={() => lang !== "ar" && switchLang("ar")} lang="ar">
              العربية {lang === "ar" && <Check className="ms-auto" />}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => lang !== "en" && switchLang("en")} lang="en">
              English {lang === "en" && <Check className="ms-auto" />}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Sun /> {tr({ ar: "المظهر", en: "Appearance" })}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={resolvedTheme === "dark" ? "dark" : "light"} onValueChange={(v) => setTheme(v as string)}>
              <DropdownMenuRadioItem value="light"><Sun /> {tr({ ar: "فاتح", en: "Light" })}</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="dark"><Moon /> {tr({ ar: "داكن", en: "Dark" })}</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={switchAccount}>
          <Repeat /> {tr({ ar: "تبديل الحساب", en: "Switch account" })}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={signOutAll}>
          <LogOut /> {tr({ ar: "تسجيل الخروج", en: "Sign out" })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
