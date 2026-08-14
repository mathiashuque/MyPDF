# MyPDF

A Next.js 16 (App Router) portfolio application for merging, splitting, and converting PDFs, with English/Spanish locale-prefixed routes.

## Architecture summary

- **Routing**: all user-facing pages live under `src/app/[lang]/...`, where `lang` is `en` or `es` (see `src/i18n/config.ts`). `src/proxy.ts` redirects unprefixed paths to the default locale (`en`). `src/app/layout.tsx` is a thin root layout with no `<html>`/`<body>` of its own — it exists only to give `metadataBase` a single home at the true root segment (see below); `src/app/[lang]/layout.tsx` and `src/app/not-found.tsx` each render their own `<html>` for their respective route trees.
- **Tool catalog**: `src/config/tools.ts` is the single source of truth for the four tools (id, route, icon, processing location, accent). The navbar, homepage showcase, and sitemap all derive from it; translated copy in the locale dictionaries is keyed by the same `ToolId`.
- **Dictionaries**: `src/i18n/dictionaries/{en,es}.ts` implement the `Dictionary` type from `src/i18n/dictionaries/types.ts`. A missing key in either locale fails `tsc`.
- **PDF processing**: `src/lib/pdf/`, `src/lib/server/pdf/`, and `src/lib/convert/` hold validation, shared limits, format writers (docx/xlsx/pptx/html/markdown), and the diagnostics logger. API routes live under `src/app/api/pdf/*` and are thin — they validate, call a service in `src/lib/server/pdf/`, and return a file response.
- **State/UI primitives**: `src/components/pdf/workspace-ui.tsx` and `src/components/pdf/use-tool-result.ts` provide the shared drop-zone, limits note, result panel (retained blob + manual download + cancel), and localized API-error lookup used by all four workspace components.

## Tool capability table

| Tool             | Input                                  | Output                              | Processing location                | Size limit                                                                                                                  | Fidelity notes                                                                   | Status      |
| ---------------- | -------------------------------------- | ----------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------- |
| Merge PDF        | 2+ PDFs                                | 1 PDF                               | Server (in-memory, per-request)    | 4 MB per file, 4 MB combined request, up to 10 files, 500 pages per PDF                                                     | Lossless (page copy, no re-render)                                               | Implemented |
| Split PDF        | 1 PDF                                  | ZIP of PDFs                         | Server (in-memory, per-request)    | 4 MB, 500 pages, up to 50 output ranges                                                                                     | Lossless; ranges must form a full, ordered, gap-free partition of the document   | Implemented |
| Convert to PDF   | JPEG, HTML, Markdown, DOCX, XLSX, PPTX | 1 PDF                               | Browser only — file never uploaded | Client-declared per format in `src/lib/convert/registry.ts`: 10 MB (HTML, Markdown), 20 MB (JPEG, DOCX, XLSX), 30 MB (PPTX) | Best-effort; not pixel-perfect vs. Office/Adobe                                  | Implemented |
| Convert from PDF | 1 PDF                                  | DOCX, PPTX, XLSX, HTML, or Markdown | Server (in-memory, per-request)    | 4 MB, 100 pages, 500,000-character extracted-text ceiling                                                                   | Best-effort text extraction; no OCR, no layout/forms/annotations/charts fidelity | Implemented |

All numeric limits above are read from `src/lib/pdf/limits.ts` — treat that file as the source of truth if these ever drift out of sync with this table.

## Environment setup

Requires Node.js 24 (pinned via `"engines"` in `package.json` and `.nvmrc`, matching `.github/workflows/ci.yml`).

```bash
npm install
npm run dev
```

### Environment variables

| Variable               | Required                                                                                  | Purpose                                                                                                                                                                                                                                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Yes in production builds; optional in development (falls back to `http://localhost:3000`) | Canonical absolute base URL used for `metadataBase`, canonical/alternate links, Open Graph/Twitter image resolution, `sitemap.xml`, and `robots.txt`. Must be a real `https://` URL in production — `src/config/site.ts` throws at build time if it's unset or `localhost` while `NODE_ENV=production`. |

