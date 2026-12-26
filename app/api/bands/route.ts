import { NextResponse } from "next/server"
import { getDecision } from "@/lib/server/events"

/** The salary bands the data team saved in admin «بيانات السوق» (empty until they change the published table). */
export async function GET() {
  let bands: unknown[] = []
  try {
    const saved = JSON.parse((await getDecision("bands")) ?? "null")
    if (Array.isArray(saved)) bands = saved
  } catch {}
  return NextResponse.json({ bands }, { headers: { "Cache-Control": "public, max-age=60" } })
}
