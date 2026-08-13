import type {
  ExtractedBlock,
  ExtractedDocument,
  ExtractedRun,
} from "../extract/types"

const SAFE_LINK_PROTOCOL = /^(https?:|mailto:)/i

function escapeMarkdown(text: string): string {
  return text.replace(/[\\`*_{}[\]()#+\-.!>|~]/g, (match) => `\\${match}`)
}

function runToMarkdown(run: ExtractedRun): string {
  let text = escapeMarkdown(run.text)
  if (run.bold) text = `**${text}**`
  if (run.italic) text = `_${text}_`
  if (run.link && SAFE_LINK_PROTOCOL.test(run.link)) {
    text = `[${text}](${run.link})`
  }
  return text
}

function blockToMarkdown(block: ExtractedBlock): string {
  const inline = block.runs.map(runToMarkdown).join("")
  if (block.type === "heading") {
    return `${"#".repeat(block.level)} ${inline}`
  }
  if (block.type === "listItem") {
    return `- ${inline}`
  }
  return inline
}

/**
 * Writes UTF-8 CommonMark-style Markdown, preserving source page
 * boundaries with an `<!-- Page N -->` marker before each page's content.
 * Fenced code and tables are never emitted, since this extraction layer
 * does not attempt confident code-block or table detection from PDF text.
 */
export function writeMarkdown(extracted: ExtractedDocument): string {
  const parts: string[] = []

  for (const page of extracted.pages) {
    parts.push(`<!-- Page ${page.pageNumber} -->`)
    for (const block of page.blocks) {
      parts.push(blockToMarkdown(block))
    }
  }

  return parts.join("\n\n") + "\n"
}
