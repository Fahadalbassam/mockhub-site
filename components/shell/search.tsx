"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Search as SearchIcon } from "lucide-react"
import { Kbd } from "@/components/ui/kbd"
import { useT } from "@/components/providers/lang"
import { cn } from "@/lib/utils"

const loadDialog = () => import("@/components/shell/search-dialog")
const SearchDialog = dynamic(() => loadDialog().then((m) => m.SearchDialog), { ssr: false })

const SearchContext = React.createContext<{ open: () => void }>({ open: () => {} })
export const useSearch = () => React.use(SearchContext)

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  // The palette mounts the first time it opens and stays mounted after (so closing animates).
  const [used, setUsed] = React.useState(false)
  const show = React.useCallback((o: boolean | ((o: boolean) => boolean)) => {
    setUsed(true)
    setOpen(o)
  }, [])
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName))
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        show((o) => !o)
      } else if (e.key === "/" && !typing) {
        e.preventDefault()
        show(true)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [show])
  const value = React.useMemo(() => ({ open: () => show(true) }), [show])
  return (
    <SearchContext value={value}>
      {children}
      {used && <SearchDialog open={open} onOpenChange={setOpen} />}
    </SearchContext>
  )
}

export function SearchField({ className }: { className?: string }) {
  const { open } = useSearch()
  const tr = useT()
  return (
    <button
      type="button"
      onClick={open}
      onPointerEnter={() => void loadDialog()}
      onFocus={() => void loadDialog()}
      className={cn(
        "flex h-10 w-full min-w-0 items-center gap-2 rounded-full border bg-card px-3.5 text-start text-sm text-muted-foreground transition-colors hover:border-stone",
        className,
      )}
    >
      <SearchIcon className="size-4 shrink-0" aria-hidden />
      <span className="flex-1 truncate">{tr({ ar: "ابحث في موك هب", en: "Search MockHub" })}</span>
      <Kbd className="hidden lg:inline-flex">Ctrl K</Kbd>
    </button>
  )
}
