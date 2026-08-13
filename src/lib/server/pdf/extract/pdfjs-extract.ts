import {
  GlobalWorkerOptions,
  getDocument,
  VerbosityLevel,
} from "pdfjs-dist/legacy/build/pdf.mjs"

import {
  MAX_CONVERT_FROM_PAGE_COUNT,
  MAX_CONVERT_FROM_TEXT_LENGTH,
} from "@/lib/pdf/limits"

import { ApiError } from "../errors"
import type { ExtractedBlock, ExtractedDocument, ExtractedRun } from "./types"

/**
 * pdfjs-dist's Node "fake worker" loads its message handler via a runtime
 * `import(this.workerSrc)`. A bare package specifier lets Node's own module
 * resolution find it through node_modules regardless of where Next's
 * bundler places the calling chunk — resolving it ourselves to an absolute
 * path instead proved unreliable under Turbopack's bundling.
 */
GlobalWorkerOptions.workerSrc = "pdfjs-dist/legacy/build/pdf.worker.mjs"

type PdfTextItem = {
  str: string
  transform: number[]
  width: number
}

type LinkRect = { rect: [number, number, number, number]; url: string }

type Word = {
  text: string
  x: number
  y: number
  width: number
  fontSize: number
}

type Line = {
  text: string
  y: number
  fontSize: number
  link?: string
}

function wordsFromItems(items: PdfTextItem[]): Word[] {
  const words: Word[] = []
  for (const item of items) {
    const text = item.str
    if (!text || text.trim().length === 0) continue
    const [a, b, c, d, e, f] = item.transform
    const fontSize = Math.hypot(c, d) || Math.hypot(a, b) || 1
    words.push({ text, x: e, y: f, width: item.width, fontSize })
  }
  return words
}

function groupIntoLines(words: Word[]): Word[][] {
  const sorted = [...words].sort((a, b) => b.y - a.y || a.x - b.x)
  const lines: Word[][] = []
  const lineEpsilon = 2

  for (const word of sorted) {
    const currentLine = lines.at(-1)
    if (currentLine && Math.abs(currentLine[0].y - word.y) <= lineEpsilon) {
      currentLine.push(word)
    } else {
      lines.push([word])
    }
  }

  for (const line of lines) {
    line.sort((a, b) => a.x - b.x)
  }
  return lines
}

/**
 * Estimates the document's body text size as the font size accounting for
 * the most extracted characters (not the most lines), since a short,
 * large-font heading would otherwise skew a simple per-line mode — body
 * paragraphs reliably dominate by character count instead.
 */
function dominantFontSize(words: Word[]): number {
  const charsBySize = new Map<number, number>()
  for (const word of words) {
    const rounded = Math.round(word.fontSize)
    charsBySize.set(rounded, (charsBySize.get(rounded) ?? 0) + word.text.length)
  }
  let mode = 11
  let best = 0
  for (const [size, chars] of charsBySize) {
    if (chars > best) {
      best = chars
      mode = size
    }
  }
  return mode || 11
}

function findLink(
  y: number,
  midX: number,
  links: LinkRect[]
): string | undefined {
  const margin = 2
  const match = links.find(
    (link) =>
      y >= link.rect[1] - margin &&
      y <= link.rect[3] + margin &&
      midX >= link.rect[0] - margin &&
      midX <= link.rect[2] + margin
  )
  return match?.url
}

function buildLines(lineWords: Word[][], links: LinkRect[]): Line[] {
  const lines: Line[] = []
  for (const line of lineWords) {
    let text = ""
    let prevEndX: number | null = null
    for (const word of line) {
      if (prevEndX !== null && word.x - prevEndX > word.fontSize * 0.3) {
        text += " "
      }
      text += word.text
      prevEndX = word.x + word.width
    }
    text = text.trim().replace(/\s+/g, " ")
    if (text.length === 0) continue

    const avgFontSize =
      line.reduce((sum, word) => sum + word.fontSize, 0) / line.length
    const y = line[0].y
    const last = line.at(-1)!
    const midX = (line[0].x + last.x + last.width) / 2

    lines.push({
      text,
      y,
      fontSize: avgFontSize,
      link: findLink(y, midX, links),
    })
  }
  return lines
}

const LIST_MARKER = /^([•\-*]|\d+[.)])\s+/

/**
 * Groups reading-order lines into paragraph/heading/list blocks using a
 * best-effort layout heuristic: consecutive lines with a small vertical gap
 * form one block; a single short line set in a notably larger font than the
 * page's dominant body size is treated as a heading. This does not attempt
 * table, column, or footnote reconstruction.
 */
