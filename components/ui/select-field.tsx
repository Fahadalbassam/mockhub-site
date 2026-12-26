"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { ChevronDownIcon } from "lucide-react"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

const loadParts = () => import("@/components/ui/select-field-parts")
const SelectDrawer = dynamic(() => loadParts().then((m) => m.SelectDrawer), { ssr: false })

export type SelectOption = { value: string; label: React.ReactNode; disabled?: boolean }

/** Lists longer than this open as a bottom drawer on phones. */
const DRAWER_AFTER = 8

const TRIGGER =
  "flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-xl border border-input bg-card ps-3.5 pe-3 text-start text-[0.95rem] outline-none transition-colors hover:border-stone focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-placeholder:text-muted-foreground"

/**
 * The one dropdown: a themed list in our surfaces (never the browser's own white
 * list), 44px rows with a check on the chosen item, right-to-left aware. On phones,
 * long lists open as a bottom drawer instead.
 */
export function SelectField({
  value,
  onValueChange,
  options,
  placeholder,
  className,
  triggerClassName,
  id,
  disabled,
  invalid,
  name,
  title,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: {
  value: string | undefined
  onValueChange: (value: string) => void
  options: SelectOption[]
  placeholder?: React.ReactNode
  className?: string
  triggerClassName?: string
  id?: string
  disabled?: boolean
  invalid?: boolean
  name?: string
  /** Heading of the phone drawer; falls back to the aria-label. */
  title?: React.ReactNode
  "aria-label"?: string
  "aria-labelledby"?: string
}) {
  const mobile = useIsMobile()
  const [open, setOpen] = React.useState(false)
  // Nothing heavy loads until the field is first used; until then it is a plain button.
  const [used, setUsed] = React.useState(false)
  const [menu, setMenu] = React.useState<null | typeof import("@/components/ui/select-field-parts").SelectMenu>(null)
  const current = options.find((o) => o.value === value)
  const asDrawer = mobile && options.length > DRAWER_AFTER

  if (asDrawer) {
    return (
      <div className={cn("min-w-0", className)}>
        <button
          type="button"
          id={id}
          name={name}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-haspopup="listbox"
          aria-expanded={open}
          data-placeholder={current ? undefined : ""}
          onClick={() => {
            setUsed(true)
            setOpen(true)
          }}
          onPointerEnter={() => void loadParts()}
          className={cn(TRIGGER, triggerClassName)}
        >
          <span className="truncate">{current ? current.label : placeholder}</span>
          <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </button>
        {used && <SelectDrawer open={open} setOpen={setOpen} options={options} value={value} onValueChange={onValueChange} title={title ?? ariaLabel ?? placeholder} ariaLabel={ariaLabel} />}
      </div>
    )
  }

  const Menu = menu
  if (Menu)
    return (
      <Menu
        value={value}
        onValueChange={onValueChange}
        options={options}
        placeholder={placeholder}
        className={className}
        triggerClassName={triggerClassName}
        trigger={TRIGGER}
        id={id}
        disabled={disabled}
        invalid={invalid}
        name={name}
        ariaLabel={ariaLabel}
        ariaLabelledby={ariaLabelledby}
        defaultOpen={used}
      />
    )
  const wake = (openNow: boolean) => {
    if (openNow) setUsed(true)
    void loadParts().then((m) => setMenu(() => m.SelectMenu))
  }
  return (
    <>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-haspopup="listbox"
        aria-expanded={false}
        data-placeholder={current ? undefined : ""}
        onPointerEnter={() => wake(false)}
        onFocus={() => void loadParts()}
        onClick={() => wake(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            wake(true)
          }
        }}
        className={cn(TRIGGER, className, triggerClassName)}
      >
        <span className="truncate">{current ? current.label : placeholder}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </button>
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </>
  )
}
