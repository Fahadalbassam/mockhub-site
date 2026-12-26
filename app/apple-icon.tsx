import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#FAFAF8" }}>
        <svg width="132" height="132" viewBox="0 0 120 120">
          <path d="M60 60 V22 M60 60 L27 79 M60 60 L93 79" fill="none" stroke="#1F1D1A" strokeWidth="8" /><circle cx="60" cy="60" r="16" fill="#1F1D1A" /><circle cx="60" cy="22" r="11" fill="#1F1D1A" /><circle cx="27" cy="79" r="11" fill="#1F1D1A" /><circle cx="93" cy="79" r="11" fill="#1F1D1A" />
        </svg>
      </div>
    ),
    size,
  )
}
