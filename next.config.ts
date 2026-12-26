import path from "node:path"
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  experimental: {
    viewTransition: true,
    // inlineCss was tried and dropped: it writes the stylesheet into both the
    // HTML and the React payload, which made the document 4x heavier and
    // slowed the first paint on mobile.
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ]
  },
}

export default nextConfig
