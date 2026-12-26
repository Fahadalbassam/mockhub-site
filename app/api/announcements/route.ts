import { NextResponse } from "next/server"
import { listAnnouncements } from "@/lib/server/admin-store"
import { ANNOUNCE_PRODUCTS, AUDIENCES, type AnnounceProduct, type Audience } from "@/lib/data/admin-announcements"

/*
 * Announcements staff sent, for a portal's notifications: only those whose
 * time has come, for one role and product. Public content only (title and
 * text); who sent it and the reach stay in the admin. proxy.ts skips /api/,
 * so every product host reaches it at the same path.
 */

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const role = url.searchParams.get("role") as Audience | null
  const product = (url.searchParams.get("product") ?? "all") as AnnounceProduct
  if (!role || !AUDIENCES.includes(role) || !ANNOUNCE_PRODUCTS.includes(product)) return NextResponse.json({ announcements: [] }, { status: 400 })
  const list = (await listAnnouncements())
    .filter((a) => !a.scheduled && a.audience.includes(role) && (a.product === "all" || product === "all" || a.product === product))
    .slice(0, 20)
    .map((a) => ({ id: a.id, title: a.title, body: a.body, product: a.product, at: a.at }))
  return NextResponse.json({ announcements: list })
}
