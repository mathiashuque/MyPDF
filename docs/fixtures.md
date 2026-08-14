# Fixtures guidance

No automated test suite exists yet — this pass deliberately does not add one. This document exists so that when tests are added later, fixtures are created the right way from the start.

## Rules

1. **Tiny.** A few pages, rows, or slides — enough to exercise the code path, nothing more. Fixtures should be kilobytes, not megabytes; every limit in `src/lib/pdf/limits.ts` is measured in low single-digit MB, so a fixture anywhere near that is already too large to be a useful *unit* fixture.
2. **Synthetic.** Generate fixtures programmatically (e.g. a short script using `pdf-lib`, `docx`, `exceljs`, or `pptxgenjs`) or hand-author a minimal document. Never commit a real user-submitted file, a scanned personal document, or anything copyrighted that isn't yours to redistribute.
3. **Reproducible.** Prefer generating fixtures at test-run time over committing binary blobs. If a fixture must be committed (e.g. to exercise a parser against a specific malformed structure), commit the generator script alongside it, or leave a short comment describing exactly how it was produced so it can be regenerated or audited.
4. **Purpose-scoped.** Each fixture should exist to exercise one specific behavior (a corrupt PDF, an encrypted PDF, a PDF at the page-count ceiling, a DOCX with a table, etc.) — avoid one large "kitchen sink" fixture that several unrelated tests depend on.
5. **Located together.** When fixtures are added, put them under a dedicated directory (e.g. `test/fixtures/` or `fixtures/`) rather than scattering them through `src/`, so it's obvious at a glance that a file is test data and not application code.

## Suggested starting set (when tests are added)

- A minimal valid single-page PDF (for merge/split success paths).
- A minimal valid multi-page PDF at a small page count, plus one at/near `MAX_PDF_PAGE_COUNT` to test the boundary without actually generating a multi-hundred-page file by hand (generate it programmatically).
- A corrupted/truncated PDF (for `unreadable_pdf`).
- A password-protected PDF (for `encrypted_pdf`).
- A tiny DOCX, XLSX, and PPTX, each with a handful of paragraphs/rows/slides, for both the Convert to PDF and Convert from PDF paths.
- A tiny HTML file and a tiny Markdown file with a couple of headings, paragraphs, and one embedded data-URL image.

See `README.md` for how this fits into the overall validation/testing story.
