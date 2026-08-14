"use client"

import { useId, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { LOCALES, type Locale, localizePath, stripLocale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"
import { cn } from "@/lib/utils"

type NavLink = { href: string; label: string }

/**
 * Reads location.search/hash directly instead of useSearchParams(), which
 * requires a Suspense boundary and would otherwise force the whole navbar
 * out of the static HTML shell into a client-only render.
 */
function subscribeToLocationChange(callback: () => void) {
  window.addEventListener("popstate", callback)
  window.addEventListener("hashchange", callback)
  return () => {
    window.removeEventListener("popstate", callback)
    window.removeEventListener("hashchange", callback)
  }
}

function getSearchSnapshot() {
  return window.location.search
}

function getHashSnapshot() {
  return window.location.hash
}

function getServerSnapshot() {
  return ""
}

function useLocationSearch() {
  return useSyncExternalStore(
    subscribeToLocationChange,
    getSearchSnapshot,
    getServerSnapshot
  )
}

function useLocationHash() {
  return useSyncExternalStore(
    subscribeToLocationChange,
    getHashSnapshot,
    getServerSnapshot
  )
}

const linkClassName = (isActive: boolean) =>
  cn(
    "rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    isActive
      ? "bg-muted text-foreground"
      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
  )

const languageLinkClassName = (isActive: boolean) =>
  cn(
    "rounded-md px-2 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    isActive
      ? "bg-muted text-foreground"
      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
  )

export function Navbar({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const search = useLocationSearch()
  const hash = useLocationHash()
  const menuId = useId()

  const unprefixedPath = stripLocale(pathname)
  const suffix = `${search}${hash}`

  const navLinks: NavLink[] = [
    { href: localizePath(lang, "/merge-pdf"), label: dict.nav.links.merge },
    { href: localizePath(lang, "/split-pdf"), label: dict.nav.links.split },
    {
      href: localizePath(lang, "/convert-to-pdf"),
      label: dict.nav.links.convertTo,
    },
    {
      href: localizePath(lang, "/convert-from-pdf"),
      label: dict.nav.links.convertFrom,
    },
  ]

  const renderNavLinks = (onClick?: () => void) =>
    navLinks.map((link) => {
      const isActive = pathname === link.href
      return (
        <li key={link.href}>
          <Link
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            onClick={onClick}
            className={cn(onClick && "block", linkClassName(isActive))}
          >
            {link.label}
          </Link>
        </li>
      )
    })

  const renderLanguageLinks = (onClick?: () => void) =>
    LOCALES.map((locale) => {
      const isActive = locale === lang
      return (
        <li key={locale}>
          <Link
            href={`${localizePath(locale, unprefixedPath)}${suffix}`}
            aria-current={isActive ? "true" : undefined}
            onClick={onClick}
            className={languageLinkClassName(isActive)}
          >
            {dict.nav.language[locale]}
          </Link>
        </li>
      )
    })

  return (
    <header className="border-border border-b">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href={localizePath(lang, "/")}
          className="focus-visible:ring-ring/50 rounded-sm text-sm font-semibold focus-visible:ring-3 focus-visible:outline-none"
        >
          {siteConfig.name}
        </Link>

        <div className="hidden items-center gap-4 md:flex">
          <nav aria-label={dict.nav.primaryLabel}>
            <ul className="flex items-center gap-1">{renderNavLinks()}</ul>
          </nav>

          <nav aria-label={dict.nav.language.label}>
            <ul className="flex items-center gap-1">{renderLanguageLinks()}</ul>
          </nav>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-expanded={isOpen}
          aria-controls={menuId}
          aria-label={isOpen ? dict.nav.closeMenu : dict.nav.openMenu}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X aria-hidden /> : <Menu aria-hidden />}
        </Button>
      </div>

      <nav
        id={menuId}
        aria-label={dict.nav.primaryLabel}
        className={cn(
          "border-border border-t md:hidden",
          isOpen ? "block" : "hidden"
        )}
      >
        <ul className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-2">
          {renderNavLinks(() => setIsOpen(false))}
        </ul>
        <ul
          aria-label={dict.nav.language.label}
          className="border-border mx-auto flex w-full max-w-5xl items-center gap-1 border-t px-4 py-2"
        >
          {renderLanguageLinks(() => setIsOpen(false))}
        </ul>
      </nav>
    </header>
  )
}
