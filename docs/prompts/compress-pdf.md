# Build the Compress PDF Tool

## Goal

Implement a PDF compression tool at `/compress-pdf` that reduces a document’s file size while preserving the best practical visual and document quality. Users upload one PDF, select a quality-oriented compression profile, receive the compressed PDF, and can compare its original and output sizes before downloading.

## Context

- The project uses Next.js 16, TypeScript, Tailwind CSS, shadcn/ui, `react-dropzone`, `pdf-lib`, Zod, and Lucide React.
- `docs/plan.md` explicitly classifies high-quality PDF compression as difficult or unreliable in the browser and places compression in the later backend-processing phase.
- The existing Merge PDF and Split PDF work establish the frontend patterns for PDF validation, drop zones, status states, accessible controls, and downloads. Reuse those patterns where appropriate.
- `pdf-lib` is suitable for browser-side document manipulation but must not be presented as a high-quality compression engine.
- Ghostscript’s official documentation notes that its `PDFSETTINGS` presets alter the input and that the best fidelity comes from the default configuration or individually selected controls. Do not promise lossless or universally maximal compression.

## Requirements

- Build a `/compress-pdf` route with page-specific metadata, clear H1, concise explanatory copy, and an accurate privacy statement. Because processing is server-side, do not claim that files remain only in the browser.
- Allow exactly one PDF to be selected through drag-and-drop or a file picker. Reuse client-side size/type validation for early feedback and repeat validation on the server before processing.
- Present three explicit quality profiles: `Maximum quality`, `Balanced`, and `Smallest file`. Explain that the outcome depends on the source PDF and that higher compression can reduce image fidelity.
- Make `Maximum quality` the default. It must preserve original image resolution and avoid an indiscriminate `PDFSETTINGS` preset; use individually chosen, documented Ghostscript settings instead.
- Use a dedicated, containerized PDF-processing worker with a pinned Ghostscript version. Do not invoke Ghostscript from a Next.js route handler, serverless function, or shell command assembled from user input.
- Use an asynchronous job workflow: create a job, upload the input to private temporary storage, process it in the worker, expose only authenticated-or-unpredictable short-lived result access, and remove both input and output after a defined retention period.
- Restrict each worker job to a unique temporary directory, fixed resource limits, a timeout, a maximum file size, and a maximum page count. Pass Ghostscript an argument array, never a shell string.
- Run Ghostscript with the PDF writer device and its safe batch/no-pause options. Grant it access only to the job’s input and output paths. Do not use `-dNOSAFER` or otherwise relax file-system isolation.
- Keep original and output documents separate. If the processed output is not smaller, keep the original as the download candidate and clearly tell the user that no size reduction was achieved.
- Display processing, success, and error states. On success, show original size, output size, percentage saved, selected profile, and a download action for `original-name-compressed.pdf`.
- Preserve document metadata where safe and preserve text/selectability, vector content, links, and annotations unless the selected profile explicitly documents a trade-off. Do not silently rasterize every page.
- Log only operational metadata needed for observability; never log document contents, names, or direct storage paths. Ensure failed, cancelled, timed-out, and successful jobs all clean up temporary files.
- Use strict TypeScript without `any`, semantic HTML, visible focus states, labelled controls, and accessible live-region status updates.

## Implementation guidance

- Treat this as the project’s first backend-processing slice. Before implementation, document the chosen deployment topology, storage provider, queue mechanism, worker runtime, size/page/timeout limits, retention duration, and the Ghostscript licensing decision.
- Ghostscript is available under AGPL and commercial licensing. Confirm that the selected deployment and distribution model is compatible with its license before adding it to a production service. Stop and request direction if that decision is not already made.
- Define profile settings in a typed server-side configuration module. Do not expose arbitrary Ghostscript flags to the browser. Start with conservative settings and benchmark representative PDFs before tightening image downsampling or recompression.
- Keep the web route thin: validate the request, create or query a job, and return safe status/result metadata. Run the CPU- and memory-intensive work only in the isolated worker.
- Use private object storage with short-lived signed uploads/downloads or an equivalent private transfer mechanism. Never accept user-supplied paths or expose bucket keys.
- Keep client polling or progress updates simple for the first version. Use an explicit pending/processing/complete/failed state model; do not add accounts, payments, or a general job dashboard.
- Add tests for profile configuration, request validation, job state transitions, cleanup behavior, output-smaller selection, and error mapping. Add an integration test using representative fixture PDFs when the worker environment is available.

## Non-goals

- Claiming that all compression is lossless, that output will always be smaller, or that one profile is objectively “maximal quality” for every PDF.
- Browser-only compression with `pdf-lib`, PDF.js previews, OCR, conversion tools, AI features, or batch/multi-file compression.
- Authentication, subscriptions, payment flows, user history, a general queue dashboard, or permanent document storage.
- Shipping a production worker before resolving the Ghostscript license and deployment model.

## Acceptance criteria

- [ ] `/compress-pdf` accepts one valid PDF and rejects invalid, empty, oversized, or unreadable files with actionable errors.
- [ ] The default `Maximum quality` profile uses documented individual settings rather than a blanket Ghostscript preset.
- [ ] The worker processes files in an isolated, resource-limited environment without shell interpolation or broad filesystem access.
- [ ] A successful compression displays original size, output size, bytes/percentage saved, and a working download.
- [ ] When processing does not reduce the file size, the user can download the original and receives an accurate explanation.
- [ ] Input and output artifacts are private, short-lived, and cleaned up after every terminal job state.
- [ ] The UI does not state or imply browser-only processing.
- [ ] Existing Merge PDF and Split PDF behavior remains intact.

## Validation

- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build`.
- Run unit and integration tests added for the job flow and worker configuration.
- Test representative source PDFs: a text/vector PDF, a scanned image-heavy PDF, a PDF containing links/annotations, an encrypted or malformed PDF, and a file that cannot be reduced.
- Verify that each terminal job state removes its temporary artifacts and that no document contents, filenames, or storage paths appear in application logs.
