# Stabilize and Harden the Existing MyPDF Product

## Goal

Strengthen the reliability, security, consistency, localization, and user experience of MyPDF's four existing tools before adding more PDF features. Preserve the current browser-first, no-account, no-persistent-file-storage product direction and keep the application deployable as one Next.js project.

## Context

- The improvement review is documented in `docs/improvements.md`; treat it as background, with this brief defining the implementation scope.
- The application uses Next.js 16.3 App Router, React 19, strict TypeScript, Tailwind CSS, English/Spanish locale-prefixed routes, and npm.
- Existing tools are Merge PDF, Split PDF, Convert to PDF, and Convert from PDF.
- Merge, Split, and Convert from PDF use synchronous Route Handlers under `src/app/api/pdf/`. Convert to PDF runs locally in the browser.
- Shared API limits are in `src/lib/pdf/limits.ts`; server validation and processing are under `src/lib/server/pdf/`; client request helpers are in `src/lib/api/pdf-client.ts`.
- API errors already expose stable codes, but workspaces display English server messages directly.
- `src/config/tools.ts` is empty while tool routes and metadata are duplicated across navigation, the homepage, the sitemap, and translation dictionaries.
- Split PDF currently requires ranges to partition the entire source document without gaps or overlap. Preserve that behavior in this task and correct any copy that implies arbitrary page extraction.
- The current CI workflow checks formatting, linting, type checking, and production builds, but the repository has no automated test suite.
- The production build passes but emits a `metadataBase` warning while resolving social metadata.
- At the time of the review, the production dependency audit reported high-severity findings through `pptxgenjs -> image-size` and moderate findings through `exceljs -> uuid`.
- Read `AGENTS.md`, `CLAUDE.md`, and the relevant guides in `node_modules/next/dist/docs/` before changing Next.js code. This repository's Next.js version may differ from prior conventions.
- Preserve unrelated user changes in the working tree.

## Requirements

### Automated test foundation

- Add a minimal test stack appropriate for this TypeScript/Next.js repository. Keep configuration small and add explicit npm scripts for focused tests and CI tests.
- Add unit tests for:
  - `src/lib/validation/page-range.ts`, including empty input, invalid numbers, bounds, gaps, overlaps, and valid full-document partitions.
  - PDF and conversion-file validation boundaries.
  - Filename sanitization and `Content-Disposition` generation.
  - API error serialization and client-side error parsing/mapping.
- Add service or route-contract tests with tiny synthetic fixtures for:
  - Merge ordering and response headers.
  - Split inspection, range enforcement, ZIP entry naming, and response headers.
  - Convert-from format validation and one successful text-based conversion.
  - Empty, corrupt, encrypted, oversized, and unsupported input where practical.
- Add browser-level smoke coverage for one success path per existing tool and at least one localized failure in Spanish. Include keyboard interaction and status-announcement checks for an upload workflow.
- Keep committed document fixtures synthetic and small. Do not add real user files or copyrighted sample documents.
- Run the test suite in `.github/workflows/ci.yml` before the production build.

### Dependency and API hardening

- Re-run the production dependency audit and trace every high-severity finding to its direct dependency and reachable feature.
- Do not use `npm audit fix --force`. Prefer compatible upgrades, safe overrides, or a tested replacement. If a high-severity transitive issue cannot be removed safely, document its reachability, mitigation, and follow-up in the repository.
- Replace direct dependency values of `"latest"` with deliberate versions or compatible ranges while preserving the lockfile-based npm workflow.
- Bound or periodically prune the in-memory rate-limit map in `src/lib/server/pdf/rate-limit.ts`. Do not represent it as global or durable protection.
- Add privacy-safe server diagnostics for operation, duration, outcome, error code, input byte count, and page count when available. Never log filenames, raw form data, extracted text, document bytes, stack traces to clients, or other document content.
- Keep processing synchronous and in memory. Do not add a database, Redis, object storage, a queue, workers, background jobs, or a separate service.

