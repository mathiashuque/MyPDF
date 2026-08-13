/**
 * Shared, environment-agnostic metadata for PDF-to-file conversion output
 * formats. No Node- or browser-only imports, so both the client UI (labels,
 * capability copy) and the server registry (which adds the writer function
 * per format) use the same source of truth.
 */
export type ConvertFromFormat = "docx" | "pptx" | "xlsx" | "html" | "markdown"

export type ConvertFromFormatMeta = {
  id: ConvertFromFormat
  label: string
  extension: string
  mimeType: string
  /** Shown to users so fidelity expectations stay honest. */
  capability: string
}

export const CONVERT_FROM_FORMAT_META: Record<
  ConvertFromFormat,
  ConvertFromFormatMeta
> = {
  docx: {
    id: "docx",
    label: "Word (.docx)",
    extension: "docx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    capability:
      "Best-effort editable text: headings, paragraphs, and lists with page breaks. Typography, exact layout, annotations, forms, and vector artwork are not preserved.",
  },
  pptx: {
    id: "pptx",
    label: "PowerPoint (.pptx)",
    extension: "pptx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    capability:
      "Best-effort editable text: one slide per source page with extracted text in a readable block. Fonts, charts, animations, transitions, and embedded media are not preserved.",
  },
  xlsx: {
    id: "xlsx",
    label: "Excel (.xlsx)",
    extension: "xlsx",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    capability:
      "Best-effort editable text: one worksheet per source page with extracted text as rows. Table structure is not inferred; charts, calculations, and formatting are not preserved.",
  },
  html: {
    id: "html",
    label: "HTML (.html)",
    extension: "html",
    mimeType: "text/html",
    capability:
      "Best-effort structured text: a self-contained, sanitized HTML document with headings, paragraphs, lists, and validated links. No scripts, iframes, or remote assets.",
  },
  markdown: {
    id: "markdown",
    label: "Markdown (.md)",
    extension: "md",
    mimeType: "text/markdown",
    capability:
      "Best-effort structured text: CommonMark-style Markdown with headings, paragraphs, lists, and page markers.",
  },
}

export const CONVERT_FROM_FORMAT_ORDER: ConvertFromFormat[] = [
  "docx",
  "pptx",
  "xlsx",
  "html",
  "markdown",
]

export function isConvertFromFormat(value: string): value is ConvertFromFormat {
  return value in CONVERT_FROM_FORMAT_META
}
