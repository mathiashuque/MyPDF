import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getDictionary } from "@/i18n/dictionaries"
import { isLocale, localizePath } from "@/i18n/config"
import { localeAlternates } from "@/i18n/metadata"

type PageProps = { params: Promise<{ lang: string }> }

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return {
    title: dict.pages.privacy.title,
    description: dict.pages.privacy.description,
    alternates: {
      canonical: localizePath(lang, "/privacy"),
      languages: localeAlternates("/privacy"),
    },
  }
}

export default async function PrivacyPage({ params }: PageProps) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const copy = dict.pages.privacy

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12 sm:py-16">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold sm:text-4xl">{copy.h1}</h1>
        <p className="text-muted-foreground max-w-prose">{copy.intro}</p>
      </div>

      <div className="flex flex-col gap-8">
        {copy.sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-muted-foreground max-w-prose">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  )
}
