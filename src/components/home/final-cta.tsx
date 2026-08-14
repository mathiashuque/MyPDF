import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { Button } from "@/components/ui/button"
import { localizePath, type Locale } from "@/i18n/config"
import type { Dictionary } from "@/i18n/dictionaries"

/**
 * The one inverted band on the page: a saturated brand panel that closes the
 * scroll and makes the primary action unmistakable.
 */
export function FinalCta({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  return (
    <Reveal
      variant="sheet"
      className="from-brand to-brand-strong shadow-panel relative overflow-hidden rounded-3xl bg-gradient-to-br"
    >
      {/* Ruled-paper texture in the inverse ink so the panel still reads as paper. */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--brand-foreground) 1px, transparent 1px), linear-gradient(to bottom, var(--brand-foreground) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(ellipse 80% 90% at 100% 0%, black, transparent 70%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 90% at 100% 0%, black, transparent 70%)",
        }}
      />

      <div className="relative flex flex-col items-start gap-6 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div className="flex flex-col gap-2">
          <p className="text-brand-foreground text-2xl font-semibold tracking-tight">
            {dict.home.cta.title}
          </p>
          <p className="text-brand-foreground/80 max-w-prose text-sm">
            {dict.home.cta.description}
          </p>
        </div>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="bg-surface-raised text-brand hover:bg-surface-raised hover:text-brand-strong w-full border-transparent shadow-lg sm:w-auto"
        >
          <Link href={localizePath(lang, "/merge-pdf")}>
            {dict.home.cta.button}
            <ArrowRight
              aria-hidden
              className="transition-transform group-hover/button:translate-x-0.5"
            />
          </Link>
        </Button>
      </div>
    </Reveal>
  )
}
