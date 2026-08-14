import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { LOCALES, localizePath } from "@/i18n/config"
import { localeAlternates } from "@/i18n/metadata"

const routes = [
  "/",
  "/merge-pdf",
  "/split-pdf",
  "/convert-to-pdf",
  "/convert-from-pdf",
]

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.flatMap((route) => {
    const languages = Object.fromEntries(
      Object.entries(localeAlternates(route)).map(([locale, path]) => [
        locale,
        new URL(path, siteConfig.url).toString(),
      ])
    )

    return LOCALES.map((locale) => ({
      url: new URL(localizePath(locale, route), siteConfig.url).toString(),
      alternates: { languages },
    }))
  })
}
