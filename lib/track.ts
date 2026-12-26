"use client"

/** Sends a public-site event to the admin's event store. Never blocks the user. */
export function track(type: string, data: Record<string, unknown> = {}) {
  try {
    void fetch("/api/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, data, at: Date.now() }),
      keepalive: true,
    }).catch(() => {})
  } catch {}
}
