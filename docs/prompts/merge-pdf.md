# Build the Merge PDF Tool

## Goal

Implement the first functional PDF tool at `/merge-pdf`. A user must be able to select any practical number of PDF files, arrange their file order, merge them locally in the browser, and download one combined PDF.

## Context

- This is a Next.js 16 App Router project using TypeScript, Tailwind CSS, shadcn/ui, `react-dropzone`, `pdf-lib`, Zod, and Lucide React.
- The product plan in `docs/plan.md` identifies Merge PDF as the first functional tool and specifies client-side processing with `pdf-lib`.
- The repository currently contains only the project foundation. `src/config/tools.ts` is intentionally empty, and `src/components/pdf/`, `src/components/tools/`, `src/hooks/`, `src/lib/pdf/`, and `src/lib/validation/` are prepared for this work.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before editing implementation code.

## Requirements

- Add an indexable `/merge-pdf` App Router route with appropriate page metadata, a clear H1, and concise explanatory copy.
- Build a client-side merge workflow. Keep browser-only APIs and `pdf-lib` usage inside Client Components or client-only helpers.
- Allow users to add multiple PDF files through both drag-and-drop and a file picker using `react-dropzone`.
- Preserve the selection order when files are added. If files are added later, append them after the current list.
- Show the selected files in their current merge order with file name, size, and a remove action.
- Allow users to reorder whole PDF files before merging. Provide keyboard-accessible “move up” and “move down” controls; drag-and-drop reordering is optional and must not be the only method.
- Disable merging until at least two valid PDFs are selected.
- Validate selected files before processing: accept PDFs only, reject empty files, and enforce a documented client-side size limit. Do not trust a filename extension alone; surface invalid or unreadable PDFs as actionable errors when `pdf-lib` attempts to load them.
- On merge, load the PDFs in the visible order, copy every page from each source into a new `PDFDocument`, and create a `Blob` with `application/pdf`.
- Download the result with a sensible filename such as `merged.pdf`. Revoke any generated object URL after the download is triggered.
- Represent idle, ready, processing, success, and error states. Prevent duplicate merge actions while processing and keep selected files available after a processing error.
- Keep all input data and processing in the browser. Do not add API routes, server-side processing, upload/storage services, authentication, analytics, or backend infrastructure.
- Use strict TypeScript without `any`, keep components focused, and follow the existing `@/*` alias.

## Implementation guidance

- Add a small reusable PDF merge helper under `src/lib/pdf/` that receives browser `File` objects in order and returns the merged PDF bytes or Blob-ready data. Keep it deterministic and free of UI concerns.
- Put file-validation constants and schemas under `src/lib/validation/` where practical. Use Zod for structured validation only where it improves error handling; do not over-engineer a form layer.
- Place route-specific interactive UI in `src/components/pdf/` or a focused merge-specific component. A reusable file-list component is appropriate only if it stays useful for upcoming tools.
- Add a minimal `merge-pdf` entry to `src/config/tools.ts` only if the implementation needs it. Do not build the tools listing, navigation, homepage grid, or unrelated product UI.
- Use shadcn `Button` and Lucide icons where helpful. Do not install a broad component set or a drag-and-drop sorting library solely for this task.
- Keep the initial reordering model at the file level. PDF.js previews and page-level organization belong to the later organizer phase in `docs/plan.md`.
- Ensure the UI has semantic controls, visible focus states, useful status announcements, and does not require drag-and-drop to complete the flow.

## Non-goals

- Homepage, navigation, footer, tools directory, search, category filters, or tool cards.
- PDF page thumbnails, PDF.js rendering, page-level reordering, splitting, rotation, compression, OCR, or any other tool.
- Authentication, payments, database, APIs, object storage, server-side processing, telemetry, or AI features.
- A custom design system or a pixel-for-pixel clone of another PDF site.
- Automated test-framework installation unless explicitly requested separately.

## Acceptance criteria

- [ ] Visiting `/merge-pdf` presents a working PDF-selection interface and an accurate title/description.
- [ ] A user can select at least two valid PDFs with either the drop zone or file picker.
- [ ] The displayed file list reflects the merge order, and accessible controls change that order correctly.
- [ ] Removing a file updates the list and disables the merge action when fewer than two files remain.
- [ ] Merging produces one downloadable PDF whose pages appear in the selected file order.
- [ ] Invalid, empty, oversized, or unreadable files display clear errors without crashing the page.
- [ ] The workflow operates entirely in the browser and does not send documents to a server.
- [ ] Existing routes and project configuration remain intact.

## Validation

- Run `npm run typecheck`.
- Run `npm run lint`.
- Run `npm run format:check`.
- Run `npm run build`.
- Manually verify the route with two small PDFs: add them, move the second file first, merge, and confirm the downloaded document follows the reordered sequence.
- Manually verify the disabled state with zero or one file and an error state with a non-PDF or invalid PDF file.
