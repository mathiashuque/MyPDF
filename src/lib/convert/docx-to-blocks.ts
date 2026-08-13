import mammoth from "mammoth"

import type { Block } from "./blocks"
import { parseHtmlToBlocks } from "./html-to-blocks"

export class DocxConversionError extends Error {
  constructor(
    message: string,
    public readonly fileName: string
  ) {
    super(message)
    this.name = "DocxConversionError"
  }
}

export type DocxParseResult = {
  blocks: Block[]
  warnings: string[]
}

/**
 * Converts a .docx file to safe layout blocks using mammoth for semantic
 * HTML extraction, then the shared, sanitizing HTML-to-blocks pipeline.
 * This is a best-effort semantic conversion, not a layout-accurate one.
 */
export async function parseDocxToBlocks(file: File): Promise<DocxParseResult> {
  const arrayBuffer = await file.arrayBuffer()

  let result
  try {
    result = await mammoth.convertToHtml(
      { arrayBuffer },
      { convertImage: mammoth.images.dataUri }
    )
  } catch {
    throw new DocxConversionError(
      `"${file.name}" could not be read. It may be password-protected, corrupted, or not a valid .docx file.`,
      file.name
    )
  }

  if (!result.value.trim()) {
    throw new DocxConversionError(
      `"${file.name}" does not contain any convertible content.`,
      file.name
    )
  }

  const { blocks, warnings } = parseHtmlToBlocks(result.value)

  const mammothWarnings = result.messages
    .filter((message) => message.type === "warning")
    .map((message) => message.message)
  const uniqueMammothWarnings = [...new Set(mammothWarnings)].slice(0, 5)

  return {
    blocks,
    warnings: [
      ...warnings,
      ...uniqueMammothWarnings,
      "DOCX conversion is best-effort: page layout, tracked changes, fields, charts, SmartArt, headers, and footers are not preserved.",
    ],
  }
}
