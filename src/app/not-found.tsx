import type { Metadata } from "next"
import Link from "next/link"

import { siteConfig } from "@/config/site"

/**
 * Root-level not-found. Unmatched paths outside the `[lang]` segment (e.g.
 * anything above the locale prefix) render this instead of a locale page,
 * so it needs its own metadataBase — it does not inherit `[lang]/layout`'s
 * generateMetadata, since `[lang]` never matches.
 */
export const metadata: Metadata = {
  metadataBase: siteConfig.url,
  title: "Page not found",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-4 antialiased">
        <h1 className="text-2xl font-semibold">Page not found</h1>
        <p className="text-muted-foreground">
          The page you are looking for does not exist.
        </p>
        <Link href="/en" className="text-brand underline">
          Go to MyPDF
        </Link>
      </body>
    </html>
  )
}
