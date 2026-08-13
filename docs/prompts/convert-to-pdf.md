# Build the Convert to PDF Tool

## Goal

Implement a browser-first `/convert-to-pdf` tool that lets a visitor convert JPG/JPEG images, HTML, Markdown, Word (`.docx`), Excel (`.xlsx`), and PowerPoint (`.pptx`) files to a downloadable PDF without uploading or storing the source document.

The portfolio project must remain a single Next.js application deployed on Vercel: do not add a separate backend, database, object storage, queue, worker, account system, or payment system.

## Context

- This is a Next.js 16 App Router project using TypeScript, Tailwind CSS, shadcn/ui, `react-dropzone`, `pdf-lib`, `pdfjs-dist`, Zod, and Lucide React.
- Existing client-side PDF workflows are implemented at `src/app/merge-pdf/page.tsx`, `src/components/pdf/merge-pdf-workspace.tsx`, `src/lib/pdf/merge.ts`, and `src/lib/validation/pdf-file.ts`. Preserve their approach to validation, status states, accessible controls, and browser downloads where it applies.
- `docs/plan.md` establishes a browser-first Vercel portfolio scope. This feature intentionally expands the conversion category, but it must stay within that scope.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before editing implementation code.

## Requirements

- Add an indexable `/convert-to-pdf` App Router route with accurate metadata, one clear H1, concise explanatory copy, and the statement that files are processed locally in the browser and are not uploaded.
- Create one focused client-side conversion workspace with a visible format selector or clearly grouped inputs for:
  - JPG/JPEG images
  - HTML files (`.html`, `.htm`)
  - Markdown files (`.md`, `.markdown`)
  - Word documents (`.docx`)
  - Excel workbooks (`.xlsx`)
  - PowerPoint presentations (`.pptx`)
- Use drag-and-drop and a file picker. Configure accepted file types per selected conversion type and validate MIME type, extension, empty files, and a documented client-side size limit before conversion. Do not trust the filename extension alone.
- Process everything in a Client Component or client-only helper. Do not create API routes, Server Actions, Route Handlers, remote conversion calls, uploads, or persistent storage.
- Dynamically import file-type-specific parsers/renderers so the landing page and unrelated PDF tools do not download Office or document-conversion code.
- Generate the output using `pdf-lib` and download it as `<original-name>.pdf`. Use `Blob`, `URL.createObjectURL`, a temporary anchor, and `URL.revokeObjectURL` safely.
- Represent idle, ready, processing, success, and error states; prevent duplicate conversions while processing; keep the selected file after an error; and announce status changes through an accessible live region.
- Treat output fidelity honestly. The tool must describe DOCX, XLSX, and PPTX conversion as a best-effort browser rendering, not as an exact Microsoft Office or Adobe-compatible conversion.

### Format-specific behavior

- **JPG/JPEG:** Support one or more images. Preserve input order, create one PDF page per image, scale each image proportionally within a selected page size, and retain orientation without cropping. Add an accessible order control for multi-image conversion; drag sorting may be added but cannot be the only ordering mechanism.
- **HTML:** Parse a standalone local HTML file in a sandboxed, non-executing manner. Do not run scripts, event handlers, remote assets, iframes, or embedded active content. Convert a documented, safe subset of semantic HTML and inline styling to PDF. Unsupported CSS must degrade safely and visibly rather than being silently misrepresented as pixel-perfect output.
- **Markdown:** Parse CommonMark-style Markdown locally into safe document blocks. Support headings, paragraphs, lists, links, code blocks, block quotes, tables when practical, and images only when they are embedded as data URLs. Never fetch remote image URLs. Render a readable paginated PDF with headings, margins, line wrapping, and page breaks.
- **DOCX:** Parse a `.docx` locally with a browser-compatible library selected after checking its license and browser support. Convert semantic content—paragraphs, headings, lists, tables, links, and locally embedded images where supported—into the PDF layout pipeline. Password-protected, malformed, macro-enabled, or unsupported Office documents must show a clear error. Do not claim preservation of Word’s page layout, tracked changes, fields, charts, SmartArt, headers/footers, or advanced formatting.
- **XLSX:** Parse an `.xlsx` locally with a browser-compatible library selected after checking its license and browser support. Let the user choose a worksheet when multiple sheets are present. Render cell values as readable tables with repeated headers and sensible page breaks. Clearly state that formulas are represented by their cached/displayed values when available and that charts, pivot tables, macros, external connections, and full Excel formatting are out of scope.
- **PPTX:** Parse a `.pptx` locally only if a maintained, browser-compatible parser with an acceptable license can read its contents. Render supported slide text, basic shapes, and embedded images one slide per PDF page. Clearly reject files or elements that cannot be rendered. Do not attempt to execute macros, external media, animations, transitions, SmartArt, charts, or embedded objects, and do not claim slide-perfect fidelity.

