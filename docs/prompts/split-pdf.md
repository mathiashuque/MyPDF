# Build the Split PDF Tool

## Goal

Implement a client-side `/split-pdf` tool that lets a user split one PDF into a configurable number of page ranges and download the resulting PDFs together as one ZIP archive.

## Context

- This Next.js 16 App Router project uses TypeScript, Tailwind CSS, shadcn/ui, `react-dropzone`, `pdf-lib`, Zod, and Lucide React.
- `docs/plan.md` lists Split PDF as an MVP client-side tool. It also reserves PDF.js thumbnails and page-level organization for a later phase.
- The completed Merge PDF implementation establishes the relevant conventions:
  - `src/app/merge-pdf/page.tsx` provides route metadata and the page shell.
  - `src/components/pdf/merge-pdf-workspace.tsx` provides the client-side file-selection, status, download, and accessible-control patterns.
  - `src/lib/pdf/merge.ts` provides the `pdf-lib` helper/error pattern.
  - `src/lib/validation/pdf-file.ts` provides the shared 50 MB PDF validation and MIME constants.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before changing implementation code.

## Requirements

- Add an indexable `/split-pdf` route with page-specific metadata, a clear H1, and concise explanatory copy.
- Accept exactly one input PDF through both drag-and-drop and a file picker using `react-dropzone`.
- Reuse the existing PDF file validation limits and messages. Reject empty, oversized, or non-PDF files, and display an actionable error if `pdf-lib` cannot read the selected file.
- After successfully loading the PDF, show its page count and a dynamic list of inclusive page ranges. The user can add and remove range rows to choose the number of output PDFs.
- Each range row must use accessible, labelled numeric “from page” and “to page” inputs. Provide an “Add range” control and remove controls. Do not require drag-and-drop or a page thumbnail UI.
- Treat this initial split mode as a true partition of the input document: before splitting, ranges must be ordered, non-overlapping, contiguous, and collectively cover every page from 1 through the document’s page count. Surface specific inline validation errors for blank values, a start greater than an end, out-of-bounds pages, gaps, overlaps, or fewer than two ranges.
- Initialize the first range to the complete document once its page count is known. Adding a range should produce a valid two-range split whenever possible by dividing an existing range that contains at least two pages; if no existing range can be divided, disable the add control and explain why.
- Disable splitting until one readable PDF is selected and the configured ranges are valid. Keep the selected file and range values after validation or processing errors.
- Add `jszip` as the single runtime dependency needed to create ZIP files in the browser. Do not add a backend, upload service, or unrelated package.
- On split, load the input once with `pdf-lib`; for every configured range, create a new PDF document, copy its inclusive pages in order, and add it to an in-memory ZIP archive.
- Use predictable entry names based on the original filename, for example `report-pages-1-3.pdf` and `report-pages-4-10.pdf`. Download one archive named `<original-name>-split.zip` with MIME type `application/zip`.
- Revoke any generated object URL only after triggering the archive download. Represent idle, ready, processing, success, and error states, and prevent duplicate processing while a split is running.
- Keep every input, transformation, and ZIP operation in the browser. Do not add API routes, server-side processing, storage, authentication, analytics, or backend infrastructure.
- Use strict TypeScript without `any`, semantic HTML, visible focus states, clear ARIA labels, and polite status updates.

## Implementation guidance

- Add a focused `src/lib/pdf/split.ts` helper with types for page ranges and a narrow public API. Keep PDF parsing and page copying out of React components. Follow the existing `PdfMergeError` pattern for readable input errors.
- Keep range normalization and validation in a small helper or `src/lib/validation/` module. Page numbers in the UI are one-based; convert them to `pdf-lib`’s zero-based page indices only at the PDF boundary.
- Add a focused Client Component under `src/components/pdf/`, such as `split-pdf-workspace.tsx`. Reuse existing shared validation/utilities rather than copying them.
- Use `jszip` through its browser API to generate a `Blob`. Handle generated-file naming without assuming that the input always ends in `.pdf`.
- Do not use `pdfjs-dist` for this feature. It is unnecessary until the planned preview/organizer phase.
- Add a minimal Split PDF tool entry to `src/config/tools.ts` only if the implementation needs it. Do not build a tool index, navigation, cards, or homepage.

## Non-goals

- Multiple input files, merging, compression, page thumbnails, PDF.js rendering, page rotation, drag-and-drop page organization, or arbitrary extraction that omits pages.
- Homepage, navigation, footer, tools directory, search, category filters, or tool cards.
- Authentication, payments, database, APIs, object storage, server-side processing, telemetry, or AI features.
- Installing a test framework unless requested separately.

## Acceptance criteria

- [ ] Visiting `/split-pdf` presents a one-file PDF selection UI with accurate metadata and explanatory copy.
- [ ] A readable PDF exposes its page count and starts with a full-document range.
- [ ] Users can add and remove range rows, and the range controls support a valid partition into two or more outputs.
- [ ] The UI clearly blocks invalid, overlapping, gapped, out-of-bounds, or incomplete range configurations.
- [ ] Splitting a known six-page PDF with ranges `1–2`, `3–4`, and `5–6` downloads one ZIP containing three PDFs with the expected pages and names.
- [ ] Invalid, empty, oversized, or unreadable input files result in clear errors without crashing the route.
- [ ] The route does not send document data to a server.
- [ ] Existing Merge PDF behavior and project configuration remain intact.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build`.
- Manually test with a six-page PDF: split it into `1–2`, `3–4`, and `5–6`; unzip the result; and verify that all six pages appear exactly once in the expected output files.
- Manually test range errors: start greater than end, a range outside the document page count, a gap, an overlap, and attempting to split a one-page PDF.
