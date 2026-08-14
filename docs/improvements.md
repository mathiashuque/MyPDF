# MyPDF Improvement Recommendations

This document records practical improvements based on the repository as it exists on August 14, 2026. It is a prioritized roadmap, not a commitment to add every possible PDF feature.

## Current baseline

MyPDF is a Next.js 16 App Router application with React 19, TypeScript, Tailwind CSS, and English/Spanish locale-prefixed routes. It currently provides four tools:

- Merge PDF: server-side, synchronous, in-memory processing.
- Split PDF: server-side, synchronous, in-memory processing.
- Convert from PDF: server-side best-effort text extraction and document generation.
- Convert to PDF: browser-only conversion for JPEG, HTML, Markdown, DOCX, XLSX, and PPTX.

The project already has useful foundations: strict TypeScript, shared validation limits, structured API errors, accessible live status messaging, localized metadata, short-lived file processing, and a CI workflow that checks formatting, linting, types, and the production build.

At the time of this review, `npm run lint`, `npm run typecheck`, `npm run format:check`, and the production build all pass. The build still emits a `metadataBase` warning while generating metadata routes.

## P0 — Reliability and security

### 1. Add automated tests before expanding the tool set

There are currently no unit, integration, or end-to-end tests. PDF processing has many edge cases that linting and type checking cannot detect.

Start with:

- Unit tests for `src/lib/validation/page-range.ts`, upload validation, filename sanitization, format registries, and API error serialization.
- Service tests for merge, split, extraction, and each document writer using small committed fixtures.
- Route contract tests for status codes, error codes, response MIME types, filenames, file-count limits, corrupt PDFs, encrypted PDFs, and oversized requests.
- Browser tests for one successful and one failing flow per tool, including both `/en` and `/es` routing.
- Accessibility checks for keyboard upload flows, focus order, live-region announcements, and reduced-motion behavior.

Keep fixtures tiny and synthetic. Do not commit real user documents.

Completion criteria:

- Every critical tool has a success-path regression test.
- Shared limits and validation rules have boundary tests.
- CI runs the tests before the production build.

### 2. Resolve and continuously monitor dependency findings

`npm audit --omit=dev --audit-level=high` currently reports four production dependency findings: two high-severity findings through `pptxgenjs -> image-size` and two moderate findings through `exceljs -> uuid`.

Do not apply the suggested forced audit fix blindly because it proposes breaking dependency changes. Instead:

1. Confirm whether patched compatible releases or safe package overrides exist.
2. Run conversion fixtures against any upgrade or replacement.
3. If no compatible fix exists, document whether the vulnerable code path is reachable from user-controlled files and consider replacing the affected library.
4. Add Dependabot or a scheduled audit check so the repository does not rely on manual discovery.

Several direct dependencies use `"latest"`. The lockfile makes CI reproducible today, but a fresh dependency update can introduce unrelated breaking changes. Replace `"latest"` with deliberate version ranges and review upgrades through pull requests.

**Resolution status (2026-08-14):** `"latest"` has been replaced with the installed versions (`lucide-react ^1.31.0`, `pdf-lib ^1.17.1`, `pdfjs-dist ^6.2.108`, `react-dropzone ^20.1.0`, `zod ^4.4.3`, `prettier ^3.9.6`, `prettier-plugin-tailwindcss ^0.8.1`). The two audit findings remain, both unresolved without a breaking change:

- `pptxgenjs -> image-size` (2 high, GHSA-w3rx-r6r6-pgpr / GHSA-5p2g-fcmc-qvqq): infinite-loop denial-of-service in `image-size`'s ICNS/JXL/HEIF parsers. `npm audit fix --force` would downgrade `pptxgenjs` to `1.1.5`, a major breaking change to our PPTX conversion path. Reachability: `image-size` is invoked by `pptxgenjs` while embedding images into generated `.pptx` output (Convert to PDF's browser-side PPTX path does not call this; the server-side PPTX *writer* in `src/lib/server/pdf/writers/pptx.ts`, reached from Convert from PDF, does). The request is bounded by `MAX_PDF_FILE_BYTES` (4 MiB) and a 45s `maxDuration`, so a worst-case infinite loop is capped by the serverless function timeout rather than able to hang the process indefinitely. Mitigation: existing size/duration limits bound the blast radius; no user-controlled image bytes reach `image-size` outside that request. Follow-up: re-check for a non-breaking `pptxgenjs` patch release on each dependency review.
- `exceljs -> uuid` (2 moderate, GHSA-w5hq-g745-h8pq): missing buffer bounds check in `uuid` v3/v5/v6 when a buffer is explicitly supplied. `exceljs` does not pass a caller-supplied buffer into `uuid` in our usage (XLSX writing/reading only), so this codepath is not reachable through `src/lib/server/pdf/writers/xlsx.ts` or `src/lib/convert/xlsx-to-blocks.ts`. `npm audit fix --force` would downgrade `exceljs` to `3.4.0`, a major breaking change. Follow-up: re-check for a non-breaking `exceljs` patch release on each dependency review.

