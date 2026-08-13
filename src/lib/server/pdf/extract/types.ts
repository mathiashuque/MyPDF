export type ExtractedRun = {
  text: string
  bold?: boolean
  italic?: boolean
  link?: string
}

export type ExtractedBlock =
  | { type: "heading"; level: 1 | 2 | 3; runs: ExtractedRun[] }
  | { type: "paragraph"; runs: ExtractedRun[] }
  | { type: "listItem"; runs: ExtractedRun[] }

export type ExtractedPage = {
  pageNumber: number
  width: number
  height: number
  blocks: ExtractedBlock[]
}

export type ExtractedDocument = {
  pages: ExtractedPage[]
  pageCount: number
}
