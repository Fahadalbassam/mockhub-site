"use client"

import * as React from "react"

/*
 * The browser side of /api/records: research a university published and the
 * partnership requests sent to it, shared across products (jobs., incubator.).
 * Each product calls its own origin's /api/records; the server holds one list.
 */

export type RecordKind = "research" | "partnership" | "company"
const EVENT = "mockhub:records"

export async function putRecord(kind: RecordKind, item: { id: string; [k: string]: unknown }) {
  try {
    await fetch("/api/records", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, item }), keepalive: true })
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT, { detail: kind }))
}

/** The shared records of one kind; refreshes after this page writes one and when the tab comes back into view. */
export function useRecords<T extends { id: string }>(kind: RecordKind): T[] {
  const [items, setItems] = React.useState<T[]>([])
  React.useEffect(() => {
    let live = true
    const load = () =>
      fetch(`/api/records?kind=${kind}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((d: { items?: T[] }) => live && setItems(d.items ?? []))
        .catch(() => {})
    load()
    const on = (e: Event) => (e as CustomEvent<string>).detail === kind && load()
    const vis = () => document.visibilityState === "visible" && load()
    window.addEventListener(EVENT, on)
    document.addEventListener("visibilitychange", vis)
    return () => {
      live = false
      window.removeEventListener(EVENT, on)
      document.removeEventListener("visibilitychange", vis)
    }
  }, [kind])
  return items
}
