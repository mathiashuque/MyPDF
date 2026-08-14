import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { TOOL_CATALOG } from "@/config/tools"
import { LOCALES, localizePath } from "@/i18n/config"
import { localeAlternates } from "@/i18n/metadata"

const routes = ["/", ...TOOL_CATALOG.map((tool) => tool.route)]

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
