import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ConvertFromPdfWorkspace } from "@/components/pdf/convert-from-pdf-workspace"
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
    title: dict.pages.convertFrom.title,
    description: dict.pages.convertFrom.description,
    alternates: {
      canonical: localizePath(lang, "/convert-from-pdf"),
      languages: localeAlternates("/convert-from-pdf"),
    },
  }
}

export default async function ConvertFromPdfPage({ params }: PageProps) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const copy = dict.pages.convertFrom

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
      <ConvertFromPdfWorkspace
        dict={copy.workspace}
        formats={dict.convertFromFormats}
        validation={dict.validation}
      />
    </main>
  )
}
