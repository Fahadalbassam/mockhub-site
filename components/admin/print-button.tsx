"use client"

import { Printer } from "lucide-react"
import { Button } from "@/components/ui/button"

/** Opens the browser's print dialog, where "Save as PDF" gives the report as a PDF. */
export function PrintButton({ label }: { label: string }) {
  return (
    <Button className="h-11 rounded-full px-5 print:hidden" onClick={() => window.print()}>
      <Printer className="size-4" /> {label}
    </Button>
  )
}
