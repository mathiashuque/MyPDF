import type { Metadata } from "next"

import { MergePdfWorkspace } from "@/components/pdf/merge-pdf-workspace"

export const metadata: Metadata = {
  title: "Merge PDF — Combine PDF Files Online | PDF Tools",
  description:
    "Merge multiple PDF files into one document. Reorder files before combining, then download the result.",
}

export default function MergePdfPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Merge PDF</h1>
        <p className="text-muted-foreground text-sm">
          Combine multiple PDF files into a single document. Add your files,
          arrange them in the order you want, and merge. Your files are sent to
          this app for processing and are discarded immediately after the merged
          PDF is returned — they are not stored. Keep this page open until your
          download begins; this version is best suited to small files.
        </p>
      </div>
      <MergePdfWorkspace />
    </main>
  )
}
