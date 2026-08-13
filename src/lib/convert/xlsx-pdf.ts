import type { ConversionResult } from "./blocks"
import { renderBlocksToPdf } from "./document-pdf"
import { convertSheetToBlocks, type LoadedWorkbook } from "./xlsx-to-blocks"

export { XlsxConversionError, loadXlsxWorkbook } from "./xlsx-to-blocks"
export type { LoadedWorkbook } from "./xlsx-to-blocks"

export async function convertXlsxSheetToPdf(
  loaded: LoadedWorkbook,
  sheetName: string,
  fileName: string
): Promise<ConversionResult> {
  const { blocks, warnings } = convertSheetToBlocks(
    loaded.workbook,
    sheetName,
    fileName
  )
  return { bytes: await renderBlocksToPdf(blocks), warnings }
}
