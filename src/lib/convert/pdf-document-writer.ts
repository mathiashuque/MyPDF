import {
  PDFDocument,
  PDFFont,
  PDFName,
  PDFPage,
  PDFString,
  StandardFonts,
  rgb,
  type Color,
} from "pdf-lib"

import type { Block, InlineRun, TableCell } from "./blocks"

const PAGE_WIDTH = 612 // US Letter, points
const PAGE_HEIGHT = 792
const MARGIN = 56
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2

const LINK_COLOR: Color = rgb(0.11, 0.29, 0.75)
const TEXT_COLOR: Color = rgb(0.1, 0.1, 0.1)
const MUTED_COLOR: Color = rgb(0.4, 0.4, 0.4)
const RULE_COLOR: Color = rgb(0.8, 0.8, 0.8)

type Word = {
  text: string
  bold: boolean
  italic: boolean
  code: boolean
  link?: string
}

type Fonts = {
  regular: PDFFont
  bold: PDFFont
  italic: PDFFont
  boldItalic: PDFFont
  mono: PDFFont
}

function addLinkAnnotation(
  pdfDoc: PDFDocument,
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  height: number,
  url: string
) {
  const annotation = pdfDoc.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: [x, y, x + width, y + height],
    Border: [0, 0, 0],
    A: {
      Type: "Action",
      S: "URI",
      URI: PDFString.of(url),
    },
  })
  const ref = pdfDoc.context.register(annotation)
  const existingAnnots = page.node.Annots()
  const refs = existingAnnots ? existingAnnots.asArray() : []
  page.node.set(PDFName.of("Annots"), pdfDoc.context.obj([...refs, ref]))
}

function runsToWords(runs: InlineRun[]): Word[] {
  const words: Word[] = []
  for (const run of runs) {
    const tokens = run.text.split(/\s+/).filter(Boolean)
    for (const token of tokens) {
      words.push({
        text: token,
        bold: run.bold ?? false,
        italic: run.italic ?? false,
        code: run.code ?? false,
        link: run.link,
      })
    }
  }
  return words
}

/**
 * A small, typed layout engine that turns semantic document blocks into a
 * paginated PDF using pdf-lib and only standard, embedded fonts.
 */
export class PdfDocumentWriter {
  private pdfDoc: PDFDocument
  private fonts: Fonts
  private page!: PDFPage
  private cursorY = 0

  private constructor(pdfDoc: PDFDocument, fonts: Fonts) {
    this.pdfDoc = pdfDoc
    this.fonts = fonts
  }

  static async create(): Promise<PdfDocumentWriter> {
    const pdfDoc = await PDFDocument.create()
    const fonts: Fonts = {
      regular: await pdfDoc.embedFont(StandardFonts.Helvetica),
      bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
      italic: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
      boldItalic: await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
      mono: await pdfDoc.embedFont(StandardFonts.Courier),
    }
    const writer = new PdfDocumentWriter(pdfDoc, fonts)
    writer.newPage()
    return writer
  }

