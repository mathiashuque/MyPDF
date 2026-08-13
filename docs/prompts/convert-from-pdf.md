# Build the Convert from PDF Tool

## Goal

After the API refactor in `docs/prompts/refactor-pdf-tools-to-api.md` is complete, implement `/convert-from-pdf`: a PDF-to-file conversion tool with these output choices:

- JPG images
- Word (`.docx`)
- PowerPoint (`.pptx`)
- Excel (`.xlsx`)
- HTML (`.html`)
- Markdown (`.md`)

All document inspection and transformation must run in same-origin Next.js App Router Route Handlers under `src/app/api/`. Keep the application deployable as one Vercel project with no independent backend, persistent storage, queue, worker, account system, or payment system.

## Context

- This is a Next.js 16 App Router project using TypeScript, Tailwind CSS, shadcn/ui, `react-dropzone`, `pdf-lib`, `pdfjs-dist`, `jszip`, Zod, `exceljs`, `mammoth`, `marked`, `dompurify`, and `pptxtojson`.
- The API boundary for PDF tools is specified in `docs/prompts/refactor-pdf-tools-to-api.md`; implement that refactor first. The conversion endpoint must follow the same multipart input validation, in-memory processing, error schema, filename sanitization, `Cache-Control: no-store`, Node.js runtime, and short synchronous request constraints.
- `docs/prompts/convert-to-pdf.md` covers the opposite direction. Reuse shared API/client conventions where appropriate, but do not combine the two tools into one route or generic untyped conversion endpoint.
- `pdfjs-dist` can extract text and basic document structure from PDFs, but it is not an Office-layout reconstruction engine. `pdf-lib` does not render PDF pages into raster images.
- Read `AGENTS.md`, `CLAUDE.md`, the relevant Next.js 16 documentation under `node_modules/next/dist/docs/`, and current Vercel function/runtime guidance before implementation code. Verify package licenses, maintenance status, and Node.js compatibility before adding a DOCX/PPTX writer or any renderer.

## Requirements

- Add an indexable `/convert-from-pdf` route with accurate metadata, a clear H1, concise limitations copy, and a privacy notice that files are sent to the application for short-lived processing and are not stored after the request completes.
- Build a Client Component workspace that accepts exactly one PDF by drag-and-drop or file picker, displays a labelled output-format selector, posts the PDF and selected output format to the same-origin API, handles structured errors, and downloads the binary response.
- Implement one explicit endpoint such as `POST /api/pdf/convert-from`, using `multipart/form-data` with `file` and `format` fields. The Route Handler must use the Node.js runtime and validate the request independently of all client checks.
- Limit the tool to small-to-medium PDFs. Before processing, enforce the shared PDF size limit plus explicit server limits for page count, extracted-text length, image count, output file count, and processing duration. Make every limit visible in a useful user-facing error.
- Reject encrypted/password-protected, malformed, empty, unsupported, or unreadable PDFs with stable actionable errors. Do not try passwords or send the file to another service.
- Keep all source and output bytes in memory for the lifetime of the request. Do not write document artifacts to disk or durable storage, return them through public URLs, or log their contents/names.
- Return one downloadable file for Word, PowerPoint, Excel, HTML, and Markdown. Return a ZIP only when PDF-to-JPG produces more than one image, with sanitized predictable filenames.
- The API must be the authority for format support, input validation, limits, and transformation errors. The browser may provide lightweight early validation but must not parse or convert PDFs.

### Shared extraction model

- Build a typed, server-only PDF extraction layer under `src/lib/server/pdf/` using `pdfjs-dist` or another verified, browser-independent Node.js-compatible parser.
- Produce a normalized intermediate representation containing page boundaries, reading-order text blocks, text styles only when reliably available, links when reliably available, and extracted images only when the parser can safely provide them.
- Preserve page boundaries in the intermediate representation. Do not flatten all text into one document before generating format-specific output.
- Make best-effort reading order explicit: multi-column pages, floating text, forms, footnotes, scanned pages, unusual encodings, and complex tables may not reconstruct correctly. Never describe output as an editable replica of the source PDF.
- Do not add OCR. If a page contains no extractable text, report that the selected text-based output cannot represent it accurately and either omit the page with a visible warning or reject the conversion; choose and document one consistent behavior.

### Format-specific behavior