## Validation commands

Run from the repository root:

```bash
npm run format:check   # prettier --check .
npm run lint            # eslint .
npm run typecheck       # tsc --noEmit
NEXT_PUBLIC_SITE_URL="https://your-domain.example" npm run build
npm audit --omit=dev --audit-level=high
```

`npm run build` without `NEXT_PUBLIC_SITE_URL` set still succeeds in development mode but is not representative of a production build — set it to a real `https://` value to match CI and catch metadata issues. No automated test suite exists yet (deliberately out of scope for the current stabilization pass); see `docs/fixtures.md` for how future test fixtures should be created.

## Deployment notes

- Designed for Vercel-style serverless Functions. `MAX_REQUEST_BYTES` in `src/lib/pdf/limits.ts` is set to 4 MiB specifically because Vercel enforces a hard ~4.5 MB request body ceiling on serverless Functions — requests over that hard limit never reach application code at all (Vercel returns its own `413` first), so every configured limit stays under that ceiling with headroom for multipart boundaries and form fields.
- Each server-backed route also sets a bounded `maxDuration` (`MAX_DURATION_SECONDS` / `MAX_CONVERT_FROM_DURATION_SECONDS` in `limits.ts`), well under Vercel's default 300s Function timeout.
- The in-memory rate limiter (`src/lib/server/pdf/rate-limit.ts`) is explicitly best-effort and per-instance, not a global/shared limiter — acceptable for a single-instance or low-traffic deployment, but not a substitute for an edge/WAF-level rate limit if this is deployed at scale.
- Set `NEXT_PUBLIC_SITE_URL` in the deployment environment before building; CI uses a placeholder (`https://example.com`) since metadata routes are statically generated at build time.

## Fixtures guidance (for future tests)

No test runner or test files are part of this pass. If/when automated tests are added, PDF/Office fixtures used for testing must be:

- **Tiny** — a handful of pages/rows/slides at most, well under any of the limits above.
- **Synthetic** — generated (e.g. with `pdf-lib`, a small script, or a minimal hand-authored document), never a real user-submitted or copyrighted document.
- **Committed deliberately** — placed under a dedicated fixtures directory (not scattered through `src/`), with a short comment or accompanying note on how each fixture was produced so it can be regenerated.

See `docs/fixtures.md` for a slightly longer version of this guidance.

## Performance / bundle budget convention

Heavy format libraries (`pdf-lib`, `pdfjs-dist`, `docx`, `exceljs`, `pptxgenjs`, `mammoth`, `marked`, `pptxtojson`, `jszip`) should stay behind per-format dynamic imports so they don't leak into routes that don't need them. Next.js 16 removed the `size`/`First Load JS` table from `next build` output (the team found it inaccurate for RSC-based apps — see the [Next 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16#performance-improvements)), so route-level JS is no longer visible directly in the build log. Measure it instead via Chrome Lighthouse, Vercel Analytics, or `--experimental-analyze` (Turbopack) on a deployed preview; treat a clear regression without a justification (a new feature, a necessary new dependency) as worth a second look before merging. This is a convention, not a CI-enforced gate.

## Privacy and terms

`/[lang]/privacy` and `/[lang]/terms` describe, in plain language and based on the current implementation, which tools upload files, how long server-processed files are retained (in memory, for the duration of the request only), the configured limits, what diagnostic data is logged, and the best-effort nature of Office conversions. They are linked from the site footer and from each server-backed workspace.

## Agent harness

The repository includes shared working guidance in `AGENTS.md` and `CLAUDE.md`. Repository-local skills are available for Codex in `.codex/skills/` and Claude in `.claude/skills/`:

- `create-implementation-prompt`
- `fix-project-ci`
- `inspect-project`
- `run-project-ci`
- `verify-change`
