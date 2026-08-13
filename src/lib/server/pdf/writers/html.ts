import type {
  ExtractedBlock,
  ExtractedDocument,
  ExtractedRun,
} from "../extract/types"

const SAFE_LINK_PROTOCOL = /^(https?:|mailto:)/i

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function runToHtml(run: ExtractedRun): string {
  let html = escapeHtml(run.text)
  if (run.bold) html = `<strong>${html}</strong>`
  if (run.italic) html = `<em>${html}</em>`
  if (run.link && SAFE_LINK_PROTOCOL.test(run.link)) {
    html = `<a href="${escapeHtml(run.link)}">${html}</a>`
  }
  return html
}

function blockToHtml(block: ExtractedBlock): string {
  const inner = block.runs.map(runToHtml).join("")
  if (block.type === "heading") {
    const tag = `h${block.level}`
    return `<${tag}>${inner}</${tag}>`
  }
  if (block.type === "listItem") {
    return `<li>${inner}</li>`
  }
  return `<p>${inner}</p>`
}

function pageToHtml(page: ExtractedDocument["pages"][number]): string {
  const sections: string[] = []
  let listBuffer: string[] = []

  const flushList = () => {
    if (listBuffer.length > 0) {
      sections.push(`<ul>${listBuffer.join("")}</ul>`)
      listBuffer = []
    }
  }

  for (const block of page.blocks) {
    if (block.type === "listItem") {
      listBuffer.push(blockToHtml(block))
    } else {
      flushList()
      sections.push(blockToHtml(block))
    }
  }
  flushList()

  return `<section class="pdf-page" aria-label="Page ${page.pageNumber}">\n${sections.join("\n")}\n</section>`
}

/**
 * Writes a self-contained, sanitized HTML document with no scripts, event
 * handlers, iframes, or remote assets. Links are included only when the
 * source PDF's annotation validated as an http(s)/mailto URL.
 */
export function writeHtml(extracted: ExtractedDocument): string {
  const body = extracted.pages.map(pageToHtml).join("\n<hr />\n")

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Converted document</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; line-height: 1.5; color: #1a1a1a; }
  h1, h2, h3 { line-height: 1.25; }
  .pdf-page { margin-bottom: 2rem; }
  hr { border: none; border-top: 1px solid #ddd; margin: 2rem 0; }
  footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #ddd; font-size: 0.85rem; color: #666; }
</style>
</head>
<body>
${body}
<footer>
  Converted with best-effort structured text extraction. Layout, fonts,
  forms, annotations, and complex tables from the source PDF are not
  preserved; this is not an exact reproduction of the original document.
</footer>
</body>
</html>
`
}
