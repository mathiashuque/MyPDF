import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Combine } from "lucide-react"

import { MergePdfWorkspace } from "@/components/pdf/merge-pdf-workspace"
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
    title: dict.pages.merge.title,
    description: dict.pages.merge.description,
    alternates: {
      canonical: localizePath(lang, "/merge-pdf"),
      languages: localeAlternates("/merge-pdf"),
    },
  }
}

export default async function MergePdfPage({ params }: PageProps) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const copy = dict.pages.merge

  return (
    <ToolShell tool="merge" icon={Combine} heading={copy.h1} intro={copy.intro}>
      <MergePdfWorkspace
        lang={lang}
        dict={copy.workspace}
        validation={dict.validation}
        apiErrors={dict.apiErrors}
        workspaceCommon={dict.workspaceCommon}
      />
    </ToolShell>
  )
}
