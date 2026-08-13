export type InlineRun = {
  text: string
  bold?: boolean
  italic?: boolean
  code?: boolean
  link?: string
}

export type TableCell = InlineRun[]

export type Block =
  | { type: "heading"; level: 1 | 2 | 3 | 4 | 5 | 6; runs: InlineRun[] }
  | { type: "paragraph"; runs: InlineRun[] }
  | {
      type: "listItem"
      ordered: boolean
      index: number
      depth: number
      runs: InlineRun[]
    }
  | { type: "code"; lines: string[] }
  | { type: "blockquote"; runs: InlineRun[] }
  | { type: "table"; rows: TableCell[][]; hasHeaderRow: boolean }
  | { type: "image"; dataUrl: string; alt?: string }

export type ConversionResult = {
  bytes: Uint8Array
  warnings: string[]
}
