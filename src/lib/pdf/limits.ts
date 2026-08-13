/**
 * Shared numeric limits for the PDF API. Kept in a plain module with no
 * Node- or browser-only imports so both client components (for preflight
 * feedback) and server Route Handlers (as the source of truth) can use the
 * same numbers.
 *
 * MAX_REQUEST_BYTES is capped below Vercel's hard 4.5 MB request body limit
 * for serverless Functions (see https://vercel.com/docs/functions/limitations#request-body-size),
 * which applies regardless of any larger limit we might otherwise want to
 * offer. Requests over that hard limit never reach our code at all — Vercel
 * returns its own 413 first — so every limit below stays under that ceiling
 * with headroom for multipart boundaries and form fields.
 */
export const MAX_REQUEST_BYTES = 4 * 1024 * 1024 // 4 MiB, under Vercel's 4.5 MB hard limit

export const MAX_PDF_FILE_BYTES = MAX_REQUEST_BYTES

export const MAX_MERGE_FILES = 10

export const MAX_PDF_PAGE_COUNT = 500

export const MAX_SPLIT_RANGES = 50

/** Generous headroom under Vercel's 300s default Function duration. */
export const MAX_DURATION_SECONDS = 30

/**
 * PDF-to-file conversion is more CPU-intensive per page (text-layout
 * reconstruction plus a document writer), so it uses a lower page ceiling
 * and its own duration budget than the byte-bound limit above.
 */
export const MAX_CONVERT_FROM_PAGE_COUNT = 100

/** Guards against a small-byte PDF with pathologically dense text content. */
export const MAX_CONVERT_FROM_TEXT_LENGTH = 500_000

/** Generous headroom under Vercel's 300s default Function duration. */
export const MAX_CONVERT_FROM_DURATION_SECONDS = 45

export const PDF_MIME_TYPE = "application/pdf"
