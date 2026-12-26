import type { Metadata, Viewport } from "next"
import { HANDOFF_SCRIPT } from "@/lib/handoff"
import { notFound } from "next/navigation"
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google"
import { AppProviders } from "@/components/providers/app-providers"
import { dirOf, isLang, LANGS } from "@/lib/i18n"
import { WELCOME_SCRIPT } from "@/lib/welcome"
import "../globals.css"

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-arabic",
  display: "optional",
  preload: true,
  adjustFontFallback: true,
})

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "optional",
  preload: true,
  adjustFontFallback: true,
})

// Unknown languages 404 in the layout (isLang). Deeper dynamic routes may render ids that only exist
// in a browser or the shared records (own portfolio, research published later); each page 404s unknown ids itself.

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }))
}

export const metadata: Metadata = {
  title: { default: "مجموعة موك هب", template: "%s · موك هب" },
  description: "منصة سعودية واحدة للعمل والمواهب والنمو",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "موك هب", statusBarStyle: "default" },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAF8" },
    { media: "(prefers-color-scheme: dark)", color: "#191816" },
  ],
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  return (
    <html lang={lang} dir={dirOf(lang)} translate="no" data-scroll-behavior="smooth" className={`${plexArabic.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        {/* The site has its own English; browsers shouldn't offer to machine-translate it. */}
        <meta name="google" content="notranslate" />
        <script dangerouslySetInnerHTML={{ __html: HANDOFF_SCRIPT + WELCOME_SCRIPT }} />
      </head>
      <body>
        <AppProviders lang={lang}>{children}</AppProviders>
      </body>
    </html>
  )
}
