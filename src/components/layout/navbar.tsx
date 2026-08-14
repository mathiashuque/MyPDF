"use client"

import { useId, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import { Menu, X } from "lucide-react"

import { BrandMark } from "@/components/layout/brand-mark"
import {
  baseTransition,
  snapTransition,
  staggerContainer,
} from "@/components/motion/variants"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { TOOL_CATALOG, type ToolId } from "@/config/tools"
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

/** `ToolId` uses kebab-case; `dict.nav.links` keys are camelCase. */
const NAV_LINK_KEY: Record<ToolId, keyof Dictionary["nav"]["links"]> = {
  merge: "merge",
  split: "split",
  "convert-to": "convertTo",
  "convert-from": "convertFrom",
}

const mobileItem = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0 },
}

export function Navbar({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const search = useLocationSearch()
  const hash = useLocationHash()
  const menuId = useId()
  const layoutPrefix = useId()

  const unprefixedPath = stripLocale(pathname)
  const suffix = `${search}${hash}`

  const navLinks: NavLink[] = TOOL_CATALOG.map((tool) => ({
    href: localizePath(lang, tool.route),
    label: dict.nav.links[NAV_LINK_KEY[tool.id]],
  }))

  /**
   * The active indicator is a single shared-layout element per surface, so
   * moving between routes slides the pill instead of cross-fading two of
   * them. `scope` keeps the desktop and mobile copies independent.
   */
  const renderNavLinks = (scope: string, onClick?: () => void) =>
    navLinks.map((link) => {
      const isActive = pathname === link.href
      return (
        <motion.li
          key={link.href}
          variants={onClick ? mobileItem : undefined}
          className="relative"
        >
          <Link
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            onClick={onClick}
            className={cn(
              "relative flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              "focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none",
              isActive
                ? "text-brand"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.span
                aria-hidden
                layoutId={`${layoutPrefix}-${scope}-active`}
                transition={baseTransition}
                className="bg-brand-soft ring-brand/20 absolute inset-0 rounded-lg ring-1"
              />
            )}
            <span className="relative">{link.label}</span>
          </Link>
        </motion.li>
      )
    })

  /** Segmented EN/ES control with a sliding thumb behind the active locale. */
  const renderLanguageLinks = (scope: string, onClick?: () => void) =>
    LOCALES.map((locale) => {
      const isActive = locale === lang
      return (
        <li key={locale} className="relative">
          <Link
            href={`${localizePath(locale, unprefixedPath)}${suffix}`}
            aria-current={isActive ? "true" : undefined}
            onClick={onClick}
            className={cn(
              "relative flex items-center rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              "focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.span
                aria-hidden
                layoutId={`${layoutPrefix}-${scope}-locale`}
                transition={baseTransition}
                className="bg-surface-raised absolute inset-0 rounded-md shadow-sm ring-1 ring-black/5"
              />
            )}
            <span className="relative">{dict.nav.language[locale]}</span>
          </Link>
        </li>
      )
    })

  const languageShellClassName =
    "border-border bg-surface-sunken flex items-center gap-0.5 rounded-lg border p-0.5"

  return (
    <header className="border-border/80 bg-background/75 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href={localizePath(lang, "/")}
          className="group focus-visible:ring-ring/50 flex items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:outline-none"
        >
          <motion.span
            whileHover={{ rotate: -6, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={snapTransition}
            className="flex"
          >
            <BrandMark />
          </motion.span>
          <span className="text-base font-semibold tracking-tight">
            {siteConfig.name}
          </span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <nav aria-label={dict.nav.primaryLabel}>
            <ul className="flex items-center gap-0.5">
              {renderNavLinks("desktop")}
            </ul>
          </nav>

          <span aria-hidden className="bg-border h-6 w-px" />

          <nav aria-label={dict.nav.language.label}>
            <ul className={languageShellClassName}>
              {renderLanguageLinks("desktop")}
            </ul>
          </nav>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          className="md:hidden"
          aria-expanded={isOpen}
          aria-controls={menuId}
          aria-label={isOpen ? dict.nav.closeMenu : dict.nav.openMenu}
          onClick={() => setIsOpen((open) => !open)}
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={isOpen ? "close" : "open"}
              initial={{ opacity: 0, rotate: -45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 45 }}
              transition={snapTransition}
              className="flex"
            >
              {isOpen ? <X aria-hidden /> : <Menu aria-hidden />}
            </motion.span>
          </AnimatePresence>
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.nav
            id={menuId}
            aria-label={dict.nav.primaryLabel}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={baseTransition}
            className="border-border bg-background/95 overflow-hidden border-t md:hidden"
          >
            <motion.ul
              variants={staggerContainer(0.045, 0.03)}
              initial="hidden"
              animate="visible"
              className="mx-auto flex w-full max-w-6xl flex-col gap-0.5 px-4 py-3"
            >
              {renderNavLinks("mobile", () => setIsOpen(false))}
            </motion.ul>
            <div className="mx-auto w-full max-w-6xl px-4 pb-3">
              <ul
                aria-label={dict.nav.language.label}
                className={cn(languageShellClassName, "w-fit")}
              >
                {renderLanguageLinks("mobile", () => setIsOpen(false))}
              </ul>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
