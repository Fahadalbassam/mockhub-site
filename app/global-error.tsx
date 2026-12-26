"use client"

/** Last resort when the root layout itself fails: both languages, no app styles. */
export default function GlobalError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#FAFAF8", color: "#1F1D1A", fontFamily: "system-ui, sans-serif" }}>
        <title>موك هب</title>
        <main style={{ maxWidth: 420, padding: 32, textAlign: "center", display: "grid", gap: 16 }}>
          <h1 style={{ fontSize: 24, margin: 0 }}>تعذّر فتح هذه الصفحة</h1>
          <p style={{ margin: 0, color: "#4A463F" }} lang="en" dir="ltr">This page didn&apos;t open.</p>
          <button type="button" onClick={() => unstable_retry()} style={{ minHeight: 44, borderRadius: 999, border: 0, padding: "0 24px", background: "#1F1D1A", color: "#F5F2EC", fontSize: 16, cursor: "pointer" }}>
            أعد المحاولة · Try again
          </button>
        </main>
      </body>
    </html>
  )
}
