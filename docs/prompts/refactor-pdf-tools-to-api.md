# Refactor PDF Tool Logic Behind App Router APIs

## Goal

Refactor the PDF-tools application so document inspection and transformation logic is owned by typed Next.js App Router Route Handlers under `src/app/api/`, rather than running in browser components. Client components should retain only file selection, lightweight preflight feedback, request orchestration, accessible UI state, and downloading the response.

Keep the application a single Next.js project deployed on Vercel. Do not introduce an independent backend, database, object storage, queue, worker, account system, or payment system.

## Context

- The application uses Next.js 16 App Router, TypeScript, Tailwind CSS, shadcn/ui, `react-dropzone`, `pdf-lib`, `pdfjs-dist`, `jszip`, and Zod.
- The existing Merge PDF UI at `src/components/pdf/merge-pdf-workspace.tsx` calls `mergePdfFiles` from `src/lib/pdf/merge.ts` directly in the browser.
- The existing Split PDF UI at `src/components/pdf/split-pdf-workspace.tsx` calls `getPdfPageCount` and `splitPdfToZip` from `src/lib/pdf/split.ts` directly in the browser.
- The existing PDF validation module is `src/lib/validation/pdf-file.ts`. Its current schema uses browser `File`; server validation must not import a module that assumes `File` is globally available at module-evaluation time.
- `docs/prompts/convert-to-pdf.md` describes a planned Convert to PDF feature. This refactor must establish a reusable API boundary it can use later, but it must not implement the conversion tool itself.
- `docs/plan.md` currently describes browser-local processing and must be updated so its privacy and architecture language accurately describes synchronous processing in Vercel Route Handlers.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before editing implementation code. In particular, verify the current Route Handler, Node.js runtime, request-body, response, and function-duration guidance.

## Requirements

- Create a typed API namespace under `src/app/api/pdf/`. Use clear, tool-specific Route Handlers rather than a single untyped “do anything” endpoint. At minimum implement:
  - `POST /api/pdf/merge`
  - `POST /api/pdf/split/inspect`
  - `POST /api/pdf/split`
- Make every PDF-processing Route Handler explicit about the Node.js runtime. Do not use the Edge runtime for `pdf-lib` or ZIP processing unless compatibility is verified.
- Accept inputs as `multipart/form-data`. Define one small, shared request contract per endpoint and validate every submitted field and uploaded file on the server before reading or transforming it.
- Preserve the existing maximum file-size policy, and add explicit request-level limits: maximum number of files, total input bytes, maximum PDF page count, maximum split output count, and a short synchronous processing duration. Set limits only after checking the active Vercel plan/platform constraints and expose them in user-facing errors.
- Treat filenames as untrusted display metadata. Sanitize them before deriving a `Content-Disposition` filename or ZIP entry name; never use them as paths, log them, or include them in error telemetry.
- Keep processing in memory for the lifetime of the HTTP request. Do not write input/output documents to persistent storage or assume a durable filesystem. Return outputs directly in the response and discard all references after the request finishes.

### Merge API

- `POST /api/pdf/merge` accepts an ordered `files` collection containing at least two PDFs.
- Validate content type, file count, size limits, PDF type/extension checks, empty inputs, and readable PDF contents. Return structured, actionable `4xx` errors for invalid input and a safe `5xx` error for unexpected failures.
- Merge files in submitted order using server-side `pdf-lib` and return the PDF bytes as `application/pdf` with a sanitized attachment filename such as `merged.pdf`.

### Split APIs

- `POST /api/pdf/split/inspect` accepts exactly one PDF and returns JSON containing the validated page count. It must not retain the uploaded document.
- `POST /api/pdf/split` accepts exactly one PDF plus a JSON `ranges` field. Validate the ranges server-side with the same partition rules as the UI: at least two ranges, ordered, contiguous, non-overlapping, in bounds, and collectively covering every page.
- Generate the split documents and return one `application/zip` attachment. Retain existing predictable but sanitized entry names such as `report-pages-1-3.pdf`.
- Do not trust client-supplied page count, validity flags, or filenames.

### Client refactor

- Refactor `MergePdfWorkspace` to submit the visible file list to `/api/pdf/merge`, handle JSON error responses and binary success responses, and download the returned Blob. Remove `pdf-lib` merge work from the Client Component.
- Refactor `SplitPdfWorkspace` to call `/api/pdf/split/inspect` after a file is selected and `/api/pdf/split` once ranges are valid. Preserve its existing accessible range UI, error messages where still accurate, and ZIP download behavior. Remove `pdf-lib` and `jszip` work from the Client Component.
- Keep lightweight browser validation only for fast feedback. The API must be the source of truth for acceptance and processing errors.
- Create a small typed client API helper, if useful, to consistently submit `FormData`, parse safe JSON errors, and return response blobs. It must not hide endpoint-specific schemas or turn client errors into generic messages.
- Ensure heavy libraries (`pdf-lib`, `jszip`) are not bundled into Client Components after the refactor. Inspect the production build output or bundle analysis evidence to verify this.

