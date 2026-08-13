import { marked, type Token, type Tokens } from "marked"

import type { Block, InlineRun, TableCell } from "./blocks"

type InlineContext = {
  bold: boolean
  italic: boolean
  code: boolean
  link?: string
}

function collectInlineRuns(
  tokens: Token[],
  context: InlineContext,
  warnings: Set<string>
): InlineRun[] {
  const runs: InlineRun[] = []

  for (const token of tokens) {
    switch (token.type) {
      case "text":
      case "escape":
        runs.push({ text: (token as Tokens.Text).text, ...context })
        break
      case "strong":
        runs.push(
          ...collectInlineRuns(
            (token as Tokens.Strong).tokens,
            { ...context, bold: true },
            warnings
          )
        )
        break
      case "em":
        runs.push(
          ...collectInlineRuns(
            (token as Tokens.Em).tokens,
            { ...context, italic: true },
            warnings
          )
        )
        break
      case "codespan":
        runs.push({
          text: (token as Tokens.Codespan).text,
          ...context,
          code: true,
        })
        break
      case "link": {
        const linkToken = token as Tokens.Link
        if (/^(https?:|mailto:)/i.test(linkToken.href)) {
          runs.push(
            ...collectInlineRuns(
              linkToken.tokens,
              { ...context, link: linkToken.href },
              warnings
            )
          )
        } else {
          runs.push(...collectInlineRuns(linkToken.tokens, context, warnings))
        }
        break
      }
      case "br":
        runs.push({ text: "\n", ...context })
        break
      case "image":
        warnings.add("inline-image")
        break
      default:
        if ("tokens" in token && Array.isArray(token.tokens)) {
          runs.push(...collectInlineRuns(token.tokens, context, warnings))
        } else if ("text" in token && typeof token.text === "string") {
          runs.push({ text: token.text, ...context })
        }
    }
  }

  return runs
}

function tableCellRuns(cell: Tokens.TableCell): TableCell {
  return collectInlineRuns(
    cell.tokens,
    { bold: false, italic: false, code: false },
    new Set()
  )
}

function walkTokens(
  tokens: Token[],
  blocks: Block[],
  warnings: Set<string>,
  depth = 0
): void {
  for (const token of tokens) {
    switch (token.type) {
      case "heading": {
        const heading = token as Tokens.Heading
        blocks.push({
          type: "heading",
          level: Math.min(6, Math.max(1, heading.depth)) as
            1 | 2 | 3 | 4 | 5 | 6,
          runs: collectInlineRuns(
            heading.tokens,
            { bold: false, italic: false, code: false },
            warnings
          ),
        })
        break
      }
      case "paragraph": {
        const paragraph = token as Tokens.Paragraph
        if (
          paragraph.tokens.length === 1 &&
          paragraph.tokens[0].type === "image"
        ) {
          const image = paragraph.tokens[0] as Tokens.Image
          if (image.href.startsWith("data:image/")) {
            blocks.push({
              type: "image",
              dataUrl: image.href,
              alt: image.text,
            })
          } else {
            warnings.add("inline-image")
          }
          break
        }
        const runs = collectInlineRuns(
          paragraph.tokens,
          { bold: false, italic: false, code: false },
          warnings
        )
        if (runs.length > 0) {
          blocks.push({ type: "paragraph", runs })
        }
        break
      }
      case "blockquote": {
        const blockquote = token as Tokens.Blockquote
        const innerRuns: InlineRun[] = []
        for (const inner of blockquote.tokens) {
          if (inner.type === "paragraph") {
            innerRuns.push(
              ...collectInlineRuns(
                (inner as Tokens.Paragraph).tokens,
                { bold: false, italic: false, code: false },
                warnings
              )
            )
          }
        }
        blocks.push({ type: "blockquote", runs: innerRuns })
        break
      }
      case "code": {
        const code = token as Tokens.Code
        blocks.push({ type: "code", lines: code.text.split("\n") })
        break
      }
      case "list": {
        const list = token as Tokens.List
        list.items.forEach((item, index) => {
          const inlineTokens = item.tokens
            .filter((t): t is Tokens.Text => t.type === "text")
            .flatMap(
              (t) => t.tokens ?? [{ type: "text", raw: t.text, text: t.text }]
            )
          blocks.push({
            type: "listItem",
            ordered: list.ordered === true,
            index: index + 1,
            depth,
            runs: collectInlineRuns(
              inlineTokens,
              { bold: false, italic: false, code: false },
              warnings
            ),
          })
          const nested = item.tokens.filter((t) => t.type === "list")
          if (nested.length > 0) {
            walkTokens(nested, blocks, warnings, depth + 1)
          }
        })
        break
      }
      case "table": {
        const table = token as Tokens.Table
        const rows: TableCell[][] = [
          table.header.map(tableCellRuns),
          ...table.rows.map((row) => row.map(tableCellRuns)),
        ]
        blocks.push({ type: "table", rows, hasHeaderRow: true })
        break
      }
      case "space":
      case "hr":
        break
      default:
        warnings.add(`unsupported-token:${token.type}`)
    }
  }
}

export type MarkdownParseResult = {
  blocks: Block[]
  warnings: string[]
}

/**
 * Parses CommonMark-style Markdown into safe layout blocks. Remote image
 * URLs are never fetched; only data-URL images are supported, and any
 * other image reference is dropped with a warning.
 */
export function parseMarkdownToBlocks(markdown: string): MarkdownParseResult {
  const tokens = marked.lexer(markdown)
  const blocks: Block[] = []
  const warningSet = new Set<string>()

  walkTokens(tokens, blocks, warningSet)

  const warnings: string[] = []
  if (warningSet.has("inline-image")) {
    warnings.push(
      "Images were skipped; only images embedded as data URLs are supported."
    )
  }
  const unsupported = [...warningSet].filter((entry) =>
    entry.startsWith("unsupported-token:")
  )
  if (unsupported.length > 0) {
    warnings.push("Some Markdown elements were not supported and were skipped.")
  }

  return { blocks, warnings }
}
