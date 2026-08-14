export const LOCALES = ["en", "es"] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "en"

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** Builds a locale-prefixed internal path, e.g. localizePath("es", "/merge-pdf") -> "/es/merge-pdf". */
export function localizePath(locale: Locale, path: string): string {
  if (path === "/") return `/${locale}`
  return `/${locale}${path}`
}

/** Strips a known locale prefix from a pathname, returning the unprefixed path ("/" for the locale root). */
export function stripLocale(pathname: string): string {
  for (const locale of LOCALES) {
    if (pathname === `/${locale}`) return "/"
    if (pathname.startsWith(`/${locale}/`))
      return pathname.slice(1 + locale.length)
  }
  return pathname
}
