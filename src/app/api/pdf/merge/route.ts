import { PDF_MIME_TYPE } from "@/lib/pdf/limits"
import { logOperation } from "@/lib/server/pdf/diagnostics"
import { ApiError, apiErrorResponseFromUnknown } from "@/lib/server/pdf/errors"
import { contentDispositionAttachment } from "@/lib/server/pdf/filename"
import { mergePdfFiles } from "@/lib/server/pdf/merge"
import { isRateLimited } from "@/lib/server/pdf/rate-limit"
import { extractOrderedPdfs } from "@/lib/server/pdf/validate-upload"

export const runtime = "nodejs"
// Keep in sync with MAX_DURATION_SECONDS in "@/lib/pdf/limits" — Next.js
// requires route segment config exports to be static literals.
export const maxDuration = 30

export async function POST(request: Request): Promise<Response> {
  const startedAt = Date.now()
  let inputBytes = 0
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
    const files = extractOrderedPdfs(formData, "files")
    inputBytes = files.reduce((sum, file) => sum + file.size, 0)

    if (files.length < 2) {
      throw new ApiError(
        400,
        "not_enough_files",
        "At least two PDF files are required to merge."
      )
    }

    const mergedBytes = await mergePdfFiles(files)

    logOperation({
      operation: "merge",
      durationMs: Date.now() - startedAt,
      outcome: "success",
      inputBytes,
    })

    return new Response(new Uint8Array(mergedBytes), {
      status: 200,
      headers: {
        "Content-Type": PDF_MIME_TYPE,
        "Content-Disposition": contentDispositionAttachment("merged.pdf"),
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    logOperation({
      operation: "merge",
      durationMs: Date.now() - startedAt,
      outcome: "error",
      code: error instanceof ApiError ? error.code : undefined,
      inputBytes,
    })
    return apiErrorResponseFromUnknown(error)
  }
}