Neither finding is exploitable through this app's current usage beyond the existing request-size/duration caps; both are tracked for re-evaluation rather than force-fixed.

### 3. Harden the public API boundary

The current in-memory rate limiter is explicitly best-effort. It is neither global across serverless instances nor bounded, so a long-lived instance can accumulate entries for many client keys.

Improve this boundary by:

- Bounding or periodically pruning the in-memory bucket map.
- Adding privacy-safe structured logs for operation type, duration, result, error code, byte count, and page count. Never log filenames or document content.
- Recording counts for rate limits, corrupt inputs, timeouts, and server errors.
- Deciding explicitly whether the portfolio deployment accepts per-instance throttling or whether production abuse protection justifies a shared limiter. The latter changes the infrastructure scope in `docs/plan.md` and should be an intentional decision.
- Adding request cancellation and client-side timeouts so a user can stop work without leaving the interface in an ambiguous state.

## P1 — Correctness, consistency, and user experience

### 4. Localize API errors by code

The API returns useful stable error codes, but client workspaces display the server's English `message` directly. Spanish users can therefore receive English failures inside an otherwise localized page.

Use the API error `code` as the client contract and map it to dictionary entries. Keep the server message as a safe fallback for unknown codes. This also lets copy change without coupling the UI to exact server strings.

### 5. Create one typed tool catalog

`src/config/tools.ts` is empty, while the navbar, homepage showcase, sitemap, dictionaries, and pages each maintain parts of the tool list independently. The homepage also pairs tool routes with translated copy by array index, which can silently mismatch when the order changes.

Create a typed catalog keyed by a stable tool ID. Each entry should own its route, icon, category, processing location, accent, availability, and supported locales. Translation dictionaries should be keyed by the same ID rather than by position.

Use the catalog to generate:

- Navbar links.
- Homepage cards.
- Sitemap entries.
- A future all-tools/search view.
- Capability and privacy labels such as “processed in your browser” or “short-lived server processing.”

### 6. Align the Split PDF promise with its validation rules

The current range validator requires an ordered, non-overlapping, gap-free partition of every page in the source document. However, product copy says users can “pull out page ranges,” which implies arbitrary extraction.

Choose and document one contract:

- Keep full-document partitioning and describe it clearly as dividing the entire PDF into parts; or
- Allow arbitrary non-overlapping ranges and treat the feature as range extraction; or
- Offer separate “split all pages” and “extract selected ranges” modes.

Whichever contract is selected should be enforced by the same tested schema on the client and server. Also align the route schema maximum with `MAX_SPLIT_RANGES` instead of maintaining a separate upper bound.

### 7. Make operational limits visible before submission

Merge currently communicates a per-file limit, but the server also enforces the same 4 MiB limit across the combined multipart request. A set of individually valid files can therefore fail only after submission.

Add:

- A live combined-size meter for Merge PDF.
- Clear page, range, and output-count limits near the relevant controls.
- Early warnings when a file is likely to exceed browser memory or server duration limits.
- A capability table explaining which tools upload files and which remain entirely local.

### 8. Add a real result state

Every successful operation immediately triggers a browser download. Improve recovery and clarity by retaining the generated blob for the life of the page and showing:

- Output filename and size.
- A second download button if the automatic download is blocked or lost.
- “Process another file” and “clear result” actions.
- Conversion warnings next to the downloadable result.

Revoke object URLs when results are replaced or the component unmounts.

### 9. Establish and reduce a client-JavaScript budget

The current production diagnostics report approximately 655 KB of uncompressed first-load JavaScript for the homepage, about 675–679 KB for three tool routes, and about 1.10 MB for Convert to PDF. The conversion route already uses dynamic imports for several format implementations, which is a good start.

Next steps:

- Record compressed and uncompressed route budgets in CI.
- Use a bundle analyzer to identify the largest shared chunks.
- Keep heavy Office/PDF libraries behind format-specific dynamic imports.
- Reduce the amount of global client-side motion code and prefer CSS for purely decorative effects.
- Avoid making entire sections client components when only a small interactive child needs hydration.
- Measure Core Web Vitals on a deployed preview before and after changes.

### 10. Remove the production-build metadata warning

The localized layout defines `metadataBase`, but the build still warns that it is missing while resolving social images. Trace which metadata route or not-found path is outside that layout, then give it a canonical base without duplicating conflicting metadata.

Add an assertion for canonical URLs, language alternates, sitemap URLs, Open Graph images, and Twitter images for both locales.

