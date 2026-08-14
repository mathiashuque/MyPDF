import { siteConfig } from "@/config/site"
import type { Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"

export function Footer({ dict }: { lang: Locale; dict: Dictionary }) {
  return (
    <footer className="border-border border-t">
      <div className="text-muted-foreground mx-auto w-full max-w-5xl px-4 py-6 text-sm">
        {siteConfig.name} {dict.footer.attribution}
      </div>
    </footer>
  )
}
