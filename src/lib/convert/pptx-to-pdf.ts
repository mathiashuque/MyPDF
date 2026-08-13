import DOMPurify from "dompurify"
import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib"
import { parse, type Element as SlideElement, type Slide } from "pptxtojson"

import type { ConversionResult } from "./blocks"

export class PptxConversionError extends Error {
  constructor(
    message: string,
    public readonly fileName: string
  ) {
    super(message)
    this.name = "PptxConversionError"
  }
}

const MAX_SLIDES = 200
const TEXT_COLOR = rgb(0.1, 0.1, 0.1)
const RULE_COLOR = rgb(0.75, 0.75, 0.75)

function sanitizeToPlainText(html: string): string {
  const sanitized = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "span", "br", "b", "strong", "i", "em"],
    ALLOWED_ATTR: [],
  })
  const doc = new DOMParser().parseFromString(sanitized, "text/html")
  const paragraphs = Array.from(doc.body.querySelectorAll("p")).map(
    (p) => p.textContent?.replace(/ /g, " ").trim() ?? ""
  )
  if (paragraphs.length > 0) return paragraphs.join("\n")
  return doc.body.textContent?.replace(/ /g, " ").trim() ?? ""
}

function guessFontSize(html: string): number {
  const match = html.match(/font-size:\s*(\d+(?:\.\d+)?)pt/)
  if (!match) return 12
  return Math.min(28, Math.max(8, Number(match[1]) * 0.75))
}

function wrapPlainText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number
): string[] {
  const lines: string[] = []
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    let current = ""
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
        lines.push(current)
        current = word
      } else {
        current = candidate
      }
    }
    lines.push(current)
  }
  return lines
}

function flattenElements(elements: SlideElement[]): SlideElement[] {
  const flat: SlideElement[] = []
  for (const element of elements) {
    if (element.type === "group") {
      flat.push(...flattenElements(element.elements))
    } else {
      flat.push(element)
    }
  }
  return flat
}

type RenderContext = {
  pdfDoc: PDFDocument
  page: PDFPage
  pageHeight: number
  font: PDFFont
  boldFont: PDFFont
  unsupported: Set<string>
}

function drawTextBox(
  ctx: RenderContext,
  left: number,
  top: number,
  width: number,
  height: number,
  html: string
): void {
  const text = sanitizeToPlainText(html)
  if (!text) return

  const size = guessFontSize(html)
  const lineHeight = size * 1.25
  const lines = wrapPlainText(text, ctx.font, size, Math.max(width, 20))
  const maxLines = Math.max(1, Math.floor(height / lineHeight))
  const visibleLines = lines.slice(0, maxLines)

  const topY = ctx.pageHeight - top
  visibleLines.forEach((line, index) => {
    ctx.page.drawText(line, {
      x: left,
      y: topY - lineHeight * (index + 0.9),
      size,
      font: ctx.font,
      color: TEXT_COLOR,
    })
  })
}

async function drawImageElement(
  ctx: RenderContext,
  left: number,
  top: number,
  width: number,
  height: number,
  base64: string
): Promise<void> {
  try {
    const response = await fetch(base64)
    const bytes = new Uint8Array(await response.arrayBuffer())
    const isPng = base64.startsWith("data:image/png")
    const image = isPng
      ? await ctx.pdfDoc.embedPng(bytes)
      : await ctx.pdfDoc.embedJpg(bytes)
    const topY = ctx.pageHeight - top
    ctx.page.drawImage(image, {
      x: left,
      y: topY - height,
      width,
      height,
    })
  } catch {
    ctx.unsupported.add("image")
  }
}

