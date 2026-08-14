import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Split } from "lucide-react"

import { SplitPdfWorkspace } from "@/components/pdf/split-pdf-workspace"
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
    title: dict.pages.split.title,
    description: dict.pages.split.description,
    alternates: {
      canonical: localizePath(lang, "/split-pdf"),
      languages: localeAlternates("/split-pdf"),
    },
  }
}

export default async function SplitPdfPage({ params }: PageProps) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const dict = await getDictionary(lang)
  const copy = dict.pages.split

  return (
    <ToolShell tool="split" icon={Split} heading={copy.h1} intro={copy.intro}>
      <SplitPdfWorkspace
        lang={lang}
        dict={copy.workspace}
        validation={dict.validation}
        apiErrors={dict.apiErrors}
        workspaceCommon={dict.workspaceCommon}
      />
    </ToolShell>
  )
}