function linesToBlocks(lines: Line[], bodySize: number): ExtractedBlock[] {
  const blocks: ExtractedBlock[] = []
  let group: Line[] = []

  const flush = () => {
    if (group.length === 0) return
    const text = group.map((line) => line.text).join(" ")
    const maxFontSize = Math.max(...group.map((line) => line.fontSize))
    const singleLink = group.length === 1 ? group[0].link : undefined
    const runs: ExtractedRun[] = [
      singleLink ? { text, link: singleLink } : { text },
    ]

    if (group.length === 1 && maxFontSize >= bodySize * 1.3) {
      const level =
        maxFontSize >= bodySize * 1.8
          ? 1
          : maxFontSize >= bodySize * 1.5
            ? 2
            : 3
      blocks.push({ type: "heading", level, runs })
    } else if (LIST_MARKER.test(group[0].text)) {
      runs[0].text = runs[0].text.replace(LIST_MARKER, "")
      blocks.push({ type: "listItem", runs })
    } else {
      blocks.push({ type: "paragraph", runs })
    }
    group = []
  }

  let prevY: number | null = null
  let prevFontSize = bodySize
  for (const line of lines) {
    const isNewListItem = LIST_MARKER.test(line.text)
    const gapBreak = prevY !== null && prevY - line.y > prevFontSize * 1.6
    // A font-size change almost always marks a new visual block (e.g. a
    // heading followed by body text), independent of vertical spacing.
    const fontSizeBreak =
      prevY !== null && Math.abs(line.fontSize - prevFontSize) > 1
    if (gapBreak || fontSizeBreak || isNewListItem) {
      flush()
    }
    group.push(line)
    prevY = line.y
    prevFontSize = line.fontSize
  }
  flush()

  return blocks
}

function mapPdfjsError(error: unknown): never {
  const name =
    error && typeof error === "object" && "name" in error
      ? String((error as { name: unknown }).name)
      : ""

  if (name === "PasswordException") {
    throw new ApiError(
      400,
      "encrypted_pdf",
      "This PDF is password-protected. Remove the password and try again."
    )
  }

  throw new ApiError(
    400,
    "unreadable_pdf",
    "The PDF could not be read. It may be corrupted or not a valid PDF file."
  )
}

/**
 * Extracts a normalized, page-boundary-preserving intermediate
 * representation from a PDF using pdfjs-dist. Best-effort only: complex
 * layouts (multi-column pages, tables, forms, footnotes) are not
 * reconstructed, and no OCR is performed, so scanned/image-only pages
 * contribute no text.
 */
export async function extractPdfDocument(
  bytes: Uint8Array
): Promise<ExtractedDocument> {
  let doc
  try {
    doc = await getDocument({
      data: bytes,
      verbosity: VerbosityLevel.ERRORS,
    }).promise
  } catch (error) {
    mapPdfjsError(error)
  }

  if (doc.numPages > MAX_CONVERT_FROM_PAGE_COUNT) {
    throw new ApiError(
      400,
      "page_count_exceeded",
      `The document has ${doc.numPages} pages, which exceeds the ${MAX_CONVERT_FROM_PAGE_COUNT}-page conversion limit.`
    )
  }

  type PageData = {
    pageNumber: number
    width: number
    height: number
    words: Word[]
    links: LinkRect[]
  }

  const pageData: PageData[] = []
  const allWords: Word[] = []

  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber)
    const viewport = page.getViewport({ scale: 1 })

    const [textContent, annotations] = await Promise.all([
      page.getTextContent(),
      page.getAnnotations(),
    ])

    const links: LinkRect[] = annotations
      .filter(
        (
          annotation
        ): annotation is typeof annotation & {
          url: string
          rect: [number, number, number, number]
        } =>
          annotation.subtype === "Link" &&
          typeof annotation.url === "string" &&
          Array.isArray(annotation.rect)
      )
      .map((annotation) => ({ rect: annotation.rect, url: annotation.url }))

    const words = wordsFromItems(textContent.items as PdfTextItem[])
    allWords.push(...words)
    pageData.push({
      pageNumber,
      width: viewport.width,
      height: viewport.height,
      words,
      links,
    })

    page.cleanup()
  }

  // A single document-wide body size keeps heading detection stable even on
  // sparse pages (e.g. a title-only page) where a per-page mode would be
  // skewed by having very little text to compare against.
  const bodySize = dominantFontSize(allWords)

  const pages: ExtractedDocument["pages"] = []
  let totalTextLength = 0

  for (const page of pageData) {
    const lines = buildLines(groupIntoLines(page.words), page.links)
    const blocks = linesToBlocks(lines, bodySize)

    for (const block of blocks) {
      for (const run of block.runs) {
        totalTextLength += run.text.length
      }
    }
    if (totalTextLength > MAX_CONVERT_FROM_TEXT_LENGTH) {
      throw new ApiError(
        400,
        "text_too_long",
        `The document's extracted text exceeds the ${MAX_CONVERT_FROM_TEXT_LENGTH.toLocaleString()}-character conversion limit.`
      )
    }

    pages.push({
      pageNumber: page.pageNumber,
      width: page.width,
      height: page.height,
      blocks,
    })
  }

  if (totalTextLength === 0) {
    throw new ApiError(
      400,
      "no_extractable_text",
      "No extractable text was found in this PDF. Scanned or image-only pages are not supported, since this tool does not perform OCR."
    )
  }

  return { pages, pageCount: doc.numPages }
}