## Implementation guidance

- Before choosing libraries, verify their maintenance state, browser compatibility, licensing, bundle size, and whether they parse untrusted input safely. Add only the narrow dependencies needed for the supported formats; do not add a server-side Office suite, headless browser, WASM office runtime, or a conversion SaaS.
- Use `pdf-lib` as the only PDF writer. Build a small, typed, client-only document-layout layer instead of allowing each format converter to write arbitrary PDF code. It should own page size, margins, font selection, text wrapping, page breaks, headers/footers if added, and safe image placement.
- Keep format parsing and conversion helpers separate under `src/lib/` (for example, a `src/lib/convert/` directory). Keep UI state and browser interactions in `src/components/pdf/`.
- Use a typed converter registry for labels, accepted MIME types/extensions, multi-file support, parser loader, and user-facing fidelity limitations. Add a `convert-to-pdf` entry to `src/config/tools.ts` only if that configuration is actively used.
- Use only embedded standard fonts or a bundled font with a confirmed redistribution license. Never fetch a font at conversion time.
- Sanitize all HTML/Markdown-derived content before layout. Do not use raw `innerHTML` for rendering untrusted documents. Keep URLs as inert, validated text or safe PDF links.
- Limit page/image dimensions, total input size, worksheet range size, slide count, text length, and output page count to avoid browser-memory crashes. Surface a specific limit error and suggest splitting the source file.
- Keep uploaded file names out of logs. Do not add analytics or transmit document content.
- If a practical browser-only PPTX parser cannot meet the stated requirements after investigation, stop implementation and report the evidence rather than substituting server-side conversion or claiming unsupported PPTX conversion works.

## Non-goals

- Pixel-perfect conversion of Word, Excel, PowerPoint, HTML/CSS, or Markdown documents.
- Legacy Office formats (`.doc`, `.xls`, `.ppt`), OpenDocument formats, PDFs as inputs, RTF, EPUB, or image formats other than JPG/JPEG.
- OCR, compression, PDF repair, editing existing PDFs, HTML screenshots, remote assets, remote fonts, or JavaScript execution from uploaded HTML.
- API routes, Server Actions, Vercel Functions, third-party conversion APIs, queues, workers, databases, object storage, user accounts, history, billing, or payments.
- Installing a broad editor suite, headless browser, or native binary runtime to convert Office files.

## Acceptance criteria

- [ ] `/convert-to-pdf` presents an accessible format selector and a matching file picker/drop zone for all six requested input types.
- [ ] Each accepted source file is converted locally and downloads as a PDF without a network request containing its contents.
- [ ] JPG/JPEG conversion supports multiple files, preserves their explicit order, and creates one correctly oriented PDF page per image.
- [ ] HTML and Markdown conversion never executes user-supplied code or fetches remote assets.
- [ ] DOCX and XLSX conversions provide the documented best-effort semantic output and clear limitations; malformed, protected, oversized, or unsupported files fail with useful errors.
- [ ] PPTX conversion is implemented only with a verified browser-compatible parser; otherwise the implementation is halted and the limitation is documented rather than bypassing the project boundary.
- [ ] Large conversion libraries are loaded only after the user selects the corresponding format or file.
- [ ] The page remains keyboard-operable, has visible focus states and labelled controls, and gives clear processing/success/error feedback.
- [ ] Existing merge and split routes continue to work unchanged.

## Validation

- Run `npm run typecheck`.
- Run `npm run lint`.
- Run `npm run format:check`.
- Run `npm run build`.
- Manually test a single JPEG and a multi-JPEG conversion, including keyboard reordering.
- Manually test a safe HTML fixture containing headings, tables, inline styles, a script tag, an external image URL, and an event handler; verify active/external content is not executed or fetched.
- Manually test Markdown, DOCX, XLSX (including multiple sheets), and PPTX fixtures containing both supported and unsupported content. Confirm output quality is readable and limitation/error messages are accurate.
- In browser developer tools, confirm no source-file contents are sent over the network and generated object URLs are revoked after download.
