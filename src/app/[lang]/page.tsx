import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { MotionProvider } from "@/components/home/motion-provider"
import { Reveal } from "@/components/home/reveal"
import { ToolShowcase } from "@/components/home/tool-showcase"
import { ValueStrip } from "@/components/home/value-strip"
import { getDictionary } from "@/i18n/dictionaries"
import { isLocale, localizePath, type Locale } from "@/i18n/config"
import { localeAlternates } from "@/i18n/metadata"

type PageProps = { params: Promise<{ lang: string }> }

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return {
    title: { absolute: dict.meta.homeTitle },
    description: dict.meta.description,
    alternates: {
      canonical: localizePath(lang, "/"),
      languages: localeAlternates("/"),
    },
  }
}

export default async function Home({ params }: PageProps) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const l = lang as Locale

  return (
    <MotionProvider>
      {/* Reveal animations rely on JavaScript; without it this forces the
          same content back to its final, fully visible resting state. */}
      <noscript>
        <style>{`.js-reveal{opacity:1 !important;transform:none !important}`}</style>
      </noscript>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-4 py-16 sm:py-24">
        <section aria-label="Introduction">
          <Hero dict={dict} lang={l} />
        </section>

        <section
          aria-labelledby="tools-heading"
          className="flex flex-col gap-8"
        >
          <h2
            id="tools-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            {dict.home.toolsHeading}
          </h2>
          <ToolShowcase dict={dict} lang={l} />
        </section>

        <section
          aria-labelledby="value-heading"
          className="flex flex-col gap-8"
        >
          <h2
            id="value-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            {dict.home.whyHeading}
          </h2>
          <ValueStrip dict={dict} />
        </section>

        <section
          aria-labelledby="how-it-works-heading"
          className="flex flex-col gap-8"
        >
          <h2
            id="how-it-works-heading"
            className="text-2xl font-semibold tracking-tight"
          >
            {dict.home.howHeading}
          </h2>
          <HowItWorks dict={dict} />
        </section>

        <Reveal className="border-border bg-card flex flex-col items-start gap-4 rounded-2xl border p-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-foreground text-xl font-semibold">
              {dict.home.cta.title}
            </p>
            <p className="text-muted-foreground text-sm">
              {dict.home.cta.description}
            </p>
          </div>
          <Button asChild size="lg">
            <Link href={localizePath(l, "/merge-pdf")}>
              {dict.home.cta.button}
            </Link>
          </Button>
        </Reveal>
      </main>
    </MotionProvider>
  )
}