### Localized API errors

- Treat API error codes, not English API messages, as the client localization contract.
- Add fully typed English and Spanish dictionary entries for known API error codes.
- Map `ApiClientError.code` to localized copy in all server-backed workspaces.
- Keep a safe localized fallback for unknown codes. Do not expose parser internals or raw unexpected errors.
- Add tests proving that a known API error appears in Spanish on an `/es` tool page.

### Typed tool catalog

- Implement a single typed tool catalog in `src/config/tools.ts`, keyed by stable tool IDs rather than array position.
- Include only stable, non-translated metadata in the catalog, such as route, icon or icon identifier, category, processing location, visual accent, availability, and locale support.
- Key translated labels and descriptions by the same tool IDs in both dictionaries.
- Generate navbar links, homepage tool cards, and sitemap tool routes from the catalog without changing their current visible order.
- Remove positional coupling between `ToolShowcase` and `dict.home.tools`.
- Expose a localized processing label for each tool: browser-local processing or short-lived server processing.

### Split contract and visible limits

- Preserve Split PDF's current full-document partition rule. Update English and Spanish copy so it consistently promises division of the entire PDF, not arbitrary range extraction.
- Use `MAX_SPLIT_RANGES` as the route schema maximum instead of a separate hard-coded value.
- Ensure client and server validation use the same tested range rules and numerical limits.
- Add a live combined-size indicator to Merge PDF and prevent submission when the configured total request limit is exceeded.
- Clearly display relevant file, combined-request, page, range, and output limits next to the controls they affect.
- Add a localized capability summary explaining which tools upload documents and which process them only in the browser.

### Durable result state and cancellation

- Replace success states that rely only on an automatic download with a reusable result state that retains the output Blob for the lifetime of the page.
- Show the localized output filename and formatted size, a manual download button, and actions to clear the result or process another file.
- Preserve automatic download if it remains reliable, but never make it the only way to recover the result.
- Keep conversion warnings visible beside the result.
- Revoke object URLs when a result is replaced, cleared, or unmounted.
- Allow in-flight client API requests to be cancelled with `AbortController`. Return the workspace to a clear, localized state after cancellation.
- Do not claim precise progress percentages because the current APIs do not report real progress.

### Metadata, privacy pages, and documentation

- Identify and remove the production-build `metadataBase` warning using the conventions documented for this installed Next.js version.
- Verify canonical URLs, locale alternates, sitemap URLs, and social-image URLs for English and Spanish routes.
- Add localized `/[lang]/privacy` and `/[lang]/terms` pages and link them from the footer and relevant upload workspaces.
- State accurately which tools upload files, that server-side files are processed in memory and are not intentionally persisted, what limits apply, and that Office conversions are best-effort.
- Do not present the new pages as legal advice or invent analytics/data-retention practices that are not implemented.
- Update `README.md` with current architecture, tool capabilities, processing location, environment setup, validation commands, and deployment requirements.
- Separate implemented behavior from future ideas in `docs/plan.md` or clearly mark the plan's future sections.
- Document how to add safe synthetic PDF/Office fixtures.
- Pin the supported Node version with `engines`, `.nvmrc`, or an equivalent convention matching CI.

### Performance safeguards

- Measure route-level client JavaScript before and after the work using the production build or a compatible analyzer.
- Keep heavy PDF and Office libraries behind format-specific dynamic imports and verify they are absent from routes that do not need them.
- Add a documented route-bundle budget or repeatable measurement command. Do not fail CI on a noisy, undocumented metric.
- Prefer CSS for decorative motion where it materially reduces shared client JavaScript, but preserve reduced-motion behavior and the existing visual identity.
- Avoid broad visual redesigns or speculative component rewrites.

## Implementation guidance

