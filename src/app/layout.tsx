import type { Metadata } from "next"

import { siteConfig } from "@/config/site"

/**
 * Thin root layout with no `<html>`/`<body>` of its own.
 *
 * `[lang]/layout.tsx` and `not-found.tsx` each render their own `<html>` —
 * the former per-locale (`lang={lang}`), the latter for paths outside the
 * `[lang]` segment — so this layout must not add a second one.
 *
 * It exists solely to give `metadataBase` a single home at the true root
 * segment. Static metadata route files (`opengraph-image.tsx`,
 * `twitter-image.tsx`) live here too, and Next resolves their absolute
 * image URLs using the metadata of the segment they belong to — not the
 * metadata of whatever page happens to reference them. Without a
 * `metadataBase` set at this root segment, that resolution falls back to
 * `http://localhost:3000` and Next logs a warning on every build, even
 * though `[lang]/layout.tsx` already sets `metadataBase` for its own pages.
 */
export const metadata: Metadata = {
  metadataBase: siteConfig.url,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
