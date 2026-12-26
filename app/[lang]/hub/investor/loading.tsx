import { Skeleton } from "@/components/ui/skeleton"

/** While a workspace page loads: the page's shape, quietly. */
export default function PortalLoading() {
  return (
    <div className="flex flex-col gap-6 py-2" aria-busy="true">
      <Skeleton className="h-9 w-56 rounded-xl" />
      <Skeleton className="h-5 w-80 max-w-full rounded-lg" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  )
}
