"use client"

import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { signOutAdmin } from "@/lib/server/admin-actions"

export function AdminSignOut({ label }: { label: string }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-10 rounded-full"
      aria-label={label}
      onClick={async () => {
        await signOutAdmin()
        window.location.assign("/signin")
      }}
    >
      <LogOut className="size-5" />
    </Button>
  )
}
