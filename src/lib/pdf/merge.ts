import { PDFDocument } from "pdf-lib"

export class PdfMergeError extends Error {
  constructor(
    message: string,
    public readonly fileName: string
  ) {
    super(message)
    this.name = "PdfMergeError"
  }
}

/**
 * Merges PDF files in the given order into a single PDF document.
 * Throws PdfMergeError with the offending file name if a file cannot be read as a PDF.
 */
export async function mergePdfFiles(files: File[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create()

  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer()
    let sourcePdf: PDFDocument
    try {
      sourcePdf = await PDFDocument.load(arrayBuffer)
    } catch {
      throw new PdfMergeError(
        `"${file.name}" could not be read as a PDF.`,
        file.name
      )
    }

    const copiedPages = await mergedPdf.copyPages(
      sourcePdf,
      sourcePdf.getPageIndices()
    )
    for (const page of copiedPages) {
      mergedPdf.addPage(page)
    }
  }

  return mergedPdf.save()
}