function drawTableElement(
  ctx: RenderContext,
  element: Extract<SlideElement, { type: "table" }>
): void {
  const { left, top, data, colWidths, rowHeights } = element
  const columnCount = Math.max(...data.map((row) => row.length), 1)
  const totalColWidth = colWidths?.reduce((a, b) => a + b, 0) || element.width
  const columnWidth = totalColWidth / columnCount
  const rowHeight =
    (rowHeights?.reduce((a, b) => a + b, 0) || element.height) / data.length

  let rowTop = top
  for (const row of data) {
    let colLeft = left
    row.forEach((cell) => {
      ctx.page.drawRectangle({
        x: colLeft,
        y: ctx.pageHeight - rowTop - rowHeight,
        width: columnWidth,
        height: rowHeight,
        borderColor: RULE_COLOR,
        borderWidth: 0.5,
      })
      const lines = wrapPlainText(cell.text ?? "", ctx.font, 9, columnWidth - 6)
      lines
        .slice(0, Math.max(1, Math.floor(rowHeight / 11)))
        .forEach((line, index) => {
          ctx.page.drawText(line, {
            x: colLeft + 3,
            y: ctx.pageHeight - rowTop - 11 * (index + 0.9),
            size: 9,
            font: cell.fontBold ? ctx.boldFont : ctx.font,
            color: TEXT_COLOR,
          })
        })
      colLeft += columnWidth
    })
    rowTop += rowHeight
  }
}

/**
 * Converts a .pptx presentation into a PDF with one page per slide,
 * rendering supported text, basic shapes, images, and tables at their
 * slide positions. Charts, video, audio, diagrams, math, and animations
 * are skipped and reported as warnings; this is a best-effort rendering,
 * not a slide-perfect conversion.
 */
export async function convertPptxToPdf(file: File): Promise<ConversionResult> {
  const arrayBuffer = await file.arrayBuffer()

  let parsed
  try {
    parsed = await parse(arrayBuffer)
  } catch {
    throw new PptxConversionError(
      `"${file.name}" could not be read. It may be password-protected, corrupted, or not a valid .pptx file.`,
      file.name
    )
  }

  const slides: Slide[] = parsed.slides
  if (slides.length === 0) {
    throw new PptxConversionError(
      `"${file.name}" does not contain any slides.`,
      file.name
    )
  }
  if (slides.length > MAX_SLIDES) {
    throw new PptxConversionError(
      `"${file.name}" has more than ${MAX_SLIDES} slides, which exceeds the conversion limit.`,
      file.name
    )
  }

  const pdfDoc = await PDFDocument.create()
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  const unsupported = new Set<string>()

  const pageWidth = parsed.size.width
  const pageHeight = parsed.size.height

  for (const slide of slides) {
    const page = pdfDoc.addPage([pageWidth, pageHeight])
    const ctx: RenderContext = {
      pdfDoc,
      page,
      pageHeight,
      font,
      boldFont,
      unsupported,
    }

    const elements = [...flattenElements(slide.elements)].sort(
      (a, b) => a.order - b.order
    )

    for (const element of elements) {
      switch (element.type) {
        case "text":
        case "shape":
          if (element.fill && element.fill.type === "color") {
            page.drawRectangle({
              x: element.left,
              y: pageHeight - element.top - element.height,
              width: element.width,
              height: element.height,
              color: rgb(0.95, 0.95, 0.95),
            })
          }
          drawTextBox(
            ctx,
            element.left,
            element.top,
            element.width,
            element.height,
            element.content
          )
          break
        case "image":
          await drawImageElement(
            ctx,
            element.left,
            element.top,
            element.width,
            element.height,
            element.base64
          )
          break
        case "table":
          drawTableElement(ctx, element)
          break
        default:
          unsupported.add(element.type)
      }
    }
  }

  const warnings: string[] = [
    "PPTX conversion is best-effort: animations, transitions, and slide-perfect layout are not preserved.",
  ]
  if (unsupported.size > 0) {
    warnings.push(
      `Unsupported slide elements were skipped: ${[...unsupported].join(", ")}.`
    )
  }

  return { bytes: await pdfDoc.save(), warnings }
}