  private newPage(): void {
    this.page = this.pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT])
    this.cursorY = PAGE_HEIGHT - MARGIN
  }

  private ensureSpace(height: number): void {
    if (this.cursorY - height < MARGIN) {
      this.newPage()
    }
  }

  private fontFor(word: Pick<Word, "bold" | "italic" | "code">): PDFFont {
    if (word.code) return this.fonts.mono
    if (word.bold && word.italic) return this.fonts.boldItalic
    if (word.bold) return this.fonts.bold
    if (word.italic) return this.fonts.italic
    return this.fonts.regular
  }

  private writeWrappedRuns(
    runs: InlineRun[],
    options: {
      size: number
      lineHeight: number
      indent?: number
      color?: Color
    }
  ): void {
    const words = runsToWords(runs)
    if (words.length === 0) return

    const indent = options.indent ?? 0
    const maxWidth = CONTENT_WIDTH - indent
    const spaceWidth = this.fonts.regular.widthOfTextAtSize(" ", options.size)
    const color = options.color ?? TEXT_COLOR

    let line: Word[] = []
    let lineWidth = 0

    const flushLine = () => {
      if (line.length === 0) return
      this.ensureSpace(options.lineHeight)
      let x = MARGIN + indent
      const y = this.cursorY - options.lineHeight * 0.8

      for (const word of line) {
        const font = this.fontFor(word)
        const width = font.widthOfTextAtSize(word.text, options.size)
        const wordColor = word.link ? LINK_COLOR : color
        this.page.drawText(word.text, {
          x,
          y,
          size: options.size,
          font,
          color: wordColor,
        })
        if (word.link) {
          this.page.drawLine({
            start: { x, y: y - 1 },
            end: { x: x + width, y: y - 1 },
            thickness: 0.5,
            color: LINK_COLOR,
          })
          addLinkAnnotation(
            this.pdfDoc,
            this.page,
            x,
            y - 2,
            width,
            options.size + 2,
            word.link
          )
        }
        x += width + spaceWidth
      }

      this.cursorY -= options.lineHeight
      line = []
      lineWidth = 0
    }

    for (const word of words) {
      const font = this.fontFor(word)
      const wordWidth = font.widthOfTextAtSize(word.text, options.size)
      const additional = (line.length > 0 ? spaceWidth : 0) + wordWidth
      if (lineWidth + additional > maxWidth && line.length > 0) {
        flushLine()
      }
      line.push(word)
      lineWidth += (line.length > 1 ? spaceWidth : 0) + wordWidth
    }
    flushLine()
  }

  private writeHeading(level: number, runs: InlineRun[]): void {
    const sizes: Record<number, number> = {
      1: 22,
      2: 18,
      3: 15,
      4: 13,
      5: 12,
      6: 11,
    }
    const size = sizes[level] ?? 12
    this.cursorY -= 6
    this.writeWrappedRuns(
      runs.map((run) => ({ ...run, bold: true })),
      { size, lineHeight: size * 1.3 }
    )
    this.cursorY -= 4
  }

  private writeParagraph(runs: InlineRun[]): void {
    this.writeWrappedRuns(runs, { size: 11, lineHeight: 15 })
    this.cursorY -= 6
  }

  private writeListItem(
    ordered: boolean,
    index: number,
    depth: number,
    runs: InlineRun[]
  ): void {
    const indent = 18 + depth * 16
    const marker = ordered ? `${index}.` : "•"
    this.ensureSpace(15)
    this.page.drawText(marker, {
      x: MARGIN + indent - 16,
      y: this.cursorY - 12,
      size: 11,
      font: this.fonts.regular,
      color: TEXT_COLOR,
    })
    this.writeWrappedRuns(runs, { size: 11, lineHeight: 15, indent })
    this.cursorY -= 2
  }

  private writeBlockquote(runs: InlineRun[]): void {
    const startY = this.cursorY
    this.writeWrappedRuns(
      runs.map((run) => ({ ...run, italic: true })),
      { size: 11, lineHeight: 15, indent: 16, color: MUTED_COLOR }
    )
    this.page.drawRectangle({
      x: MARGIN + 4,
      y: this.cursorY,
      width: 2,
      height: startY - this.cursorY,
      color: RULE_COLOR,
    })
    this.cursorY -= 6
  }

  private writeCode(lines: string[]): void {
    const size = 9.5
    const lineHeight = 13
    for (const line of lines) {
      this.ensureSpace(lineHeight)
      this.page.drawText(line.slice(0, 110), {
        x: MARGIN + 8,
        y: this.cursorY - lineHeight * 0.8,
        size,
        font: this.fonts.mono,
        color: TEXT_COLOR,
      })
      this.cursorY -= lineHeight
    }
    this.cursorY -= 8
  }

  private cellText(cell: TableCell): string {
    return cell.map((run) => run.text).join("")
  }

  private wrapPlainText(
    text: string,
    font: PDFFont,
    size: number,
    maxWidth: number
  ): string[] {
    const words = text.split(/\s+/).filter(Boolean)
    const lines: string[] = []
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
    if (current) lines.push(current)
    return lines.length > 0 ? lines : [""]
  }

  private writeTable(rows: TableCell[][], hasHeaderRow: boolean): void {
    if (rows.length === 0) return
    const columnCount = Math.max(...rows.map((row) => row.length))
    if (columnCount === 0) return

    const columnWidth = CONTENT_WIDTH / columnCount
    const size = 9.5
    const lineHeight = 12
    const cellPadding = 4

    const drawRow = (row: TableCell[], isHeader: boolean): void => {
      const font = isHeader ? this.fonts.bold : this.fonts.regular
      const wrappedCells = row.map((cell) =>
        this.wrapPlainText(
          this.cellText(cell),
          font,
          size,
          columnWidth - cellPadding * 2
        )
      )
      const rowLineCount = Math.max(
        ...wrappedCells.map((lines) => lines.length)
      )
      const rowHeight = rowLineCount * lineHeight + cellPadding * 2

      if (isHeader) {
        this.page.drawRectangle({
          x: MARGIN,
          y: this.cursorY - rowHeight,
          width: CONTENT_WIDTH,
          height: rowHeight,
          color: rgb(0.93, 0.93, 0.93),
        })
      }

      wrappedCells.forEach((lines, columnIndex) => {
        const x = MARGIN + columnIndex * columnWidth + cellPadding
        lines.forEach((line, lineIndex) => {
          this.page.drawText(line, {
            x,
            y: this.cursorY - cellPadding - lineHeight * (lineIndex + 0.8),
            size,
            font,
            color: TEXT_COLOR,
          })
        })
      })

      this.page.drawRectangle({
        x: MARGIN,
        y: this.cursorY - rowHeight,
        width: CONTENT_WIDTH,
        height: rowHeight,
        borderColor: RULE_COLOR,
        borderWidth: 0.5,
      })

      this.cursorY -= rowHeight
    }

    const rowHeightOf = (row: TableCell[], isHeader: boolean): number => {
      const font = isHeader ? this.fonts.bold : this.fonts.regular
      const rowLineCount = Math.max(
        ...row.map(
          (cell) =>
            this.wrapPlainText(
              this.cellText(cell),
              font,
              size,
              columnWidth - cellPadding * 2
            ).length
        )
      )
      return rowLineCount * lineHeight + cellPadding * 2
    }

    const header = hasHeaderRow ? rows[0] : null
    const bodyRows = hasHeaderRow ? rows.slice(1) : rows

    if (header) {
      this.ensureSpace(rowHeightOf(header, true))
      drawRow(header, true)
    }

    for (const row of bodyRows) {
      const rowHeight = rowHeightOf(row, false)
      const beforeY = this.cursorY
      this.ensureSpace(rowHeight)
      if (header && this.cursorY !== beforeY) {
        this.ensureSpace(rowHeightOf(header, true))
        drawRow(header, true)
      }
      drawRow(row, false)
    }

    this.cursorY -= 8
  }

  private async writeImage(dataUrl: string): Promise<void> {
    try {
      const response = await fetch(dataUrl)
      const bytes = new Uint8Array(await response.arrayBuffer())
      const isPng = dataUrl.startsWith("data:image/png")
      const image = isPng
        ? await this.pdfDoc.embedPng(bytes)
        : await this.pdfDoc.embedJpg(bytes)

      const maxWidth = CONTENT_WIDTH
      const maxHeight = 260
      const scale = Math.min(
        maxWidth / image.width,
        maxHeight / image.height,
        1
      )
      const width = image.width * scale
      const height = image.height * scale

      this.ensureSpace(height)
      this.page.drawImage(image, {
        x: MARGIN,
        y: this.cursorY - height,
        width,
        height,
      })
      this.cursorY -= height + 8
    } catch {
      // Skip images that cannot be decoded rather than failing the whole document.
    }
  }

  async writeBlocks(blocks: Block[]): Promise<void> {
    for (const block of blocks) {
      switch (block.type) {
        case "heading":
          this.writeHeading(block.level, block.runs)
          break
        case "paragraph":
          this.writeParagraph(block.runs)
          break
        case "listItem":
          this.writeListItem(
            block.ordered,
            block.index,
            block.depth,
            block.runs
          )
          break
        case "blockquote":
          this.writeBlockquote(block.runs)
          break
        case "code":
          this.writeCode(block.lines)
          break
        case "table":
          this.writeTable(block.rows, block.hasHeaderRow)
          break
        case "image":
          await this.writeImage(block.dataUrl)
          break
      }
    }
  }

  async save(): Promise<Uint8Array> {
    return this.pdfDoc.save()
  }
}
