import type { ConversionResult } from "./blocks"
import { renderBlocksToPdf } from "./document-pdf"
import { parseHtmlToBlocks } from "./html-to-blocks"

export class HtmlConversionError extends Error {
  constructor(
    message: string,
    public readonly fileName: string
  ) {
    super(message)
    this.name = "HtmlConversionError"
  }
}

export async function convertHtmlToPdf(file: File): Promise<ConversionResult> {
  const text = await file.text()
  const { blocks, warnings } = parseHtmlToBlocks(text)

  if (blocks.length === 0) {
    throw new HtmlConversionError(
      `"${file.name}" does not contain any convertible content.`,
      file.name
    )
  }

  return { bytes: await renderBlocksToPdf(blocks), warnings }
}
