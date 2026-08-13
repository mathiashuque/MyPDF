import { PDFDocument } from "pdf-lib"

import type { ConversionResult } from "./blocks"

export type JpegPageSize = "fit" | "letter" | "a4"

const PAGE_SIZES: Record<Exclude<JpegPageSize, "fit">, [number, number]> = {
  letter: [612, 792],
  a4: [595.28, 841.89],
}

const MAX_FIT_DIMENSION = 792

export class JpegConversionError extends Error {
  constructor(
    message: string,
    public readonly fileName: string
  ) {
    super(message)
    this.name = "JpegConversionError"
  }
}

/**
 * Converts one or more JPEG images into a PDF with one page per image, in
 * the given order. Each image is scaled proportionally within the page.
 */
export async function convertJpegsToPdf(
  files: File[],
  pageSize: JpegPageSize
): Promise<ConversionResult> {
  const pdfDoc = await PDFDocument.create()

  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    let image
    try {
      image = await pdfDoc.embedJpg(bytes)
    } catch {
      throw new JpegConversionError(
        `"${file.name}" could not be read as a JPEG image.`,
        file.name
      )
    }

    if (pageSize === "fit") {
      const scale = MAX_FIT_DIMENSION / Math.max(image.width, image.height)
      const width = image.width * Math.min(scale, 1)
      const height = image.height * Math.min(scale, 1)
      const page = pdfDoc.addPage([width, height])
      page.drawImage(image, { x: 0, y: 0, width, height })
    } else {
      const [pageWidth, pageHeight] = PAGE_SIZES[pageSize]
      const margin = 36
      const maxWidth = pageWidth - margin * 2
      const maxHeight = pageHeight - margin * 2
      const scale = Math.min(
        maxWidth / image.width,
        maxHeight / image.height,
        1
      )
      const width = image.width * scale
      const height = image.height * scale
      const page = pdfDoc.addPage([pageWidth, pageHeight])
      page.drawImage(image, {
        x: (pageWidth - width) / 2,
        y: (pageHeight - height) / 2,
        width,
        height,
      })
    }
  }

  return { bytes: await pdfDoc.save(), warnings: [] }
}