- **PDF to JPG:** Before implementing, complete a renderer viability spike. Use only a maintained, license-compatible renderer that runs within a Vercel Node.js Route Handler without native binaries, a headless browser, external service, durable filesystem, or separate worker. If no renderer satisfies those conditions, stop and report the evidence; do not substitute Ghostscript, Poppler, LibreOffice, Playwright/Chromium, Canvas native modules, or a conversion SaaS. If viable, render each source page at a documented fixed resolution, honor page rotation, cap page count/pixel dimensions/output bytes, and return one JPG for a one-page PDF or a ZIP of `document-page-1.jpg`, etc. for multi-page PDFs.
- **PDF to Word:** Generate a valid `.docx` with a maintained, license-compatible writer. Map each extracted page into headings/paragraphs/lists/tables only when structural confidence is sufficient, include clear page breaks, and preserve text as editable text. Do not claim preservation of PDF typography, absolute positioning, annotations, forms, comments, signatures, vector artwork, or page-exact layout.
- **PDF to PowerPoint:** Generate a valid `.pptx` with a maintained, license-compatible writer. Create one slide per source PDF page and place extracted text in readable blocks. Include extracted images only when the extraction layer can obtain safe bytes. Do not claim fidelity for the source page layout, fonts, charts, animations, transitions, embedded media, form fields, or vector content.
- **PDF to Excel:** Generate a valid `.xlsx` using `exceljs` or another verified server-compatible writer. Create either a single worksheet with source-page markers or one worksheet per page; choose one and document it. Convert confidently detected tables into cells; otherwise preserve text as rows/paragraph blocks. Never invent table columns, formulas, numeric types, or cell formatting. Do not claim preservation of charts, calculations, pivot tables, forms, or visual layout.
- **PDF to HTML:** Generate a self-contained, sanitized `.html` document containing semantic headings, paragraphs, lists, tables where detected, and links only after URL validation. Embed no scripts, event handlers, iframes, remote stylesheets, remote fonts, or remote assets. Use a small embedded stylesheet for readable presentation and include an honest conversion-limitations note in the generated document metadata or footer.
- **PDF to Markdown:** Generate UTF-8 CommonMark-style `.md` with headings, paragraphs, lists, links, fenced code only when confidently identified, and Markdown tables only when reliable. Preserve page breaks with a consistent marker such as `<!-- Page 2 -->`. Escape Markdown control characters correctly. Do not fabricate headings, table structure, or image descriptions.

## Implementation guidance

- Keep the Route Handler thin. Put parsing, normalized extraction, individual writers, limit checks, filename generation, and error mapping in focused server-only modules. Do not import those modules into Client Components.
- Create a typed format registry with the output MIME type, filename extension, conversion function, capability statement, and limits. Do not use `eval`, dynamic user-controlled imports, or an unbounded format switch.
- Add only the writer packages required for `.docx` and `.pptx` after confirming their npm license, recent maintenance, TypeScript support, and Node.js/Vercel compatibility. `mammoth` reads DOCX and is not a DOCX writer; do not misuse it for PDF-to-Word output. `pptxtojson` reads PPTX and is not a PPTX writer.
- Test the PDF parser against protected/malformed inputs before wiring it to document writers. Avoid returning parser or writer stack traces to users.
- Sanitize every derived filename and set download headers with explicit content type, safe attachment `Content-Disposition`, and `Cache-Control: no-store`.
- Keep UI labels exact: use “best-effort editable text” for Word/PowerPoint/Excel, and “best-effort structured text” for HTML/Markdown. Mention that the user must keep the page open until download begins.
- Add the tool to `src/config/tools.ts` only if the project actively renders its tool configuration. Do not build unrelated navigation, accounts, storage, progress jobs, or conversion history.

## Non-goals

- Pixel-perfect, lossless, or Adobe/Microsoft Office-equivalent conversion.
- OCR, handwriting recognition, table AI, semantic AI enrichment, compression, repair, editing an existing PDF, or processing multiple input PDFs at once.
- Legacy source PDFs with unsupported encryption, password recovery, digital-signature preservation, fillable-form preservation, or embedded JavaScript execution.
- Native conversion binaries or services: Ghostscript, Poppler, LibreOffice, Chromium/Playwright, ImageMagick, native Canvas modules, a container/worker service, or third-party conversion APIs.
- Databases, object storage, queues, background processing, durable retries, accounts, billing, analytics, or permanent file history.

## Acceptance criteria

- [ ] `/convert-from-pdf` lets a user submit one valid PDF and choose JPG, DOCX, PPTX, XLSX, HTML, or Markdown output.
- [ ] The client submits the source PDF only to the same-origin API and downloads the API response; it does not parse or transform PDF content itself.
- [ ] The API rejects invalid format values, non-PDF/empty/oversized inputs, protected PDFs, page/processing-limit violations, and malformed PDFs with safe, actionable responses.
- [ ] DOCX, PPTX, XLSX, HTML, and Markdown outputs are valid, downloadable files and contain the documented best-effort semantic representation of a text-based fixture PDF.
- [ ] HTML output is self-contained and contains no executable content or remote dependency; Markdown output is correctly escaped and preserves documented page markers.
- [ ] Output pages/worksheets/slides preserve source-page boundaries according to the selected format’s documented mapping.
- [ ] PDF-to-JPG is shipped only if the viability spike identifies a renderer satisfying every project boundary; otherwise the unsupported state and evidence are documented, with no prohibited fallback added.
- [ ] All responses use safe download and no-store headers, filenames are sanitized, and no documents are persisted or logged.
- [ ] The page clearly states both the short-lived server-processing privacy model and the fidelity limits of every format.
- [ ] Existing Merge and Split routes remain functional.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build`.
- Add focused tests for multipart validation, format registry validation, PDF extraction normalization, page-limit handling, filename sanitization, response headers, and each writer’s output MIME/extension.
- Use a fixture PDF containing headings, paragraphs, lists, a basic table, links, multiple pages, and an image. Open DOCX/PPTX/XLSX outputs in compatible office software and inspect HTML/Markdown output for content, page markers, and escaping.
- Test a scanned image-only PDF, a multi-column PDF, a protected PDF, a malformed PDF, an oversized PDF, an invalid `format` field, and hostile filenames. Verify errors are honest and safe.
- If implementing JPG, verify the renderer is included in the deployed Vercel-compatible runtime, test single- and multi-page output, inspect rotation/resolution, and confirm no native executable, external API, or persistent file storage is used.
- In browser developer tools, confirm source data goes only to the same-origin endpoint and output responses use `Cache-Control: no-store`.
