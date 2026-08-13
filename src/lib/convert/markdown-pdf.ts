import type { ConversionResult } from "./blocks"
import { renderBlocksToPdf } from "./document-pdf"
import { parseMarkdownToBlocks } from "./markdown-to-blocks"

export class MarkdownConversionError extends Error {
  constructor(
    message: string,
    public readonly fileName: string
  ) {
    super(message)
    this.name = "MarkdownConversionError"
  }
}

export async function convertMarkdownToPdf(
  file: File
): Promise<ConversionResult> {
  const text = await file.text()
  const { blocks, warnings } = parseMarkdownToBlocks(text)

  if (blocks.length === 0) {
    throw new MarkdownConversionError(
      `"${file.name}" does not contain any convertible content.`,
      file.name
    )
  }

  return { bytes: await renderBlocksToPdf(blocks), warnings }
}
