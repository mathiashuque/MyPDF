import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { FinalCta } from "@/components/home/final-cta"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { SectionHeading } from "@/components/home/section-heading"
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
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-4 py-16 sm:gap-28 sm:py-24">
      <section aria-label="Introduction">
        <Hero dict={dict} lang={l} />
      </section>

      <section aria-labelledby="tools-heading" className="flex flex-col gap-8">
        <SectionHeading id="tools-heading">
          {dict.home.toolsHeading}
        </SectionHeading>
        <ToolShowcase dict={dict} lang={l} />
        <p className="text-muted-foreground max-w-prose text-sm">
          <span className="text-foreground font-medium">
            {dict.home.capability.heading}:
          </span>{" "}
          {dict.home.capability.summary}
        </p>
      </section>

      <section aria-labelledby="value-heading" className="flex flex-col gap-8">
        <SectionHeading id="value-heading">
          {dict.home.whyHeading}
        </SectionHeading>
        <ValueStrip dict={dict} />
      </section>

      <section
        aria-labelledby="how-it-works-heading"
        className="flex flex-col gap-10"
      >
        <SectionHeading id="how-it-works-heading">
          {dict.home.howHeading}
        </SectionHeading>
        <HowItWorks dict={dict} />
      </section>

      <FinalCta dict={dict} lang={l} />
    </main>
  )
}
