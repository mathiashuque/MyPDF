import type { Metadata } from "next"

import { SplitPdfWorkspace } from "@/components/pdf/split-pdf-workspace"

export const metadata: Metadata = {
  title: "Split PDF — Divide a PDF into Multiple Files | PDF Tools",
  description:
    "Split a PDF into page ranges and download the results as a ZIP archive.",
}

export default function SplitPdfPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Split PDF</h1>
        <p className="text-muted-foreground text-sm">
          Divide a single PDF into multiple files by page range. Add a PDF,
          define the ranges you want, and split. Your file is sent to this app
          for processing and is discarded immediately after the result is
          returned — it is not stored. Keep this page open until your download
          begins; this version is best suited to small files.
        </p>
      </div>
      <SplitPdfWorkspace />
    </main>
  )
}
