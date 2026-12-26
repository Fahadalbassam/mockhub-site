"use client"

import * as React from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { LogOut, Repeat } from "lucide-react"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { UserAvatar } from "@/components/shell/user-avatar"
import { switchLang, useLang, useT } from "@/components/providers/lang"
import type { Account } from "@/lib/account"
import { ROLE_LABELS } from "@/lib/routes"
import type { Txt } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import type { AccountLink } from "@/components/shell/account-menu"

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: Txt | string; lang?: string }[]; onChange: (v: T) => void }) {
  const tr = useT()
  return (
    <div className="flex min-h-12 items-center justify-between gap-3 px-3">
      <span className="text-sm">{label}</span>
      <div role="group" aria-label={label} className="flex rounded-full bg-muted p-1">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            lang={o.lang}
            aria-pressed={value === o.id}
            onClick={() => value !== o.id && onChange(o.id)}
            className={cn(
              "h-9 min-w-14 rounded-full px-3 text-sm transition-colors",
              value === o.id ? "bg-background font-medium text-foreground shadow-sm" : "text-muted-foreground",
            )}
          >
            {typeof o.label === "string" ? o.label : tr(o.label)}
          </button>
        ))}
      </div>
    </div>
  )
}

const row = "flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-start text-[0.95rem] transition-colors active:bg-muted [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"

/** The account menu on phones: a bottom sheet with large rows and one-tap language and appearance. */
export function AccountSheet({
  open,
  onOpenChange,
  account,
  links,
  onSwitch,
  onSignOut,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  account: Account
  links: AccountLink[]
  onSwitch: () => void
  onSignOut: () => void
}) {
  const tr = useT()
  const lang = useLang()
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="pb-safe">
        <DrawerHeader className="flex-row items-center gap-3 px-5 pb-2 pt-2 text-start">
          <UserAvatar name={account.name} className="size-12" />
          <div className="flex min-w-0 flex-col text-start">
            <DrawerTitle className="truncate font-semibold">{account.name}</DrawerTitle>
            <span className="truncate text-sm text-muted-foreground" dir="ltr">{account.email}</span>
            <span className="text-xs text-muted-foreground">{tr(ROLE_LABELS[account.role])}</span>
          </div>
        </DrawerHeader>
        <div className="flex flex-col overflow-y-auto overscroll-contain px-2 pb-4">
          <nav className="flex flex-col border-b py-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => onOpenChange(false)} className={row}>
                <l.icon aria-hidden /> {tr(l.title)}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col border-b py-2">
            <Segmented
              label={tr({ ar: "اللغة", en: "Language" })}
              value={lang}
              options={[{ id: "ar", label: "ع", lang: "ar" }, { id: "en", label: "EN", lang: "en" }]}
              onChange={(v) => switchLang(v)}
            />
            <Segmented
              label={tr({ ar: "المظهر", en: "Appearance" })}
              value={(resolvedTheme === "dark" ? "dark" : "light") as "light" | "dark"}
              options={[
                { id: "light", label: { ar: "فاتح", en: "Light" } },
                { id: "dark", label: { ar: "داكن", en: "Dark" } },
              ]}
              onChange={(v) => setTheme(v)}
            />
          </div>
          <div className="flex flex-col py-2">
            <button type="button" onClick={onSwitch} className={row}>
              <Repeat aria-hidden /> {tr({ ar: "تبديل الحساب", en: "Switch account" })}
            </button>
            <button type="button" onClick={onSignOut} className={row}>
              <LogOut aria-hidden /> {tr({ ar: "تسجيل الخروج", en: "Sign out" })}
            </button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
