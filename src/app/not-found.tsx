import type { Metadata } from "next"
import Link from "next/link"

/**
 * Root-level not-found. Unmatched paths outside the `[lang]` segment (e.g.
 * anything above the locale prefix) render this instead of a locale page.
 * It does not inherit `[lang]/layout`'s generateMetadata, since `[lang]`
 * never matches, but it does inherit `metadataBase` from the true root
 * `src/app/layout.tsx`, which sits above both this file and `[lang]`.
 */
export const metadata: Metadata = {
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
