import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { DEFAULT_LOCALE, LOCALES } from "@/i18n/config"

function hasLocalePrefix(pathname: string): boolean {
  return LOCALES.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  )
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  if (hasLocalePrefix(pathname)) {
    return NextResponse.next()
  }

  const target =
    pathname === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`
  return NextResponse.redirect(new URL(`${target}${search}`, request.url))
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|icon|apple-icon|opengraph-image|twitter-image|favicon.ico|robots.txt|sitemap.xml|manifest.webmanifest|.*\\..*).*)",
  ],
}
