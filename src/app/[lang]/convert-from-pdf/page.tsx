import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { FileDown } from "lucide-react"

import { ConvertFromPdfWorkspace } from "@/components/pdf/convert-from-pdf-workspace"
import { ToolShell } from "@/components/tools/tool-shell"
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
    <ToolShell
      tool="export"
      icon={FileDown}
      heading={copy.h1}
      intro={copy.intro}
    >
      <ConvertFromPdfWorkspace
        lang={lang}
        dict={copy.workspace}
        formats={dict.convertFromFormats}
        validation={dict.validation}
        apiErrors={dict.apiErrors}
        workspaceCommon={dict.workspaceCommon}
      />
    </ToolShell>
  )
}