### Privacy, reliability, and HTTP behavior

- Update affected route copy, metadata descriptions, and `docs/plan.md`: users’ files are sent to the application for short-lived processing and are not stored after the response completes. Remove any claim that files are never uploaded or processed exclusively in the browser.
- Make it clear in the UI that this version is suitable only for small-to-medium files and requires the user to keep the page open until the download begins.
- Do not use `after()`, `waitUntil()`, fire-and-forget promises, cron jobs, polling jobs, or any mechanism that implies durable background processing. The response must be complete within the Route Handler invocation.
- Set response headers appropriate for downloads: an explicit content type, a safe attachment `Content-Disposition`, and `Cache-Control: no-store` for document results and API errors that could reveal request-specific information.
- Do not log file contents, file names, raw form data, generated PDF bytes, or stack traces returned to clients. Map known validation/processing errors to stable client messages.
- Add a bounded concurrency/abuse strategy appropriate for a single Vercel app only after confirming what can be done without a database or durable shared state. Do not present per-instance memory state as reliable global rate limiting.

## Implementation guidance

- Move only server-safe PDF transformation code into a server-only module area, for example `src/lib/server/pdf/`. Mark or structure it so Client Components cannot accidentally import it. Keep shared pure types and page-range validation in modules that do not import Node- or browser-only APIs.
- Replace `File`-specific server validation with input types usable from `Request.formData()` (for example, `FormDataEntryValue` narrowed to a `File` after runtime checks). Keep browser validation separate or make it explicitly environment-safe.
- Define response error types such as `{ error: { code, message, field? } }`; use them consistently, never leak parser internals, and ensure the client checks `response.ok` before treating a response as a Blob.
- Use `PDFDocument.load` defensively and map malformed/password-protected/unreadable input to an actionable validation error. Put page-count, page-range, and output-count guards before expensive work whenever possible.
- Return binary data using Web-standard `Response` APIs compatible with App Router Route Handlers. Confirm the exact Next.js 16 typing/API before implementing it.
- Keep endpoint implementation functions narrowly focused and independently testable. Avoid a generic operation switch, reflection, or user-controlled module/command selection.
- Do not change visual design, add authentication, introduce unrelated tools, or implement the planned `/convert-to-pdf` route as part of this refactor.

## Non-goals

- An independent backend, container service, worker, queue, Redis, database, object storage, cron process, webhook flow, or asynchronous job model.
- Permanent upload/download history, retries after the request ends, resumable uploads, progress percentages based on background work, email notifications, or batch processing beyond the documented request limits.
- Client-only PDF processing, new PDF operations, document conversion, OCR, compression, PDF.js previews, or page organizer work.
- Authentication, authorization, subscriptions, analytics, payments, or telemetry that includes document metadata/content.
- Changing the current user-facing PDF operations beyond routing their processing through the new API boundary.

## Acceptance criteria

- [ ] `POST /api/pdf/merge` merges valid PDF inputs in the submitted order and responds with a downloadable PDF; invalid requests receive stable, actionable errors.
- [ ] `POST /api/pdf/split/inspect` returns a valid page count for a readable PDF without persisting it.
- [ ] `POST /api/pdf/split` validates ranges independently of the client and returns a downloadable ZIP whose PDFs cover the source document exactly once.
- [ ] Merge and Split remain functional from their existing pages, with the same basic selection, ordering/range, status, and download UX.
- [ ] The browser no longer runs `pdf-lib` or `jszip` for merge/split; transformed document bytes come only from the corresponding API response.
- [ ] Server-side limits, error handling, response headers, and filenames are validated and safe.
- [ ] No uploaded or generated document is written to durable storage, exposed through a URL, or logged.
- [ ] All public privacy wording accurately says that documents are sent for short-lived processing and are not stored.
- [ ] The project remains a single Vercel-deployable Next.js application with no additional infrastructure.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build`.
- Add and run focused tests for API request validation, error mapping, merge ordering, split inspection, range validation, ZIP entry naming, and download headers.
- Manually test Merge with two valid PDFs reordered in the UI; verify the downloaded PDF’s page order.
- Manually test Split with a six-page fixture using `1–2`, `3–4`, and `5–6`; inspect the downloaded ZIP to confirm all pages appear exactly once.
- Test invalid MIME types, empty files, files above each limit, malformed PDFs, too many files, invalid range payloads, and filenames containing quotes/path separators/control characters.
- Verify using browser developer tools that the UI submits document data only to the same-origin API endpoint, that binary downloads have `Cache-Control: no-store`, and that neither inputs nor results survive after the request.
- Inspect the production build output to confirm client bundles for Merge and Split do not include `pdf-lib` or `jszip`.
