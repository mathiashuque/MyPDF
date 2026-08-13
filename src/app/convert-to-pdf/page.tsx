import type { Metadata } from "next"

import { ConvertToPdfWorkspace } from "@/components/pdf/convert-to-pdf-workspace"

export const metadata: Metadata = {
  title:
    "Convert to PDF — JPG, HTML, Markdown, Word, Excel, PowerPoint | PDF Tools",
  description:
    "Convert JPG images, HTML, Markdown, Word, Excel, and PowerPoint files to PDF entirely in your browser. Nothing is uploaded.",
}

export default function ConvertToPdfPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Convert to PDF</h1>
        <p className="text-muted-foreground text-sm">
          Convert JPG images, HTML, Markdown, Word (.docx), Excel (.xlsx), or
          PowerPoint (.pptx) files to PDF. Everything is processed locally in
          your browser — your file is never uploaded. Office document conversion
          is best-effort and does not aim for pixel-perfect fidelity with
          Microsoft Office or Adobe.
        </p>
      </div>
      <ConvertToPdfWorkspace />
    </main>
  )
}
