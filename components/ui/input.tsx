import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

type Hints = Pick<React.ComponentProps<"input">, "inputMode" | "autoComplete" | "enterKeyHint">

/**
 * Phone keyboards: the right keyboard, autofill and return key for every field
 * unless the field sets its own (Safari / Chrome mobile checklist).
 */
function hintsFor(type: string | undefined, name: string | undefined): Hints {
  const n = (name ?? "").toLowerCase()
  switch (type) {
    case "email": return { inputMode: "email", autoComplete: "email", enterKeyHint: "go" }
    case "tel": return { inputMode: "tel", autoComplete: "tel", enterKeyHint: "done" }
    case "url": return { inputMode: "url", autoComplete: "url", enterKeyHint: "done" }
    case "number": return { inputMode: "decimal", autoComplete: "off", enterKeyHint: "done" }
    case "search": return { inputMode: "search", autoComplete: "off", enterKeyHint: "search" }
    case "password": return { autoComplete: "current-password", enterKeyHint: "go" }
  }
  if (/(^|[-_])(full)?name$/.test(n)) return { autoComplete: "name", enterKeyHint: "next" }
  if (/phone|mobile/.test(n)) return { inputMode: "tel", autoComplete: "tel", enterKeyHint: "done" }
  if (/city/.test(n)) return { autoComplete: "address-level2", enterKeyHint: "next" }
  if (/company|org/.test(n)) return { autoComplete: "organization", enterKeyHint: "next" }
  return { autoComplete: "off", enterKeyHint: "done" }
}

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  const hints = hintsFor(type, props.name ?? props.id)
  return (
    <InputPrimitive
      type={type}
      inputMode={props.inputMode ?? hints.inputMode}
      autoComplete={props.autoComplete ?? hints.autoComplete}
      enterKeyHint={props.enterKeyHint ?? hints.enterKeyHint}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
