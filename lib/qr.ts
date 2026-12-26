import "server-only"
import QRCode from "qrcode"
import { siteUrl } from "@/lib/sites"

/** A QR code (SVG) pointing at a public portfolio on MockHub Jobs. */
export async function portfolioQr(username: string) {
  return QRCode.toString(siteUrl("jobs", `/portfolio/${username}`), { type: "svg", margin: 0, color: { dark: "#1F1D1A", light: "#FFFFFF" } })
}
