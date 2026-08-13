import {
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx"

import type { ExtractedDocument, ExtractedRun } from "../extract/types"

const HEADING_LEVELS = [
  HeadingLevel.HEADING_1,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
] as const

function runToDocxChild(run: ExtractedRun): TextRun | ExternalHyperlink {
  const textRun = new TextRun({
    text: run.text,
    bold: run.bold,
    italics: run.italic,
  })
  if (run.link) {
    return new ExternalHyperlink({ link: run.link, children: [textRun] })
  }
  return textRun
}

/**
 * Writes a best-effort, editable .docx from the extracted intermediate
 * representation. Preserves source page breaks; does not attempt to
 * reproduce the source PDF's typography, absolute positioning,
 * annotations, forms, or vector artwork.
 */
export async function writeDocx(
  extracted: ExtractedDocument
): Promise<Uint8Array> {
  const paragraphs: Paragraph[] = []

  extracted.pages.forEach((page, pageIndex) => {
    page.blocks.forEach((block, blockIndex) => {
      const children = block.runs.map(runToDocxChild)
      const pageBreakBefore = pageIndex > 0 && blockIndex === 0

      if (block.type === "heading") {
        paragraphs.push(
          new Paragraph({
            heading: HEADING_LEVELS[block.level - 1],
            children,
            pageBreakBefore,
          })
        )
      } else if (block.type === "listItem") {
        paragraphs.push(
          new Paragraph({
            bullet: { level: 0 },
            children,
            pageBreakBefore,
          })
        )
      } else {
        paragraphs.push(new Paragraph({ children, pageBreakBefore }))
      }
    })

    if (page.blocks.length === 0) {
      paragraphs.push(
        new Paragraph({ children: [], pageBreakBefore: pageIndex > 0 })
      )
    }
  })

  const document = new Document({
    sections: [{ children: paragraphs }],
  })

  return Packer.toBuffer(document)
}
