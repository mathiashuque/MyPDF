import ExcelJS from "exceljs"

import type { ExtractedDocument } from "../extract/types"

function blockText(
  block: ExtractedDocument["pages"][number]["blocks"][number]
): string {
  return block.runs.map((run) => run.text).join("")
}

/**
 * Writes a best-effort .xlsx with one worksheet per source PDF page. No
 * table structure is inferred from PDF text layout — this tool does not
 * attempt confident table detection, so each extracted block becomes one
 * row of text in a single column. Does not preserve charts, calculations,
 * pivot tables, forms, or visual layout.
 */
export async function writeXlsx(
  extracted: ExtractedDocument
): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook()

  extracted.pages.forEach((page, index) => {
    const sheet = workbook.addWorksheet(`Page ${index + 1}`)
    sheet.getColumn(1).width = 100

    for (const block of page.blocks) {
      const row = sheet.addRow([blockText(block)])
      const cell = row.getCell(1)
      cell.alignment = { wrapText: true, vertical: "top" }
      if (block.type === "heading") {
        cell.font = { bold: true, size: block.level === 1 ? 14 : 12 }
      } else if (block.type === "listItem") {
        cell.value = `• ${blockText(block)}`
      }
    }
  })

  const buffer = await workbook.xlsx.writeBuffer()
  return new Uint8Array(buffer)
}