**Resolution status (2026-08-14):** Fixed. The actual cause was more specific than "no `metadataBase` at all": `opengraph-image.tsx` and `twitter-image.tsx` live at `src/app` (above the `[lang]` segment), and Next resolves their absolute image URLs using the metadata of the segment the convention files themselves belong to, not the metadata of whichever page references them. `[lang]/layout.tsx`'s `metadataBase` never applied to them, even though it was set correctly for its own pages. Added a thin `src/app/layout.tsx` (no `<html>`/`<body>` — those stay in `[lang]/layout.tsx` and `not-found.tsx`) that sets `metadataBase` once at the true root so every segment, including the image convention files, inherits it. Verified: `npm run build` with a real `NEXT_PUBLIC_SITE_URL` no longer emits the warning, and canonical/OG/Twitter URLs on `/en`, `/es`, and a nested route (`/es/split-pdf`) all consistently use the same base with correct per-locale `og:locale`.

### 11. Add privacy and terms pages

The product correctly distinguishes local browser conversion from short-lived server processing in its copy, but there is no dedicated privacy or terms route even though both appear in the original project plan.

Add concise pages that state:

- Which tools upload documents.
- That server-processed files are kept in memory for the request and are not intentionally persisted.
- Configured file and duration limits.
- Whether logs or analytics collect metadata.
- That best-effort Office conversion can lose layout and unsupported content.

Link these pages from the footer and upload workspaces. Review the final language for the actual deployment; product copy is not a substitute for legal review.

**Resolution status (2026-08-14):** Added `src/app/[lang]/privacy/page.tsx` and `src/app/[lang]/terms/page.tsx`, localized through the typed dictionary system (`Dictionary["pages"]["privacy" | "terms"]`), covering all of the points above with numbers sourced from `src/lib/pdf/limits.ts` and the diagnostics fields in `src/lib/server/pdf/diagnostics.ts`. Linked from `footer.tsx` (both locales) and, as a small "how we handle your files" link next to the existing limits note, from the three server-backed workspaces (Merge, Split, Convert from PDF). No analytics claims are made because none exist. Both pages carry an explicit "not a substitute for legal review" note rather than presenting the copy as a compliance artifact.

## P2 — Maintainability and product growth

### 12. Break up the largest workspaces and conversion modules

`convert-to-pdf-workspace.tsx` and `split-pdf-workspace.tsx` currently combine file selection, validation, processing state, download behavior, and format-specific UI in large client components. Extract focused hooks and components only where they remove duplicated behavior or make testing easier.

Good seams include:

- A reusable downloadable-result hook.
- A request lifecycle hook with cancellation.
- Format-specific option panels.
- Shared localized API-error mapping.
- Pure state reducers for file ordering and split ranges.

Avoid creating generic abstractions before at least two tools share the same behavior.

### 13. Improve developer documentation and reproducibility

The README is currently a short setup page, while `docs/plan.md` mixes original aspirations with implemented behavior.

Update documentation with:

- A tool capability matrix showing input, output, processing location, size limit, fidelity limits, and implementation status.
- A current architecture diagram and request lifecycle.
- Local setup, required environment variables, supported Node version, and deployment steps.
- A distinction between current behavior and future ideas.
- A fixture guide explaining how to add safe regression documents.

Pin the supported Node version with `engines`, `.nvmrc`, or an equivalent file so local development matches CI's Node version.

**Resolution status (2026-08-14):** `README.md` now has an architecture summary, a per-tool capability table (input/output, processing location, size limit, fidelity notes, status), environment setup (`NEXT_PUBLIC_SITE_URL`, Node 24), validation commands, deployment notes (Vercel's ~4.5 MB request body ceiling and why `MAX_REQUEST_BYTES` is set where it is), a bundle-budget convention, and fixtures guidance (also split out to `docs/fixtures.md`). `docs/plan.md` now opens with a status note distinguishing it as the original aspirational plan, pointing to `README.md` and this document for current state, rather than being rewritten. `package.json`'s `"engines": { "node": ">=24" }` and `.nvmrc` (`24`) already matched CI's Node 24 from an earlier phase — verified, not re-added.

### 14. Expand the tool set in low-risk increments

After the test and security baseline is in place, prioritize operations that fit the existing browser-first `pdf-lib` architecture:

1. Rotate pages.
2. Extract or remove pages, depending on the Split PDF contract decision.
3. Reorder pages with thumbnails.
4. Add page numbers.
5. Add a text or image watermark.

Treat compression, OCR, PDF repair, layout-accurate Office conversion, and very large files as separate feasibility projects. They have materially different performance and fidelity requirements and should not be implied by generic “convert” or “compress” labels.

## Recommended delivery order

1. Add tests for existing validators, services, routes, and four user journeys.
2. Resolve or explicitly mitigate the dependency audit findings.
3. Localize errors by code and consolidate the tool catalog.
4. Fix the split-range contract and surface all request limits.
5. Add a durable result state, privacy pages, and metadata verification.
6. Set performance budgets and reduce shared client JavaScript.
7. Add one new page-level tool at a time, with fixtures and end-to-end coverage included.

This sequence protects the existing product before broadening it and stays within the browser-first, no-account, no-persistent-file-storage direction defined in `docs/plan.md`.
