"use client"

/*
 * Toasts without loading the toast library up front. Same calls as sonner's `toast`, but the
 * library (and the <Toaster>) load on the first toast or once the page is idle, whichever is first.
 */
type Sonner = typeof import("sonner")
type Toast = Sonner["toast"]

let lib: Promise<Sonner> | null = null
let readyResolve: () => void = () => {}
const ready = new Promise<void>((r) => (readyResolve = r))

/** Called by the Toaster once it is mounted and listening. */
export function markToasterReady() {
  readyResolve()
}

function run(call: (t: Toast) => void) {
  if (typeof window === "undefined") return
  lib ??= import("sonner")
  window.dispatchEvent(new Event("mockhub:toaster"))
  void Promise.all([lib, ready]).then(([m]) => call(m.toast))
}

export function toast(...a: Parameters<Toast>) {
  run((t) => t(...a))
}
toast.success = (...a: Parameters<Toast["success"]>) => run((t) => t.success(...a))
toast.error = (...a: Parameters<Toast["error"]>) => run((t) => t.error(...a))
toast.info = (...a: Parameters<Toast["info"]>) => run((t) => t.info(...a))
toast.message = (...a: Parameters<Toast["message"]>) => run((t) => t.message(...a))
