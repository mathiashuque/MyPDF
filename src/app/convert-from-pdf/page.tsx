import type { Metadata } from "next"

import { ConvertFromPdfWorkspace } from "@/components/pdf/convert-from-pdf-workspace"

export const metadata: Metadata = {
  title:
    "Convert from PDF — Word, PowerPoint, Excel, HTML, Markdown | PDF Tools",
  description:
    "Convert a PDF to Word, PowerPoint, Excel, HTML, or Markdown with best-effort editable or structured text.",
}

export default function ConvertFromPdfPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Convert from PDF</h1>
        <p className="text-muted-foreground text-sm">
          Convert a PDF to Word (.docx), PowerPoint (.pptx), Excel (.xlsx),
          HTML, or Markdown. Your file is sent to this app for short-lived
          processing and is discarded immediately after the converted file is
          returned — it is not stored. Keep this page open until your download
          begins; this version is best suited to small, text-based PDFs.
        </p>
        <p className="text-muted-foreground text-sm">
          This is a best-effort text extraction, not a layout-accurate
          conversion: fonts, exact positioning, forms, annotations, charts, and
          complex tables are not reproduced. Scanned or image-only pages are not
          supported, since this tool does not perform OCR.
        </p>
      </div>
      <ConvertFromPdfWorkspace />
    </main>
  )
}
