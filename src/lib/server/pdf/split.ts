import JSZip from "jszip"
import { PDFDocument } from "pdf-lib"

import { MAX_PDF_PAGE_COUNT, MAX_SPLIT_RANGES } from "@/lib/pdf/limits"
import type { ParsedPageRange } from "@/lib/validation/page-range"

import { ApiError } from "./errors"
import { sanitizeFilename } from "./filename"

async function loadPdf(file: File): Promise<PDFDocument> {
  const safeName = sanitizeFilename(file.name, "file.pdf")
  const arrayBuffer = await file.arrayBuffer()
  try {
    return await PDFDocument.load(arrayBuffer)
  } catch {
    throw new ApiError(
      400,
      "unreadable_pdf",
      `"${safeName}" could not be read as a PDF. It may be corrupted, password-protected, or not a valid PDF file.`
    )
  }
}

/**
 * Loads a PDF and returns its validated page count. Does not retain the
 * document beyond this call.
 */
export async function getPdfPageCount(file: File): Promise<number> {
  const pdf = await loadPdf(file)
  const pageCount = pdf.getPageCount()
  if (pageCount > MAX_PDF_PAGE_COUNT) {
    throw new ApiError(
      400,
      "page_count_exceeded",
      `The document has ${pageCount} pages, which exceeds the ${MAX_PDF_PAGE_COUNT}-page limit.`
    )
  }
  return pageCount
}

/**
 * Splits a PDF into the given inclusive, one-based page ranges and packages
 * the resulting PDFs into a single ZIP archive.
 */
export async function splitPdfToZip(
  file: File,
  ranges: ParsedPageRange[]
): Promise<Uint8Array> {
  if (ranges.length > MAX_SPLIT_RANGES) {
    throw new ApiError(
      400,
      "output_count_exceeded",
      `No more than ${MAX_SPLIT_RANGES} output files are allowed per request.`
    )
  }

  const sourcePdf = await loadPdf(file)
  const pageCount = sourcePdf.getPageCount()
  if (pageCount > MAX_PDF_PAGE_COUNT) {
    throw new ApiError(
      400,
      "page_count_exceeded",
      `The document has ${pageCount} pages, which exceeds the ${MAX_PDF_PAGE_COUNT}-page limit.`
    )
  }

  const name = sanitizeFilename(file.name.replace(/\.pdf$/i, ""), "document")
  const zip = new JSZip()

  for (const range of ranges) {
    const outputPdf = await PDFDocument.create()
    const pageIndices: number[] = []
    for (let page = range.from; page <= range.to; page += 1) {
      pageIndices.push(page - 1)
    }
    const copiedPages = await outputPdf.copyPages(sourcePdf, pageIndices)
    for (const page of copiedPages) {
      outputPdf.addPage(page)
    }
    const bytes = await outputPdf.save()
    zip.file(`${name}-pages-${range.from}-${range.to}.pdf`, bytes)
  }

  return zip.generateAsync({ type: "uint8array" })
}
