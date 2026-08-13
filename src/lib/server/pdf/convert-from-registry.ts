import {
  CONVERT_FROM_FORMAT_META,
  type ConvertFromFormat,
  type ConvertFromFormatMeta,
} from "@/lib/pdf/convert-from-formats"

import type { ExtractedDocument } from "./extract/types"
import { writeDocx } from "./writers/docx"
import { writeHtml } from "./writers/html"
import { writeMarkdown } from "./writers/markdown"
import { writePptx } from "./writers/pptx"
import { writeXlsx } from "./writers/xlsx"

export type { ConvertFromFormat } from "@/lib/pdf/convert-from-formats"
export { isConvertFromFormat } from "@/lib/pdf/convert-from-formats"

export type ServerConvertFromFormatMeta = ConvertFromFormatMeta & {
  write: (extracted: ExtractedDocument) => Promise<Uint8Array>
}

const textEncoder = new TextEncoder()

const writers: Record<
  ConvertFromFormat,
  (extracted: ExtractedDocument) => Promise<Uint8Array>
> = {
  docx: writeDocx,
  pptx: writePptx,
  xlsx: writeXlsx,
  html: async (extracted) => textEncoder.encode(writeHtml(extracted)),
  markdown: async (extracted) => textEncoder.encode(writeMarkdown(extracted)),
}

export const CONVERT_FROM_FORMATS: Record<
  ConvertFromFormat,
  ServerConvertFromFormatMeta
> = Object.fromEntries(
  Object.entries(CONVERT_FROM_FORMAT_META).map(([id, meta]) => [
    id,
    { ...meta, write: writers[id as ConvertFromFormat] },
  ])
) as Record<ConvertFromFormat, ServerConvertFromFormatMeta>
