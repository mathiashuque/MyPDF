import ExcelJS from "exceljs"

import type { Block, TableCell } from "./blocks"

export class XlsxConversionError extends Error {
  constructor(
    message: string,
    public readonly fileName: string
  ) {
    super(message)
    this.name = "XlsxConversionError"
  }
}

const MAX_ROWS = 500
const MAX_COLUMNS = 20

export type LoadedWorkbook = {
  workbook: ExcelJS.Workbook
  sheetNames: string[]
}

/**
 * Loads an .xlsx workbook and lists its worksheet names so the caller can
 * present a sheet selector before conversion.
 */
export async function loadXlsxWorkbook(file: File): Promise<LoadedWorkbook> {
  const arrayBuffer = await file.arrayBuffer()
  const workbook = new ExcelJS.Workbook()

  try {
    await workbook.xlsx.load(arrayBuffer)
  } catch {
    throw new XlsxConversionError(
      `"${file.name}" could not be read. It may be password-protected, corrupted, or not a valid .xlsx file.`,
      file.name
    )
  }

  const sheetNames = workbook.worksheets.map((sheet) => sheet.name)
  if (sheetNames.length === 0) {
    throw new XlsxConversionError(
      `"${file.name}" does not contain any worksheets.`,
      file.name
    )
  }

  return { workbook, sheetNames }
}

function cellToText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return ""
  if (value instanceof Date) return value.toLocaleDateString()
  if (typeof value === "object") {
    if ("result" in value) {
      return cellToText((value as { result: ExcelJS.CellValue }).result)
    }
    if ("text" in value) {
      return String((value as { text: unknown }).text)
    }
    if ("richText" in value) {
      return (value as { richText: { text: string }[] }).richText
        .map((run) => run.text)
        .join("")
    }
    if ("error" in value) {
      return `#${String((value as { error: unknown }).error)}`
    }
    return ""
  }
  return String(value)
}

export type XlsxSheetResult = {
  blocks: Block[]
  warnings: string[]
}

/**
 * Renders one worksheet as a table. Formulas are represented by their
 * cached/displayed values; charts, pivot tables, macros, external
 * connections, and full Excel formatting are out of scope.
 */
export function convertSheetToBlocks(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  fileName: string
): XlsxSheetResult {
  const sheet = workbook.getWorksheet(sheetName)
  if (!sheet) {
    throw new XlsxConversionError(
      `Worksheet "${sheetName}" could not be found in "${fileName}".`,
      fileName
    )
  }

  const warnings: string[] = []
  const totalRows = sheet.actualRowCount
  const totalColumns = Math.min(
    sheet.columnCount,
    sheet.actualColumnCount || sheet.columnCount
  )

  const rowLimit = Math.min(totalRows, MAX_ROWS)
  const columnLimit = Math.min(totalColumns || MAX_COLUMNS, MAX_COLUMNS)

  if (totalRows > MAX_ROWS) {
    warnings.push(
      `Only the first ${MAX_ROWS} rows of ${totalRows} were converted.`
    )
  }
  if (totalColumns > MAX_COLUMNS) {
    warnings.push(
      `Only the first ${MAX_COLUMNS} columns of ${totalColumns} were converted.`
    )
  }

  const rows: TableCell[][] = []
  for (let rowNumber = 1; rowNumber <= rowLimit; rowNumber += 1) {
    const row = sheet.getRow(rowNumber)
    const cells: TableCell[] = []
    for (let columnNumber = 1; columnNumber <= columnLimit; columnNumber += 1) {
      const cell = row.getCell(columnNumber)
      cells.push([{ text: cellToText(cell.value) }])
    }
    rows.push(cells)
  }

  if (rows.length === 0) {
    throw new XlsxConversionError(
      `Worksheet "${sheetName}" in "${fileName}" is empty.`,
      fileName
    )
  }

  warnings.push(
    "Formulas are shown as their last calculated values. Charts, pivot tables, macros, external data connections, and cell formatting are not included."
  )

  return {
    blocks: [{ type: "table", rows, hasHeaderRow: true }],
    warnings,
  }
}
