import Link from "next/link"

import { BrandMark } from "@/components/layout/brand-mark"
import { siteConfig } from "@/config/site"
import type { Locale } from "@/i18n/config"
import { localizePath } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"

export function Footer({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  return (
    <footer className="mt-auto">
      {/* Hairline that fades at both ends, echoing the ruled-paper motif. */}
      <div aria-hidden className="rule-fade h-px w-full" />
      <div className="bg-surface-sunken/60">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8">
          <div className="flex items-center gap-3">
            <BrandMark className="size-7 rounded-lg" />
            <p className="text-muted-foreground text-sm">
              <span className="text-foreground font-semibold">
                {siteConfig.name}
              </span>{" "}
              {dict.footer.attribution} {dict.footer.builtBy}{" "}
              <a
                href="https://mathiashuque.dev"
                target="_blank"
                rel="noopener"
                className="text-foreground font-medium underline-offset-4 hover:underline"
              >
                mathiashuque.dev
              </a>
            </p>
          </div>
          <nav className="text-muted-foreground flex items-center gap-4 text-sm">
            <Link
              href={localizePath(lang, "/privacy")}
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              {dict.footer.privacyLink}
            </Link>
            <Link
              href={localizePath(lang, "/terms")}
              className="hover:text-foreground underline-offset-4 hover:underline"
            >
              {dict.footer.termsLink}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
