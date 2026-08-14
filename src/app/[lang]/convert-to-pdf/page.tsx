import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { FileUp } from "lucide-react"

import { ConvertToPdfWorkspace } from "@/components/pdf/convert-to-pdf-workspace"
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
    <ToolShell tool="import" icon={FileUp} heading={copy.h1} intro={copy.intro}>
      <ConvertToPdfWorkspace
        dict={copy.workspace}
        converters={dict.converters}
        validation={dict.validation}
        workspaceCommon={dict.workspaceCommon}
      />
    </ToolShell>
  )
}
