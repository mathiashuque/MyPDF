export type ConverterId =
  "jpeg" | "html" | "markdown" | "docx" | "xlsx" | "pptx"

export type ConverterMeta = {
  id: ConverterId
  label: string
  description: string
  accept: Record<string, string[]>
  multiple: boolean
  maxSizeBytes: number
}

const MB = 1024 * 1024

export const CONVERTERS: Record<ConverterId, ConverterMeta> = {
  jpeg: {
    id: "jpeg",
    label: "JPG / JPEG images",
    description:
      "Each image becomes one PDF page, scaled proportionally and in the order shown below.",
    accept: { "image/jpeg": [".jpg", ".jpeg"] },
    multiple: true,
    maxSizeBytes: 20 * MB,
  },
  html: {
    id: "html",
    label: "HTML",
    description:
      "A safe subset of semantic HTML and inline styling is converted. Scripts, event handlers, and remote assets are never executed or fetched.",
    accept: { "text/html": [".html", ".htm"] },
    multiple: false,
    maxSizeBytes: 10 * MB,
  },
  markdown: {
    id: "markdown",
    label: "Markdown",
    description:
      "CommonMark-style Markdown is rendered as a paginated document. Only images embedded as data URLs are included; remote images are skipped.",
    accept: { "text/markdown": [".md", ".markdown"] },
    multiple: false,
    maxSizeBytes: 10 * MB,
  },
  docx: {
    id: "docx",
    label: "Word (.docx)",
    description:
      "Best-effort semantic conversion of paragraphs, headings, lists, tables, links, and locally embedded images. Word's page layout, tracked changes, fields, charts, SmartArt, headers, and footers are not preserved.",
    accept: {
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
    multiple: false,
    maxSizeBytes: 20 * MB,
  },
  xlsx: {
    id: "xlsx",
    label: "Excel (.xlsx)",
    description:
      "Renders one selected worksheet as a table with repeated headers. Formulas show their last calculated value; charts, pivot tables, macros, and external connections are not included.",
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
    },
    multiple: false,
    maxSizeBytes: 20 * MB,
  },
  pptx: {
    id: "pptx",
    label: "PowerPoint (.pptx)",
    description:
      "Renders supported slide text, basic shapes, tables, and images one slide per PDF page. Animations, transitions, charts, video, audio, and SmartArt are not rendered.",
    accept: {
      "application/vnd.openxmlformats-officedocument.presentationml.presentation":
        [".pptx"],
    },
    multiple: false,
    maxSizeBytes: 30 * MB,
  },
}

export const CONVERTER_ORDER: ConverterId[] = [
  "jpeg",
  "html",
  "markdown",
  "docx",
  "xlsx",
  "pptx",
]
