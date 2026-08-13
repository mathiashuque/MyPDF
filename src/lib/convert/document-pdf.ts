import { PdfDocumentWriter } from "./pdf-document-writer"
import type { Block } from "./blocks"

export async function renderBlocksToPdf(blocks: Block[]): Promise<Uint8Array> {
  const writer = await PdfDocumentWriter.create()
  await writer.writeBlocks(blocks)
  return writer.save()
}
