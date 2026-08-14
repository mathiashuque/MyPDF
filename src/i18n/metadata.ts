import { LOCALES, localizePath } from "./config"

/** Builds the alternates.languages map for a given unprefixed path, e.g. "/merge-pdf". */
export function localeAlternates(path: string): Record<string, string> {
  return Object.fromEntries(
    LOCALES.map((locale) => [locale, localizePath(locale, path)])
  )
}
