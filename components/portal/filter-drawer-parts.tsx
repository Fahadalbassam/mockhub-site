"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"

/** The drawer itself, loaded the first time the filter button is pressed. */
export function FilterDrawerSheet({
  open,
  onOpenChange,
  title,
  showLabel,
  clearLabel,
  onClear,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  showLabel: React.ReactNode
  clearLabel: React.ReactNode
  onClear?: () => void
  children: React.ReactNode
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="pb-safe">
        <DrawerHeader><DrawerTitle>{title}</DrawerTitle></DrawerHeader>
        <div className="flex flex-col gap-4 overflow-y-auto overscroll-contain px-4">{children}</div>
        <DrawerFooter className="flex-row">
          {onClear && <Button variant="outline" className="h-12 flex-1 rounded-full" onClick={onClear}>{clearLabel}</Button>}
          <Button className="h-12 flex-1 rounded-full" onClick={() => onOpenChange(false)}>{showLabel}</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
