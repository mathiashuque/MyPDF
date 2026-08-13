import type { ConversionResult } from "./blocks"
import { parseDocxToBlocks } from "./docx-to-blocks"
import { renderBlocksToPdf } from "./document-pdf"

export { DocxConversionError } from "./docx-to-blocks"

export async function convertDocxToPdf(file: File): Promise<ConversionResult> {
  const { blocks, warnings } = await parseDocxToBlocks(file)
  return { bytes: await renderBlocksToPdf(blocks), warnings }
}
