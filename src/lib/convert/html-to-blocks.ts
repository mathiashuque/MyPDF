import DOMPurify from "dompurify"

import type { Block, InlineRun, TableCell } from "./blocks"

const ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "a",
  "ul",
  "ol",
  "li",
  "blockquote",
  "pre",
  "code",
  "table",
  "thead",
  "tbody",
  "tr",
  "td",
  "th",
  "img",
  "span",
  "div",
]

const ALLOWED_ATTR = ["href", "src", "style"]

const SAFE_LINK_PROTOCOL = /^(https?:|mailto:)/i

function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    WHOLE_DOCUMENT: false,
  })
}

function parseInlineStyle(style: string | null): {
  bold: boolean
  italic: boolean
} {
  if (!style) return { bold: false, italic: false }
  const normalized = style.toLowerCase()
  return {
    bold: /font-weight\s*:\s*(bold|[6-9]00)/.test(normalized),
    italic: /font-style\s*:\s*italic/.test(normalized),
  }
}

type InlineContext = {
  bold: boolean
  italic: boolean
  code: boolean
  link?: string
}

function collectInlineRuns(
  node: Node,
  context: InlineContext,
  warnings: Set<string>
): InlineRun[] {
  const runs: InlineRun[] = []

  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent ?? ""
      if (text.trim().length > 0 || text.includes(" ")) {
        runs.push({ text, ...context })
      }
      continue
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue

    const element = child as Element
    const tag = element.tagName.toLowerCase()
    const style = parseInlineStyle(element.getAttribute("style"))
    const nextContext: InlineContext = {
      bold: context.bold || tag === "strong" || tag === "b" || style.bold,
      italic: context.italic || tag === "em" || tag === "i" || style.italic,
      code: context.code || tag === "code",
      link: context.link,
    }

    if (tag === "a") {
      const href = element.getAttribute("href")
      if (href && SAFE_LINK_PROTOCOL.test(href)) {
        nextContext.link = href
      } else if (href) {
        warnings.add("unsafe-link")
      }
    }

    if (tag === "br") {
      runs.push({ text: "\n", ...context })
      continue
    }

    runs.push(...collectInlineRuns(element, nextContext, warnings))
  }

  return runs
}

function extractDataImage(
  element: Element,
  warnings: Set<string>
): Block | null {
  const src = element.getAttribute("src")
  if (!src) return null
  if (!src.startsWith("data:image/")) {
    warnings.add("remote-image")
    return null
  }
  return {
    type: "image",
    dataUrl: src,
    alt: element.getAttribute("alt") ?? undefined,
  }
}

function extractTable(tableElement: Element): Block {
  const rows: TableCell[][] = []
  const rowElements = tableElement.querySelectorAll("tr")
  let hasHeaderRow = false

  rowElements.forEach((rowElement, rowIndex) => {
    const cells: TableCell[] = []
    const cellElements = rowElement.querySelectorAll("th, td")
    if (rowIndex === 0 && rowElement.querySelector("th")) {
      hasHeaderRow = true
    }
    cellElements.forEach((cellElement) => {
      cells.push([{ text: cellElement.textContent?.trim() ?? "" }])
    })
    if (cells.length > 0) rows.push(cells)
  })

  return { type: "table", rows, hasHeaderRow }
}

function walkBlocks(
  root: Element,
  blocks: Block[],
  warnings: Set<string>,
  listDepth = 0
): void {
  for (const child of Array.from(root.children)) {
    const tag = child.tagName.toLowerCase()

    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag[1]) as 1 | 2 | 3 | 4 | 5 | 6
      blocks.push({
        type: "heading",
        level,
        runs: collectInlineRuns(
          child,
          { bold: false, italic: false, code: false },
          warnings
        ),
      })
      continue
    }

    if (tag === "p" || tag === "div" || tag === "span") {
      const runs = collectInlineRuns(
        child,
        { bold: false, italic: false, code: false },
        warnings
      )
      if (runs.some((run) => run.text.trim().length > 0)) {
        blocks.push({ type: "paragraph", runs })
      }
      continue
    }

    if (tag === "blockquote") {
      blocks.push({
        type: "blockquote",
        runs: collectInlineRuns(
          child,
          { bold: false, italic: false, code: false },
          warnings
        ),
      })
      continue
    }

    if (tag === "pre") {
      const text = child.textContent ?? ""
      blocks.push({ type: "code", lines: text.split("\n") })
      continue
    }

    if (tag === "ul" || tag === "ol") {
      const ordered = tag === "ol"
      let index = 1
      for (const item of Array.from(child.children)) {
        if (item.tagName.toLowerCase() !== "li") continue
        blocks.push({
          type: "listItem",
          ordered,
          index,
          depth: listDepth,
          runs: collectInlineRuns(
            item,
            { bold: false, italic: false, code: false },
            warnings
          ),
        })
        index += 1
        const nestedList = item.querySelector(":scope > ul, :scope > ol")
        if (nestedList) {
          walkBlocks(item, blocks, warnings, listDepth + 1)
        }
      }
      continue
    }

    if (tag === "table") {
      blocks.push(extractTable(child))
      continue
    }

    if (tag === "img") {
      const imageBlock = extractDataImage(child, warnings)
      if (imageBlock) blocks.push(imageBlock)
      continue
    }

    warnings.add(`unsupported-tag:${tag}`)
  }
}

export type HtmlParseResult = {
  blocks: Block[]
  warnings: string[]
}

/**
 * Parses a standalone HTML document into safe layout blocks. The input is
 * sanitized before parsing and the parsed document is never attached to the
 * live DOM, so scripts, event handlers, and remote resources never execute
 * or load.
 */
export function parseHtmlToBlocks(html: string): HtmlParseResult {
  const sanitized = sanitizeHtml(html)
  const parser = new DOMParser()
  const doc = parser.parseFromString(sanitized, "text/html")

  const blocks: Block[] = []
  const warningSet = new Set<string>()
  walkBlocks(doc.body, blocks, warningSet)

  const warnings: string[] = []
  if (warningSet.has("remote-image")) {
    warnings.push(
      "Remote images were skipped; only images embedded as data URLs are supported."
    )
  }
  if (warningSet.has("unsafe-link")) {
    warnings.push(
      "Links using an unsupported protocol were kept as plain text."
    )
  }
  const unsupportedTags = [...warningSet]
    .filter((entry) => entry.startsWith("unsupported-tag:"))
    .map((entry) => entry.split(":")[1])
  if (unsupportedTags.length > 0) {
    warnings.push(
      `Unsupported elements were skipped: ${[...new Set(unsupportedTags)].join(", ")}.`
    )
  }

  return { blocks, warnings }
}
