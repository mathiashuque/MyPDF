import { z } from "zod"

import { MAX_SPLIT_RANGES } from "@/lib/pdf/limits"
import { logOperation } from "@/lib/server/pdf/diagnostics"
import { ApiError, apiErrorResponseFromUnknown } from "@/lib/server/pdf/errors"
import { contentDispositionAttachment } from "@/lib/server/pdf/filename"
import { isRateLimited } from "@/lib/server/pdf/rate-limit"
import { getPdfPageCount, splitPdfToZip } from "@/lib/server/pdf/split"
import { extractSinglePdf } from "@/lib/server/pdf/validate-upload"
import { validatePageRanges, type PageRange } from "@/lib/validation/page-range"

export const runtime = "nodejs"
// Keep in sync with MAX_DURATION_SECONDS in "@/lib/pdf/limits" — Next.js
// requires route segment config exports to be static literals.
export const maxDuration = 30

const rangeSchema = z.object({
  id: z.string().min(1),
  from: z.string(),
  to: z.string(),
})

const rangesSchema = z.array(rangeSchema).min(1).max(MAX_SPLIT_RANGES)

function parseRangesField(formData: FormData): PageRange[] {
  const raw = formData.get("ranges")
  if (typeof raw !== "string") {
    throw new ApiError(
      400,
      "invalid_ranges",
      "Missing or invalid ranges field.",
      "ranges"
    )
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new ApiError(
      400,
      "invalid_ranges",
      "Ranges field is not valid JSON.",
      "ranges"
    )
  }

  const result = rangesSchema.safeParse(parsed)
  if (!result.success) {
    throw new ApiError(
      400,
      "invalid_ranges",
      "Ranges field has an invalid shape.",
      "ranges"
    )
  }
  return result.data
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = Date.now()
  let inputBytes = 0
  let pageCount: number | undefined
  try {
    if (isRateLimited(request)) {
      throw new ApiError(
        429,
        "rate_limited",
        "Too many requests. Please wait a moment and try again."
      )
    }

    const contentType = request.headers.get("content-type") ?? ""
    if (!contentType.includes("multipart/form-data")) {
      throw new ApiError(
        415,
        "invalid_content_type",
        "Request must be multipart/form-data."
      )
    }

    const formData = await request.formData()
    const file = extractSinglePdf(formData, "file")
    inputBytes = file.size
    const ranges = parseRangesField(formData)

    // Page count is derived from the file itself, never trusted from the client.
    pageCount = await getPdfPageCount(file)

    const validation = validatePageRanges(ranges, pageCount)
    if (!validation.valid) {
      const [firstError] = validation.errors.values()
      throw new ApiError(
        400,
        "invalid_ranges",
        firstError ?? "The submitted page ranges are invalid.",
        "ranges"
      )
    }

    const zipBytes = await splitPdfToZip(file, validation.ranges)

    logOperation({
      operation: "split",
      durationMs: Date.now() - startedAt,
      outcome: "success",
      inputBytes,
      pageCount,
    })

    return new Response(new Uint8Array(zipBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": contentDispositionAttachment("split.zip"),
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    logOperation({
      operation: "split",
      durationMs: Date.now() - startedAt,
      outcome: "error",
      code: error instanceof ApiError ? error.code : undefined,
      inputBytes,
      pageCount,
    })
    return apiErrorResponseFromUnknown(error)
  }
}
