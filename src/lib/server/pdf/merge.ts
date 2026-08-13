import { PDFDocument } from "pdf-lib"

import { MAX_PDF_PAGE_COUNT } from "@/lib/pdf/limits"

import { ApiError } from "./errors"
import { sanitizeFilename } from "./filename"

/**
 * Merges PDF files in the given order using server-side pdf-lib. Throws
 * ApiError with a stable code/message for malformed input or a source
 * document that would push the combined page count over the limit.
 */
export async function mergePdfFiles(files: File[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create()

  for (const file of files) {
    const safeName = sanitizeFilename(file.name, "file.pdf")
    const arrayBuffer = await file.arrayBuffer()

    let sourcePdf: PDFDocument
    try {
      sourcePdf = await PDFDocument.load(arrayBuffer)
    } catch {
      throw new ApiError(
        400,
        "unreadable_pdf",
        `"${safeName}" could not be read as a PDF. It may be corrupted, password-protected, or not a valid PDF file.`
      )
    }

    if (
      mergedPdf.getPageCount() + sourcePdf.getPageCount() >
      MAX_PDF_PAGE_COUNT
    ) {
      throw new ApiError(
        400,
        "page_count_exceeded",
        `The combined document would exceed the ${MAX_PDF_PAGE_COUNT}-page limit.`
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
