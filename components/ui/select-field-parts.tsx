"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import type { SelectOption } from "@/components/ui/select-field"
import { cn } from "@/lib/utils"

/* The heavy halves of SelectField (the dropdown and the phone drawer), loaded on first use. */

export function SelectDrawer({ open, setOpen, options, value, onValueChange, title, ariaLabel }: { open: boolean; setOpen: (o: boolean) => void; options: SelectOption[]; value: string | undefined; onValueChange: (v: string) => void; title: React.ReactNode; ariaLabel?: string }) {
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="max-h-[85dvh] pb-safe">
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <ul role="listbox" aria-label={ariaLabel} className="flex flex-col overflow-y-auto overscroll-contain px-3 pb-4">
          {options.map((o) => {
            const on = o.value === value
            return (
              <li key={o.value} role="option" aria-selected={on}>
                <button
                  type="button"
                  disabled={o.disabled}
                  onClick={() => {
                    onValueChange(o.value)
                    setOpen(false)
                  }}
                  className={cn("flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3.5 text-start text-base transition-colors hover:bg-muted disabled:opacity-50", on && "font-medium")}
                >
                  <span className="truncate">{o.label}</span>
                  {on && <CheckIcon className="size-4 shrink-0" aria-hidden />}
                </button>
              </li>
            )
          })}
        </ul>
      </DrawerContent>
    </Drawer>
  )
}

export function SelectMenu({ value, onValueChange, options, placeholder, className, triggerClassName, trigger, id, disabled, invalid, name, ariaLabel, ariaLabelledby, defaultOpen }: { value: string | undefined; onValueChange: (v: string) => void; options: SelectOption[]; placeholder?: React.ReactNode; className?: string; triggerClassName?: string; trigger: string; id?: string; disabled?: boolean; invalid?: boolean; name?: string; ariaLabel?: string; ariaLabelledby?: string; defaultOpen?: boolean }) {
  return (
    <Select
      value={value ?? null}
      onValueChange={(v) => v != null && onValueChange(String(v))}
      disabled={disabled}
      name={name}
      defaultOpen={defaultOpen}
      items={options.map((o) => ({ value: o.value, label: o.label }))}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-invalid={invalid || undefined}
        className={cn(trigger, "data-[size=default]:h-11", className, triggerClassName)}
      >
        <SelectValue placeholder={placeholder} className="truncate" />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
