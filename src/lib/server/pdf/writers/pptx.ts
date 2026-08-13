import PptxGenJS from "pptxgenjs"

import type { ExtractedBlock, ExtractedDocument } from "../extract/types"

function blockToText(
  block: ExtractedBlock
): { text: string; options: object }[] {
  return block.runs.map((run) => ({
    text: run.text,
    options: {
      bold: run.bold ?? block.type === "heading",
      italic: run.italic,
      hyperlink: run.link ? { url: run.link } : undefined,
      breakLine: true,
    },
  }))
}

/**
 * Writes a best-effort .pptx with one slide per source PDF page and
 * extracted text placed in a single readable text block. Does not
 * reproduce the source page layout, fonts, charts, animations,
 * transitions, embedded media, or form fields.
 */
export async function writePptx(
  extracted: ExtractedDocument
): Promise<Uint8Array> {
  const pres = new PptxGenJS()
  pres.defineLayout({ name: "A4", width: 10, height: 7.5 })
  pres.layout = "A4"

  for (const page of extracted.pages) {
    const slide = pres.addSlide()
    const textRuns = page.blocks.flatMap((block) => {
      const runs = blockToText(block)
      const size = block.type === "heading" ? 20 : 14
      return runs.map((run) => ({
        ...run,
        options: { ...run.options, fontSize: size },
      }))
    })

    if (textRuns.length > 0) {
      slide.addText(textRuns, {
        x: 0.4,
        y: 0.3,
        w: 9.2,
        h: 6.9,
        fontSize: 14,
        valign: "top",
        autoFit: true,
      })
    }
  }

  const buffer = await pres.write({ outputType: "nodebuffer" })
  return buffer as Uint8Array
}