- Implement this work in focused phases: tests first, then dependency/API hardening, localization/catalog consistency, user-facing limits/results, and finally metadata/docs/performance cleanup.
- Run focused tests after each phase and the full project checks before completion.
- Reuse shared limits and stable API error codes rather than duplicating numbers or strings.
- Keep browser-only and server-only modules clearly separated. Client Components must not import code that pulls Node-only writers or server PDF processors into browser bundles.
- Prefer pure helpers and small state reducers for logic that needs tests. Extract UI abstractions only after confirming that at least two workspaces share the behavior.
- Preserve the current accessible patterns in `src/components/pdf/workspace-ui.tsx`, including keyboard operation, focus-visible styling, live regions, non-color-only status cues, and reduced motion.
- Keep both locale dictionaries type-checked so a missing translation fails during development.
- If a requirement uncovers a product decision that materially changes processing, privacy, or Split PDF behavior, document the decision and stop that slice rather than silently expanding scope.

## Non-goals

- Adding Rotate, Remove Pages, Extract Pages, Reorder Pages, Watermark, Page Numbers, compression, OCR, repair, or any other new PDF tool.
- Changing Split PDF to arbitrary extraction in this task.
- Layout-accurate Office conversion or support for large/asynchronous jobs.
- Accounts, authentication, authorization, billing, subscriptions, file history, persistent uploads, analytics platforms, or new infrastructure.
- A visual rebrand, broad design-system rewrite, or replacement of all existing workspace components.
- Guaranteed legal compliance language; the privacy and terms pages must describe implemented behavior and remain reviewable product copy.

## Acceptance criteria

- [ ] Unit, service/route, and browser smoke tests cover the critical paths described above and run in CI.
- [ ] The four existing tools still complete their successful workflows in English and Spanish.
- [ ] No known API error code is displayed as untranslated English on an `/es` route.
- [ ] Navbar links, homepage cards, sitemap tool entries, and translated tool copy derive from stable tool IDs without positional coupling.
- [ ] Split PDF copy matches its full-document partition behavior, and route range limits come from `MAX_SPLIT_RANGES`.
- [ ] Merge blocks an over-limit combined request before upload and displays the current total clearly.
- [ ] Every tool provides a recoverable manual-download result state, cleans up object URLs, and can reset for another operation.
- [ ] Server-backed requests can be cancelled without leaving a permanent processing state.
- [ ] The rate-limit map is bounded or pruned, and diagnostics never contain document content or filenames.
- [ ] Production dependency findings are removed where compatible fixes exist; any unresolved high-severity finding has a documented reachability analysis and mitigation.
- [ ] Direct production dependencies no longer use `"latest"`.
- [ ] The production build completes without the current `metadataBase` warning.
- [ ] Localized privacy and terms pages accurately describe implemented processing and are linked from the application.
- [ ] README/setup documentation, fixture guidance, and the supported Node version are current.
- [ ] Performance measurements are recorded, heavy format libraries remain isolated, and no existing route has an unexplained material bundle regression.
- [ ] No user document is persisted, logged, or sent to a new external service.

## Validation

- Run the new focused unit and route/service test commands.
- Run the browser smoke suite against a production-like local build.
- Run `npm run format:check`.
- Run `npm run lint`.
- Run `npm run typecheck`.
- Run `npm run build` with `NEXT_PUBLIC_SITE_URL` set to a non-localhost canonical test URL.
- Run `npm audit --omit=dev --audit-level=high` and record the result or documented exceptions.
- Manually test all four tools in `/en` and `/es`, including a known API validation error, cancellation, automatic download, manual re-download, clearing a result, and processing another file.
- Verify Merge PDF with individually valid files whose combined size exceeds the request limit.
- Verify Split PDF rejects gaps and overlaps and successfully divides a small fixture across a complete set of ranges.
- Inspect server logs generated by valid, invalid, and failing requests to confirm they contain operational metadata only.
- Inspect production route bundles to confirm format-specific libraries are not loaded by unrelated pages and compare the result with the recorded baseline.
- Inspect canonical, alternate-language, sitemap, Open Graph, and Twitter URLs for both supported locales.
