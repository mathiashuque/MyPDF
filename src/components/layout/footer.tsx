import { BrandMark } from "@/components/layout/brand-mark"
import { siteConfig } from "@/config/site"
import type { Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"

export function Footer({ dict }: { lang: Locale; dict: Dictionary }) {
  return (
    <footer className="mt-auto">
      {/* Hairline that fades at both ends, echoing the ruled-paper motif. */}
      <div aria-hidden className="rule-fade h-px w-full" />
      <div className="bg-surface-sunken/60">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-8">
          <BrandMark className="size-7 rounded-lg" />
          <p className="text-muted-foreground text-sm">
            <span className="text-foreground font-semibold">
              {siteConfig.name}
            </span>{" "}
            {dict.footer.attribution}
          </p>
        </div>
      </div>
    </footer>
  )
}
