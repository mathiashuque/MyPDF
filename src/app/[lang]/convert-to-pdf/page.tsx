import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ConvertToPdfWorkspace } from "@/components/pdf/convert-to-pdf-workspace"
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
    title: dict.pages.convertTo.title,
    description: dict.pages.convertTo.description,
    alternates: {
      canonical: localizePath(lang, "/convert-to-pdf"),
      languages: localeAlternates("/convert-to-pdf"),
    },
  }
}

export default async function ConvertToPdfPage({ params }: PageProps) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const copy = dict.pages.convertTo

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">{copy.h1}</h1>
        {copy.intro.map((paragraph) => (
          <p key={paragraph} className="text-muted-foreground text-sm">
            {paragraph}
          </p>
        ))}
      </div>
      <ConvertToPdfWorkspace
        dict={copy.workspace}
        converters={dict.converters}
        validation={dict.validation}
      />
    </main>
  )
}
